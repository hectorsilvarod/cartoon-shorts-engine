#!/usr/bin/env python3
"""align_words.py — make audio/words.json follow the script tokens exactly (generic episodes).
faster-whisper sometimes writes "30" for "thirty" or splits a place name into "Pine brook", which breaks
timeline.py's token-count assertion. This maps recognised words onto the script tokens (difflib), merging
or splitting timings as needed, and replaces each word's text with the script token.
No-op when counts already match. Usage: python engine/tools/align_words.py episodes/<ep>/story.json"""
import json, os, sys, difflib
story_path = sys.argv[1]
EP = os.path.dirname(os.path.abspath(story_path))
story = json.load(open(story_path))
wp = os.path.join(EP, "audio", "words.json")
words = json.load(open(wp))
def norm(w): return "".join(c for c in w.lower() if c.isalnum() or c == "'")
toks = []
for s in story["scenes"]:
    toks += [t for t in s["narration"].split() if norm(t)]
if len(toks) == len(words):
    print("align_words: counts match (%d)" % len(toks)); sys.exit(0)
tn = [norm(t) for t in toks]; wn = [norm(w["text"]) for w in words]
sm = difflib.SequenceMatcher(None, wn, tn, autojunk=False)
out = []
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            w = dict(words[i1 + k]); w["text"] = toks[j1 + k]; out.append(w)
        continue
    src = words[i1:i2]; dst = toks[j1:j2]
    if not src:
        # missing recognised words: borrow a tiny slot from previous word end
        base = out[-1]["end"] if out else 0.0
        for d in dst:
            out.append({"text": d, "start": base, "end": base + 0.05})
        continue
    st, en = src[0]["start"], src[-1]["end"]
    if not dst:
        continue
    # distribute the source span across destination tokens proportionally to characters
    total = sum(max(1, len(norm(d))) for d in dst); cur = st
    for d in dst:
        seg = (en - st) * max(1, len(norm(d))) / total
        w = dict(src[0]); w.update({"text": d, "start": round(cur, 3), "end": round(cur + seg, 3)})
        out.append(w); cur += seg
    print("align_words: %s %s -> %s" % (tag, [w["text"] for w in src], dst))
json.dump(out, open(wp, "w"), indent=0)
print("align_words: %d recognised -> %d script tokens" % (len(words), len(out)))
