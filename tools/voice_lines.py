#!/usr/bin/env python3
"""voice_lines.py — ElevenLabs line manifest + cache for the Cartoon Shorts Engine.

Director generates every spoken line (narration + character dialogue) ONE LINE AT A TIME with
ElevenLabs and saves the raw audio as  <episode>/audio/lines/<line_id>.mp3  (plus
<line_id>.alignment.json when ElevenLabs returns character alignment).

Commands (run from the repository root):
  plan     <story.json>   list every line, its speaker/voice, char count, and CACHED vs NEEDED
  cost     <story.json>   characters that would be billed if the NEEDED lines are generated now
  register <story.json>   record text+voice hash for newly generated line files (marks them cached)
  assemble <story.json>   join cached line audio in order -> audio/narration.mp3 + audio/words.json

Cache rule: a line is CACHED only if audio/lines/<id>.mp3 exists AND the manifest records the same
sha256 of (voice_id | model_id | text). Cached lines are NEVER regenerated (never pay twice).
If a line's text or voice changes, its hash changes and it becomes NEEDED again.
"""
import json, sys, os, hashlib, subprocess, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BIBLE_VOICES = os.environ.get('VOICES_JSON') or os.path.join(ROOT, 'voices.json')

def load(story_path):
    story = json.load(open(story_path))
    ep = os.path.dirname(os.path.abspath(story_path))
    voices = json.load(open(BIBLE_VOICES)) if os.path.exists(BIBLE_VOICES) else {}
    return story, ep, voices

def episode_lines(story):
    """Lines come from story["lines"] if present; otherwise one narrator line per scene
    (id = s<scene id>) using scene["narration"]."""
    if story.get('lines'):
        return story['lines']
    return [{'id': 's%02d' % int(s['id']), 'speaker': 'narrator', 'scene': s['id'], 'text': s['narration']} for s in story['scenes']]

def voice_for(speaker, voices, story):
    v = (story.get('voices') or {}).get(speaker) or (voices.get('characters') or {}).get(speaker) or (voices.get('narrator') if speaker == 'narrator' else None)
    if speaker == 'narrator':
        v = voices.get('narrator')
    if not v or not v.get('voice_id'):
        return None, (voices.get('model_id') or 'eleven_multilingual_v2')
    return v['voice_id'], v.get('model_id') or voices.get('model_id') or 'eleven_multilingual_v2'

def h(voice_id, model_id, text):
    return hashlib.sha256(('%s|%s|%s' % (voice_id, model_id, text.strip())).encode()).hexdigest()[:16]

def manifest_path(ep): return os.path.join(ep, 'audio', 'lines', 'manifest.json')

def read_manifest(ep):
    p = manifest_path(ep)
    return json.load(open(p)) if os.path.exists(p) else {}

def status(story_path):
    story, ep, voices = load(story_path)
    man = read_manifest(ep)
    rows = []
    for ln in episode_lines(story):
        vid, mid = voice_for(ln.get('speaker', 'narrator'), voices, story)
        f = os.path.join(ep, 'audio', 'lines', ln['id'] + '.mp3')
        hh = h(vid, mid, ln['text']) if vid else None
        cached = os.path.exists(f) and hh is not None and man.get(ln['id'], {}).get('hash') == hh
        rows.append({'id': ln['id'], 'speaker': ln.get('speaker', 'narrator'), 'voice_id': vid, 'model_id': mid,
                     'chars': len(ln['text']), 'text': ln['text'], 'file': f, 'hash': hh,
                     'status': 'CACHED' if cached else ('NO_VOICE_LOCKED' if not vid else 'NEEDED')})
    return story, ep, rows

def cmd_plan(story_path, quiet=False):
    _, ep, rows = status(story_path)
    if not quiet:
        for r in rows:
            print('%-8s %-9s %-14s %4d chars  %s' % (r['id'], r['speaker'], r['status'], r['chars'], r['text'][:70]))
    need = [r for r in rows if r['status'] != 'CACHED']
    print('lines: %d | cached (free, reuse): %d | needed: %d | characters to bill: %d' % (len(rows), len(rows) - len(need), len(need), sum(r['chars'] for r in need)))
    os.makedirs(os.path.join(ep, 'audio', 'lines'), exist_ok=True)
    json.dump(rows, open(os.path.join(ep, 'audio', 'lines', 'plan.json'), 'w'), indent=1)
    return rows

def cmd_register(story_path):
    _, ep, rows = status(story_path)
    man = read_manifest(ep)
    n = 0
    for r in rows:
        if os.path.exists(r['file']) and r['hash'] and man.get(r['id'], {}).get('hash') != r['hash']:
            man[r['id']] = {'hash': r['hash'], 'voice_id': r['voice_id'], 'model_id': r['model_id'], 'text': r['text'], 'speaker': r['speaker']}
            n += 1
    os.makedirs(os.path.dirname(manifest_path(ep)), exist_ok=True)
    json.dump(man, open(manifest_path(ep), 'w'), indent=1)
    print('registered', n, 'new line files;', len(man), 'total in manifest')

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))

def words_from_alignment(al, offset):
    """ElevenLabs alignment -> word timestamps. Accepts alignment dict with characters +
    character_start_times_seconds + character_end_times_seconds (or normalized_alignment)."""
    a = al.get('alignment') or al.get('normalized_alignment') or al
    if 'words' in a and isinstance(a['words'], list) and 'characters' not in a:
        return [{'text': w['text'], 'start': round(offset + float(w['start']), 3), 'end': round(offset + float(w['end']), 3)} for w in a['words'] if str(w.get('text', '')).strip()]
    chars = a['characters']; st = a['character_start_times_seconds']; en = a['character_end_times_seconds']
    words, cur, ws = [], '', None
    for c, s, e in zip(chars, st, en):
        if c.isspace():
            if cur: words.append({'text': cur, 'start': ws + offset, 'end': we + offset}); cur = ''
        else:
            if not cur: ws = s
            cur += c; we = e
    if cur: words.append({'text': cur, 'start': ws + offset, 'end': we + offset})
    return words

_fw = None
def words_from_whisper(path, offset):
    global _fw
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit('No alignment JSON for %s and faster-whisper is not installed in this Python. Save <line>.alignment.json next to the mp3, or install faster-whisper in .venv.' % path)
    if _fw is None:
        _fw = WhisperModel('small.en', device='cpu', compute_type='int8')
    import numpy as np
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'])
    audio = np.frombuffer(raw, np.float32)
    segs, _ = _fw.transcribe(audio, word_timestamps=True)
    out = []
    for s in segs:
        for w in s.words:
            out.append({'text': w.word.strip(), 'start': w.start + offset, 'end': w.end + offset})
    return out

GAP = 0.28  # pause between lines

def cmd_assemble(story_path):
    story, ep, rows = status(story_path)
    missing = [r['id'] for r in rows if r['status'] != 'CACHED']
    if missing:
        sys.exit('Cannot assemble: lines not cached/registered: %s. Run plan, generate only NEEDED lines, then register.' % ', '.join(missing))
    ldir = os.path.join(ep, 'audio', 'lines')
    parts, words, t = [], [], 0.0
    for i, r in enumerate(rows):
        wav = os.path.join(ldir, r['id'] + '.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', r['file'], '-ar', '48000', '-ac', '1', wav], check=True)
        d = dur(wav)
        al = os.path.join(ldir, r['id'] + '.alignment.json')
        ws = words_from_alignment(json.load(open(al)), t) if os.path.exists(al) else words_from_whisper(wav, t)
        # sanity: word count should match the script tokens; otherwise keep timings but use script tokens when counts match
        toks = r['text'].split()
        if len(ws) == len(toks):
            for w, tk in zip(ws, toks): w['text'] = tk
        for w in ws: w['line'] = r['id']; w['speaker'] = r['speaker']
        words += ws
        parts.append(wav)
        t += d
        if i + 1 < len(rows):
            g = os.path.join(ldir, '_gap.wav')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', str(GAP), g], check=True)
            parts.append(g); t += GAP
    lst = os.path.join(ldir, '_concat.txt')
    open(lst, 'w').write(''.join("file '%s'\n" % p for p in parts))
    out = os.path.join(ep, 'audio', 'narration.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'pcm_s16le', out], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-b:a', '192k', os.path.join(ep, 'audio', 'narration.mp3')], check=True)
    json.dump(words, open(os.path.join(ep, 'audio', 'words.json'), 'w'), indent=0)
    print('assembled %d lines -> %s (%.2fs), %d words' % (len(rows), out, dur(out), len(words)))

if __name__ == '__main__':
    cmd, story = sys.argv[1], sys.argv[2]
    {'plan': cmd_plan, 'cost': cmd_plan, 'register': cmd_register, 'assemble': cmd_assemble}[cmd](story)
