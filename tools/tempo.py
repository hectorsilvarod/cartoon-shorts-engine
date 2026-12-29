#!/usr/bin/env python3
"""tempo.py — optional pacing fit for generic episodes.
If story.json has "tempo": <factor> (e.g. 1.15), time-stretch the assembled narration
(pitch preserved, ffmpeg atempo) and scale audio/words.json timestamps by 1/factor,
so a 60-90 s episode stays inside the target without re-generating (re-paying) lines.
Idempotent: records the applied factor in audio/tempo-applied.json and never stretches twice.
Usage: python engine/tools/tempo.py episodes/<ep>/story.json"""
import json, os, sys, subprocess
story_path = sys.argv[1]
EP = os.path.dirname(os.path.abspath(story_path))
story = json.load(open(story_path))
factor = float(story.get("tempo", 1.0))
A = lambda n: os.path.join(EP, "audio", n)
rec_p = A("tempo-applied.json")
applied = json.load(open(rec_p)).get("factor", 1.0) if os.path.exists(rec_p) else 1.0
if abs(factor - applied) < 1e-6:
    print("tempo: factor %.3f already applied (or 1.0); nothing to do" % factor); sys.exit(0)
ratio = factor / applied  # additional stretch relative to what is on disk
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A("narration.wav"), "-af", "atempo=%.5f" % ratio, "-ar", "48000", A("narration.tempo.wav")], check=True)
os.replace(A("narration.tempo.wav"), A("narration.wav"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A("narration.wav"), "-b:a", "192k", A("narration.mp3")], check=True)
words = json.load(open(A("words.json")))
for w in words:
    w["start"] = round(w["start"] / ratio, 3); w["end"] = round(w["end"] / ratio, 3)
json.dump(words, open(A("words.json"), "w"), indent=0)
json.dump({"factor": factor}, open(rec_p, "w"))
d = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", A("narration.wav")]).decode().strip()
print("tempo: applied %.3f (x%.3f more); narration now %ss" % (factor, ratio, d))
