#!/usr/bin/env python3
"""audio_envelope.py — Fast CPU 30fps audio envelope + 7-viseme lip-sync extractor.
Reads <ep>/audio/narration.wav + <ep>/audio/words.json + <ep>/build/timeline.json
and writes <ep>/build/audio_envelope.json (zero API calls, <0.3s on CPU).
"""
import json, math, os, sys, wave
import numpy as np

# 7 viseme mouth shapes supported by characters.js v2:
# closed, slight, open_a, open_o, wide_e, f_v, shock

def word_visemes(word: str):
    w = "".join(ch for ch in word.lower() if ch.isalpha())
    if not w:
        return ["closed"]
    out = []
    i = 0
    while i < len(w):
        ch = w[i]
        dig = w[i:i+2]
        if dig in ("oo", "ou", "ow", "oa", "oh"):
            out.append("open_o"); i += 2; continue
        if dig in ("ee", "ea", "ie", "ey"):
            out.append("wide_e"); i += 2; continue
        if dig in ("th", "sh", "ch"):
            out.append("slight"); i += 2; continue
        if ch in ("a", "u"):
            out.append("open_a")
        elif ch in ("o", "w"):
            out.append("open_o")
        elif ch in ("e", "i", "y"):
            out.append("wide_e")
        elif ch in ("f", "v"):
            out.append("f_v")
        elif ch in ("m", "b", "p"):
            out.append("closed")
        else:
            out.append("slight")
        i += 1
    return out or ["slight"]

def load_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        n = wf.getnframes()
        raw = wf.readframes(n)
    dtype = np.int16 if sw == 2 else (np.int32 if sw == 4 else np.uint8)
    arr = np.frombuffer(raw, dtype=dtype).astype(np.float32)
    if sw == 2:
        arr /= 32768.0
    elif sw == 4:
        arr /= 2147483648.0
    else:
        arr = (arr - 128.0) / 128.0
    if ch > 1:
        arr = arr.reshape(-1, ch).mean(axis=1)
    return arr, sr

def extract(ep_dir: str, fps: int = 30):
    wav_path = os.path.join(ep_dir, "audio", "narration.wav")
    if not os.path.exists(wav_path):
        wav_path = os.path.join(ep_dir, "audio", "mix.wav")
    words_path = os.path.join(ep_dir, "audio", "words.json")
    tl_path = os.path.join(ep_dir, "build", "timeline.json")

    samples, sr = load_wav_mono(wav_path)
    duration = len(samples) / float(sr)
    words = []
    if os.path.exists(words_path):
        wdata = json.load(open(words_path, "r", encoding="utf-8"))
        words = wdata if isinstance(wdata, list) else wdata.get("words", [])
    tl = json.load(open(tl_path, "r", encoding="utf-8")) if os.path.exists(tl_path) else {}
    if tl.get("duration"):
        duration = max(duration, float(tl["duration"]))

    total_frames = int(math.ceil(duration * fps)) + 1
    hop = sr / float(fps)

    # Compute per-frame normalized RMS amplitude
    rms = np.zeros(total_frames, dtype=np.float32)
    win = int(sr * 0.045)
    for f in range(total_frames):
        center = int(f * hop)
        a = max(0, center - win // 2)
        b = min(len(samples), center + win // 2)
        if b > a:
            seg = samples[a:b]
            rms[f] = float(np.sqrt(np.mean(seg * seg)))
    p95 = float(np.percentile(rms[rms > 0.002], 95)) if np.any(rms > 0.002) else 0.1
    norm = np.clip(rms / max(p95, 1e-4), 0.0, 1.0)
    # Light temporal smoothing for natural jaw inertia
    smooth = np.copy(norm)
    for f in range(1, total_frames):
        smooth[f] = 0.62 * norm[f] + 0.38 * smooth[f - 1]

    # Map words to frame visemes
    word_idx = 0
    frames = []
    for f in range(total_frames):
        t = f / float(fps)
        amp = round(float(smooth[f]), 3)
        while word_idx + 1 < len(words) and float(words[word_idx].get("end", words[word_idx].get("e", 0))) < t:
            word_idx += 1
        mouth = "closed"
        if amp > 0.09:
            w = words[word_idx] if word_idx < len(words) else None
            ws = float(w.get("start", w.get("s", -1))) if w else -1
            we = float(w.get("end", w.get("e", -1))) if w else -1
            if w and ws - 0.04 <= t <= we + 0.04:
                wt = str(w.get("text", w.get("t", "")))
                vis = word_visemes(wt)
                frac = max(0.0, min(0.999, (t - ws) / max(we - ws, 0.04)))
                cand = vis[int(frac * len(vis))]
                if amp > 0.88 and ("!" in wt or cand == "open_a"):
                    mouth = "open_a"
                elif amp < 0.22 and cand in ("open_a", "open_o"):
                    mouth = "slight"
                else:
                    mouth = cand
            else:
                mouth = "open_a" if amp > 0.55 else ("open_o" if amp > 0.32 else "slight")
        frames.append([amp, mouth])

    out_path = os.path.join(ep_dir, "build", "audio_envelope.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as fp:
        json.dump({"fps": fps, "duration": round(duration, 3), "frames": frames}, fp)
    print(f"wrote {out_path} ({len(frames)} frames @ {fps}fps)")

if __name__ == "__main__":
    ep = sys.argv[1] if len(sys.argv) > 1 else "."
    fps = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    extract(ep, fps)
