#!/usr/bin/env python3
"""Verification: ffprobe specs, loudness, proof screenshots, contact sheet, blank-frame scan.
Usage: python tools/verify.py output/episode1-short.mp4"""
import json, subprocess, sys, os
import numpy as np
from PIL import Image
mp4 = sys.argv[1]
EP = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(mp4)))
V = os.path.join(EP, "verify")
os.makedirs(V, exist_ok=True)
probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
    "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,pix_fmt:format=duration,size", "-of", "json", mp4]))
print(json.dumps(probe, indent=1))
TL = json.load(open(os.path.join(EP, "build/timeline.json")))
sc = {s["id"]: s for s in TL["scenes"]}
def mid(i): return (sc[i]["start"] + sc[i]["end"]) / 2
ids = sorted(sc)
shots = {"shot-1-hook.png": min(3.0, TL["duration"] / 4), "shot-2-tension.png": mid(ids[len(ids) // 2]), "shot-3-payoff.png": mid(ids[-2]) if len(ids) > 1 else mid(ids[-1])}
for name, t in shots.items():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", f"{V}/{name}"], check=True)
    print(name, f"@ {t:.2f}s")
# contact sheet: one frame from the middle of each of the 18 scenes -> pad to 4x5? use 6x3
times = [mid(i) for i in sorted(sc)]
os.makedirs(f"{V}/sheet", exist_ok=True)
for k, t in enumerate(times):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", f"{V}/sheet/s{k:02d}.png"], check=True)
ims = [Image.open(f"{V}/sheet/s{k:02d}.png").convert("RGB").resize((270, 480)) for k in range(len(times))]
cols = 6
rows = (len(times) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 270, rows * 480), "white")
for k, im in enumerate(ims): sheet.paste(im, ((k % cols) * 270, (k // cols) * 480))
sheet.save(f"{V}/contact-sheet.png")
# blank/broken frame scan: decode every frame at low res, flag near-uniform frames
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", mp4, "-vf", "scale=54:96", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
fr = np.frombuffer(raw, np.uint8).reshape(-1, 96, 54, 3).astype(np.float32)
stds = fr.reshape(len(fr), -1).std(1)
bad = [int(i) for i in np.where(stds < 6)[0]]
print("frames decoded:", len(fr), "near-uniform (possibly blank) frames:", bad[:20], "count", len(bad))
# loudness
loud = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print("\n".join(l for l in loud.splitlines() if any(k in l for k in ("I:", "LRA:", "Peak:")))[-400:])
json.dump({"probe": probe, "blank_frames": bad, "shots": shots}, open(f"{V}/report.json", "w"), indent=1)
