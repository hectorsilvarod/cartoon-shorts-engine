#!/usr/bin/env python3
"""Build the frame timeline: scene start/end from narration word timestamps,
word-by-word caption chunks (2-4 words), and SFX cue times.
Usage: python tools/timeline.py <episode dir>/story.json"""
import json, sys, subprocess
import os
story = json.load(open(sys.argv[1]))
EP = os.path.dirname(os.path.abspath(sys.argv[1]))
os.makedirs(os.path.join(EP, "build"), exist_ok=True)
words = json.load(open(os.path.join(EP, "audio/words.json")))
_narr = next((os.path.join(EP, "audio", n) for n in ("narration.mp3", "narration.wav") if os.path.exists(os.path.join(EP, "audio", n))), None)
if _narr is None:
    sys.exit("timeline: no audio/narration.mp3 or narration.wav next to the story. Run tools/voice.py first.")
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", _narr]))
def norm(w): return "".join(c for c in w.lower() if c.isalnum() or c == "'")
scenes = story["scenes"]
# assign words to scenes sequentially by token count
wi = 0
for s in scenes:
    toks = [t for t in (norm(x) for x in s["narration"].split()) if t]
    s["w0"], s["w1"] = wi, wi + len(toks) - 1
    wi += len(toks)
if wi != len(words):
    sys.exit("timeline: the script has %d words but audio/words.json has %d. Run tools/align_words.py on the story first, or regenerate the voice." % (wi, len(words)))
TAIL = 2.6
for i, s in enumerate(scenes):
    s["start"] = 0.0 if i == 0 else round(words[s["w0"]]["start"] - 0.22, 3)
for i, s in enumerate(scenes):
    s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(dur + TAIL, 3)
# caption chunks: 2-4 words, break on punctuation or scene end
chunks, cur = [], []
scene_of = {}
for s in scenes:
    for k in range(s["w0"], s["w1"] + 1): scene_of[k] = s["id"]
for k, w in enumerate(words):
    cur.append(k)
    txt = w["text"]
    end_scene = k == len(words) - 1 or scene_of[k + 1] != scene_of[k]
    punct = txt[-1] in ".?!,:;" or txt.endswith(("'", '"')) and len(txt) > 1 and txt[-2] in ".?!,"
    if len(cur) >= 4 or (punct and len(cur) >= 2) or (len(cur) >= 3 and punct) or end_scene:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
caps = []
for ci, ch in enumerate(chunks):
    st = words[ch[0]]["start"] - 0.05
    en = words[ch[-1]]["end"] + 0.12
    if ci + 1 < len(chunks): en = min(en, words[chunks[ci + 1][0]]["start"] - 0.05)
    caps.append({"start": round(st, 3), "end": round(en, 3), "scene": scene_of[ch[0]],
                 "words": [{"t": words[k]["text"].strip('"'), "s": words[k]["start"], "e": words[k]["end"]} for k in ch]})
# speaking ranges per scene (for mouth animation) and bubble timing
for s in scenes:
    s["speech"] = [[words[k]["start"], words[k]["end"]] for k in range(s["w0"], s["w1"] + 1)]
    if s.get("bubble"):
        # bubble appears when the quoted dialogue starts
        s["bubble"]["time"] = words[s["w0"]]["start"] - 0.1
    if s.get("letter") == "notice":
        # stamp lands on the word "paid"
        for k in range(s["w0"], s["w1"] + 1):
            if norm(words[k]["text"]) == "paid": s["stampTime"] = words[k]["start"]
# generic (story-driven) episodes: per-speaker speech ranges for mouth animation + multi-bubble timing
if story.get("generic"):
    lines = story.get("lines") or []
    cursor = {}
    for s_ in scenes:
        s_["speechBy"] = {}
    if lines:
        wi2 = 0
        line_spans = []
        for ln in lines:
            n = len([t for t in (norm(x) for x in ln["text"].split()) if t])
            line_spans.append((ln, wi2, wi2 + n - 1)); wi2 += n
        for ln, a, b in line_spans:
            if b < a: continue
            sid = ln.get("scene")
            sc_ = next((x for x in scenes if x["id"] == sid), None)
            if sc_ is None:
                sc_ = next((x for x in scenes if x["w0"] <= a <= x["w1"]), None)
            if sc_ is None: continue
            spk = ln.get("speaker", "narrator")
            sc_["speechBy"].setdefault(spk, []).append([words[a]["start"], words[b]["end"]])
        # bubble timing: explicit "line" id, else first line in the scene spoken by bubble owner
        for sc_ in scenes:
            bl = sc_.get("bubbles") or ([sc_["bubble"]] if sc_.get("bubble") else [])
            for b_ in bl:
                cand = None
                if b_.get("line"):
                    cand = next((ls for ls in line_spans if ls[0]["id"] == b_["line"]), None)
                if cand is None:
                    cand = next((ls for ls in line_spans if ls[0].get("scene") == sc_["id"] and ls[0].get("speaker") == b_.get("who")), None)
                if cand is None:
                    cand = next((ls for ls in line_spans if ls[2] >= sc_["w0"] and ls[1] <= sc_["w1"] and ls[0].get("speaker") == b_.get("who")), None)
                if cand is not None:
                    b_["time"] = words[cand[1]]["start"] - 0.1
                    b_["end"] = words[cand[2]]["end"] + 0.35
                else:
                    b_["time"] = words[sc_["w0"]]["start"] - 0.1
    else:
        for sc_ in scenes:
            for b_ in (sc_.get("bubbles") or ([sc_["bubble"]] if sc_.get("bubble") else [])):
                b_["time"] = words[sc_["w0"]]["start"] - 0.1
tl_out = {"generic": bool(story.get("generic")), "duration": round(dur + TAIL, 3), "narration": round(dur, 3), "fps": story["fps"],
          "scenes": scenes, "captions": caps, "words": words}
if "v26" in story:
    tl_out["v26"] = bool(story["v26"])
json.dump(tl_out, open(os.path.join(EP, "build/timeline.json"), "w"), indent=1)
for s in scenes: print(s["id"], s["start"], s["end"], s["narration"][:50])
print("chunks", len(caps), "total", round(dur + TAIL, 3))
