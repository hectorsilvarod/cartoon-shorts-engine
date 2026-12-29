#!/usr/bin/env python3
"""voice.py — pluggable narration for the Cartoon Shorts Engine.

Providers (pick with --provider, or VOICE_PROVIDER in the environment; default: auto):
  silent      No voice and no key. Estimates word timings from word length so captions still
              pop in word by word, and writes a silent narration track.
  edge        Free Microsoft Edge neural voices through the optional `edge-tts` package
              (pip install edge-tts). Needs internet, no API key. Real word timestamps.
  elevenlabs  Optional paid ElevenLabs voices. Needs ELEVENLABS_API_KEY and a voice id
              (ELEVENLABS_VOICE_ID or story "voice"). Uses character alignment for word timings.
  auto        edge if edge-tts is installed, otherwise silent.

Usage: python tools/voice.py <story.json> [--provider auto|silent|edge|elevenlabs] [--force]
Writes <story dir>/audio/narration.mp3, narration.wav and words.json.
Generated audio is cached by a hash of provider + voice + text, so re-running is free.
"""
import argparse, asyncio, base64, hashlib, json, os, subprocess, sys, urllib.request, urllib.error

GAP = 0.28  # pause between spoken lines

def norm_tokens(text):
    return [t for t in text.split() if any(c.isalnum() for c in t)]

def story_lines(story):
    if story.get("lines"):
        return [{"id": ln.get("id", "L%02d" % (i + 1)), "speaker": ln.get("speaker", "narrator"),
                 "scene": ln.get("scene"), "text": ln["text"]} for i, ln in enumerate(story["lines"])]
    return [{"id": "s%02d" % int(s["id"]), "speaker": "narrator", "scene": s["id"], "text": s.get("narration", "")}
            for s in story["scenes"]]

def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

def duration(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())

def have_edge():
    try:
        import edge_tts  # noqa: F401
        return True
    except ImportError:
        return False

# ---------------- providers: each writes an mp3 and returns word timings relative to that file ----------------

def silent_line(text, mp3):
    toks = norm_tokens(text)
    # ~0.075 s per character plus a small fixed cost, clamped to a natural range
    durs = [min(0.9, max(0.18, 0.075 * len(t) + 0.08)) for t in toks]
    total = sum(durs) + 0.25
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "%.3f" % total, "-b:a", "192k", mp3])
    words, t = [], 0.1
    for tok, d in zip(toks, durs):
        words.append({"text": tok, "start": round(t, 3), "end": round(t + d * 0.9, 3)})
        t += d
    return words

async def _edge(text, voice, rate, pitch, mp3):
    import edge_tts
    com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(mp3, "wb") as f:
        async for chunk in com.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({"text": chunk["text"], "start": chunk["offset"] / 1e7,
                              "end": (chunk["offset"] + chunk["duration"]) / 1e7})
    return words

def edge_line(text, mp3, story, speaker):
    voices = story.get("edgeVoices") or {}
    voice = voices.get(speaker) or story.get("edgeVoice") or os.environ.get("EDGE_TTS_VOICE") or "en-US-AndrewNeural"
    import time
    last = None
    for attempt in range(4):  # the free service occasionally drops a connection; retry with backoff
        try:
            words = asyncio.run(_edge(text, voice, story.get("rate", "+0%"), story.get("pitch", "+0Hz"), mp3))
            if words:
                return words
            last = RuntimeError("no word timestamps returned")
        except Exception as e:  # network or service error
            last = e
        if attempt < 3:
            wait = 1.5 * (2 ** attempt)
            print("edge-tts attempt %d failed (%s); retrying in %.1fs" % (attempt + 1, type(last).__name__, wait))
            time.sleep(wait)
    sys.exit("edge-tts failed after 4 attempts (%s: %s). Check your internet connection, or use --provider silent." % (type(last).__name__, last))

def alignment_words(al):
    chars = al["characters"]; st = al["character_start_times_seconds"]; en = al["character_end_times_seconds"]
    words, cur, ws, we = [], "", 0.0, 0.0
    for c, s, e in zip(chars, st, en):
        if c.isspace():
            if cur:
                words.append({"text": cur, "start": ws, "end": we}); cur = ""
        else:
            if not cur:
                ws = s
            cur += c; we = e
    if cur:
        words.append({"text": cur, "start": ws, "end": we})
    return words

DEFAULT_MODEL = "eleven_multilingual_v2"

def is_placeholder(voice_id):
    v = str(voice_id or "").strip()
    return (not v) or v.upper().startswith("YOUR_") or "PLACEHOLDER" in v.upper() or v.startswith("<")

def load_voices_config(story_path=None):
    """Voice mapping file: $VOICES_CONFIG, else voices.json in the repo root, else {}.
    Format: {"model_id": "...", "narrator": {"voice_id": "..."}, "characters": {"<speaker>": {"voice_id": "..."}}}
    (a plain string voice id is accepted instead of {"voice_id": ...})."""
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    p = os.environ.get("VOICES_CONFIG") or os.path.join(root, "voices.json")
    if not os.path.exists(p):
        return {}
    try:
        return json.load(open(p, encoding="utf-8"))
    except ValueError as e:
        sys.exit("Voice config %s is not valid JSON: %s" % (p, e))

def _vid(v):
    if isinstance(v, dict):
        return v.get("voice_id"), v.get("model_id") or v.get("model")
    if isinstance(v, str):
        return v, None
    return None, None

def resolve_elevenlabs_voice(speaker, story, config):
    """Pick the ElevenLabs voice for a speaker.
    Order: story["voices"][speaker] -> voices config (narrator / characters[speaker]) ->
    config narrator as a fallback for unmapped characters -> ELEVENLABS_VOICE_ID."""
    cfg_model = config.get("model_id")
    vid, model = _vid((story.get("voices") or {}).get(speaker))
    if is_placeholder(vid):
        if speaker == "narrator":
            vid, model = _vid(config.get("narrator"))
        else:
            vid, model = _vid((config.get("characters") or {}).get(speaker))
            if is_placeholder(vid):
                vid2, model2 = _vid(config.get("narrator"))
                if not is_placeholder(vid2):
                    vid, model = vid2, model2
    if is_placeholder(vid):
        vid, model = os.environ.get("ELEVENLABS_VOICE_ID"), None
    if is_placeholder(vid):
        sys.exit("No ElevenLabs voice id for speaker '%s'. Add it to voices.json (characters.%s.voice_id), "
                 "story.json voices.%s.voice_id, or set ELEVENLABS_VOICE_ID." % (speaker, speaker, speaker))
    model = model or cfg_model or os.environ.get("ELEVENLABS_MODEL_ID") or DEFAULT_MODEL
    return vid, model

def elevenlabs_request(text, voice_id, model, key):
    """Call ElevenLabs text-to-speech with timestamps. Returns (mp3_bytes, words).
    Kept separate so tests can replace it with a mock (no real API call)."""
    url = "https://api.elevenlabs.io/v1/text-to-speech/%s/with-timestamps" % voice_id
    body = json.dumps({"text": text, "model_id": model}).encode()
    req = urllib.request.Request(url, data=body, method="POST", headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit("ElevenLabs request failed: HTTP %s %s (check your API key, voice id and quota)." % (e.code, e.reason))
    except urllib.error.URLError as e:
        sys.exit("Could not reach ElevenLabs: %s" % e.reason)
    al = data.get("alignment") or data.get("normalized_alignment")
    return base64.b64decode(data["audio_base64"]), (alignment_words(al) if al else [])

def elevenlabs_line(text, mp3, story, speaker, config=None):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("ELEVENLABS_API_KEY is not set. Put it in your environment or .env, or use --provider edge / silent.")
    voice_id, model = resolve_elevenlabs_voice(speaker, story, config or {})
    audio, words = elevenlabs_request(text, voice_id, model, key)
    with open(mp3, "wb") as f:
        f.write(audio)
    return words

def line_cache_key(provider, story, ln, config):
    parts = [provider, ln["speaker"], ln["text"].strip()]
    if provider == "edge":
        voices = story.get("edgeVoices") or {}
        parts += [voices.get(ln["speaker"]) or story.get("edgeVoice") or os.environ.get("EDGE_TTS_VOICE") or "en-US-AndrewNeural", story.get("rate"), story.get("pitch")]
    elif provider == "elevenlabs":
        parts += list(resolve_elevenlabs_voice(ln["speaker"], story, config))
    return hashlib.sha256(json.dumps(parts).encode()).hexdigest()[:16]

def resolve_provider(requested, story):
    """Decide which voice provider to use.
    Priority: explicit --provider (unless auto) -> VOICE_PROVIDER env -> story["voiceProvider"] -> auto.
    auto = edge when edge-tts is installed, otherwise silent. ElevenLabs is never picked
    automatically, so nobody is billed by accident."""
    p = requested
    if not p or p == "auto":
        p = os.environ.get("VOICE_PROVIDER") or story.get("voiceProvider") or "auto"
    if p == "auto":
        return "edge" if have_edge() else "silent"
    if p not in ("silent", "edge", "elevenlabs"):
        sys.exit("Unknown voice provider '%s'. Use auto, silent, edge or elevenlabs." % p)
    return p

def fit_tokens(words, text):
    """Captions should show the script's own words. If counts match, swap the text in."""
    toks = norm_tokens(text)
    if len(words) == len(toks):
        for w, t in zip(words, toks):
            w["text"] = t
    return words

def main():
    ap = argparse.ArgumentParser(description="Generate narration + word timings for a story.")
    ap.add_argument("story")
    ap.add_argument("--provider", default="auto", choices=["auto", "silent", "edge", "elevenlabs"])
    ap.add_argument("--force", action="store_true", help="ignore the cache and regenerate")
    a = ap.parse_args()
    story_path = os.path.abspath(a.story)
    if not os.path.exists(story_path):
        sys.exit("Story file not found: %s" % story_path)
    story = json.load(open(story_path, encoding="utf-8"))
    ep = os.path.dirname(story_path)
    provider = resolve_provider(a.provider, story)
    config = load_voices_config() if provider == "elevenlabs" else {}
    print("voice: provider = %s" % provider)
    if provider == "edge" and not have_edge():
        sys.exit("edge-tts is not installed. Run: pip install edge-tts   (or use --provider silent)")

    adir = os.path.join(ep, "audio"); ldir = os.path.join(adir, "lines")
    os.makedirs(ldir, exist_ok=True)
    lines = story_lines(story)
    parts, words, t = [], [], 0.0
    hits = 0
    billed = 0
    for i, ln in enumerate(lines):
        h = line_cache_key(provider, story, ln, config)
        mp3 = os.path.join(ldir, ln["id"] + ".mp3"); meta = os.path.join(ldir, ln["id"] + ".words.json")
        if not a.force and os.path.exists(mp3) and os.path.exists(meta) and json.load(open(meta)).get("hash") == h:
            ws = json.load(open(meta))["words"]; hits += 1
        else:
            if provider == "silent":
                ws = silent_line(ln["text"], mp3)
            elif provider == "edge":
                ws = edge_line(ln["text"], mp3, story, ln["speaker"])
            else:
                ws = elevenlabs_line(ln["text"], mp3, story, ln["speaker"], config)
                billed += len(ln["text"])
            ws = fit_tokens(ws, ln["text"])
            json.dump({"hash": h, "provider": provider, "words": ws}, open(meta, "w"), indent=0)
        wav = os.path.join(ldir, ln["id"] + ".wav")
        run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", "48000", "-ac", "1", wav])
        d = duration(wav)
        for w in ws:
            words.append({"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + min(w["end"], d), 3),
                          "line": ln["id"], "speaker": ln["speaker"]})
        parts.append(wav); t += d
        if i + 1 < len(lines):
            g = os.path.join(ldir, "_gap.wav")
            run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(GAP), g])
            parts.append(g); t += GAP
    lst = os.path.join(ldir, "_concat.txt")
    open(lst, "w").write("".join("file '%s'\n" % p.replace("'", "'\\''") for p in parts))
    out = os.path.join(adir, "narration.wav")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "pcm_s16le", out])
    run(["ffmpeg", "-v", "error", "-y", "-i", out, "-b:a", "192k", os.path.join(adir, "narration.mp3")])
    json.dump(words, open(os.path.join(adir, "words.json"), "w"), indent=0)
    json.dump({"provider": provider}, open(os.path.join(adir, "voice-provider.json"), "w"))
    print("voice: %s | %d lines (%d reused from cache) | %.2fs | %d words" % (provider, len(lines), hits, duration(out), len(words)))
    if provider == "elevenlabs":
        print("voice: elevenlabs characters sent (billed) this run: %d" % billed)

if __name__ == "__main__":
    main()
