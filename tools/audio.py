import os
#!/usr/bin/env python3
"""Synthesize the original soundtrack + sound effects in numpy/scipy, then mix
with the narration (music ducked under the voice) to -14 LUFS.
Usage: python tools/audio.py   ->  audio/music.wav, audio/sfx.wav, audio/mix.wav"""
import json, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
EP = os.environ["EP_DIR"]
TL = json.load(open(os.path.join(EP, "build/timeline.json")))
DUR = TL["duration"] + 0.3
N = int(DUR * SR)
rng = np.random.default_rng(7)
scenes = {s["id"]: s for s in TL["scenes"]}

def note(m): return 440.0 * 2 ** ((m - 69) / 12)

def felt_piano(freq, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    # soft hammer: few partials, slightly inharmonic, fast-decaying highs
    for h, amp in [(1, 1.0), (2, 0.35), (3, 0.14), (4, 0.06), (5, 0.025)]:
        inh = 1 + 0.0004 * h * h
        decay = np.exp(-t * (1.1 + 0.9 * h) / max(0.6, 2.2 - freq / 600))
        out += amp * np.sin(2 * np.pi * freq * h * inh * t + rng.uniform(0, 6.28)) * decay
    att = np.minimum(1, t / 0.008)
    rel = np.minimum(1, (dur - t) / 0.25)
    return out * att * rel * vel * 0.25

def pad(freqs, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.15, 0.0, 0.15):
            out += np.sin(2 * np.pi * (f + det) * t) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * t)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    return out / (len(freqs) * 3) * env

def bass(freq, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    env = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.6)
    return (np.sin(2 * np.pi * freq * t) + 0.2 * np.sin(4 * np.pi * freq * t)) * env * 0.5

def add(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain

# chord progression (MIDI notes), one chord per bar
# calm/nostalgic -> tension (minor) -> warm resolution
C = {
  "Fmaj9": [41, 57, 60, 64, 67],
  "Dm9":   [38, 53, 57, 60, 64],
  "Bbmaj7":[46, 53, 57, 62, 65],
  "Csus":  [36, 55, 60, 62, 67],
  "Am":    [45, 52, 57, 60, 64],
  "Gm":    [43, 55, 58, 62, 67],
  "Dm":    [38, 53, 57, 62, 65],
  "Bb":    [46, 53, 58, 62, 65],
  "F":     [41, 53, 57, 60, 65],
  "C":     [36, 52, 55, 60, 64],
}
def scene_at_frac(f):
    ids = sorted(scenes)
    k = ids[min(len(ids) - 1, max(0, int(round(f * (len(ids) - 1)))))]
    return scenes[k]

if not TL.get("generic"):
  storm_start = scenes[8]["start"]
  payoff = scenes[15]["start"]
  sunrise = scenes[17]["start"]
else:
    ST = json.load(open(os.path.join(EP, "story.json")))
    mus = ST.get("music", {})
    ids_sorted = sorted(scenes)
    def sc_start(i, default_frac):
        if i in scenes: return scenes[i]["start"]
        return scene_at_frac(default_frac)["start"]
    storm_start = sc_start(mus.get("tenseFrom"), 0.4)
    payoff = sc_start(mus.get("warmFrom"), 0.75)
    sunrise = sc_start(mus.get("brightFrom"), 0.9)

music = np.zeros(N)
bar = 3.2
t = 0.0
bi = 0
BOUNCY = bool(TL.get("generic")) and json.load(open(os.path.join(EP, "story.json"))).get("music", {}).get("style") == "bouncy"
SLY_PLUCKED = bool(TL.get("generic")) and json.load(open(os.path.join(EP, "story.json"))).get("music", {}).get("style") == "sly_plucked"

def pizz(freq, dur, vel=1.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    out = np.zeros(n)
    for h, amp in [(1, 1.0), (2, 0.5), (3, 0.28), (4, 0.12), (5, 0.06)]:
        out += amp * np.sin(2 * np.pi * freq * h * tt) * np.exp(-tt * (5.0 + 2.5 * h))
    out[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return out * vel * 0.3

if BOUNCY:
    # Light bouncy original pizzicato bed (ep5 family comedy): walking bass + offbeat plucks.
    bouncy = [["C", [48, 60, 64, 67, 72]], ["Am", [45, 57, 60, 64, 69]], ["F", [41, 57, 60, 65, 69]], ["G", [43, 55, 59, 62, 67]]]
    beat = 0.36
    bar = beat * 4
    while t < DUR:
        name, ch = bouncy[bi % 4]
        lift = 1.08 if t >= payoff else 1.0
        for k in range(4):
            bn = ch[0] + (7 if k % 2 else 0)
            add(music, pizz(note(bn), 0.5, 0.9), t + k * beat, 0.9)
        for k, idx in enumerate([2, 3, 4, 3, 2, 4, 3, 1]):
            add(music, pizz(note(ch[idx] + (12 if t >= sunrise and k in (2, 6) else 0)), 0.45, 0.75 * lift), t + k * beat / 2 + beat / 4, 0.8)
        # soft shaker on eighths
        for k in range(8):
            n = int(0.04 * SR)
            sh = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 90)
            sh = sosfilt(butter(2, [4000, 10000], btype="band", fs=SR, output="sos"), sh)
            add(music, sh / (np.max(np.abs(sh)) + 1e-9), t + k * beat / 2, 0.05 if k % 2 else 0.08)
        t += bar; bi += 1

calm = ["Fmaj9", "Dm9", "Bbmaj7", "Csus"]
tense = ["Dm", "Bb", "Gm", "Am"]
warm = ["Bbmaj7", "F", "Csus", "Dm9", "Bbmaj7", "Fmaj9"]
if SLY_PLUCKED:
    # Curious plucked pizzicato motif (day mystery) -> stealthy night bass -> sly clever reveal!
    curious = [["Dm", [50, 62, 65, 69, 74]], ["Gm", [43, 58, 62, 67, 70]], ["A7", [45, 61, 64, 67, 73]], ["Dm", [50, 62, 65, 69, 72]]]
    stealth = [["Dm", [38, 50, 57, 62, 65]], ["Bb", [46, 58, 62, 65, 70]], ["Gm", [43, 55, 58, 62, 67]], ["A7", [45, 57, 61, 64, 67]]]
    sly     = [["Dmaj7", [50, 62, 66, 69, 73]], ["Gmaj7", [43, 59, 62, 66, 71]], ["A9", [45, 61, 64, 67, 71]], ["Dmaj7", [50, 62, 66, 69, 74]]]
    beat = 0.38
    bar = beat * 4
    while t < DUR:
        if t < storm_start:
            name, ch = curious[bi % 4]
            pat = [1, 3, 2, 4, 3, 2, 4, 1]
            vel_scale = 0.85
        elif t < payoff:
            name, ch = stealth[bi % 4]
            pat = [1, 2, 1, 3, 1, 2, 4, 2]
            vel_scale = 0.68
        else:
            name, ch = sly[bi % 4]
            pat = [1, 2, 4, 3, 2, 4, 3, 4]
            vel_scale = 0.98
        for k in range(4):
            bn = ch[0] + (7 if k == 2 else 0)
            add(music, pizz(note(bn), 0.55, 0.92 * vel_scale), t + k * beat, 0.9)
        for k, idx in enumerate(pat):
            oct_up = 12 if (t >= sunrise and k in (2, 5)) else 0
            add(music, pizz(note(ch[idx] + oct_up), 0.42, 0.72 * vel_scale), t + k * beat / 2 + (0.04 if k % 2 else 0.0), 0.82)
        if t >= payoff:
            # crisp sly finger-snap / rim click on beats 2 and 4
            for k in (1, 3):
                n = int(0.035 * SR)
                sn = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 120)
                sn = sosfilt(butter(2, [2200, 7500], btype="band", fs=SR, output="sos"), sn)
                add(music, sn / (np.max(np.abs(sn)) + 1e-9), t + k * beat, 0.14)
        t += bar; bi += 1

while t < DUR and not BOUNCY and not SLY_PLUCKED:
    if t < storm_start - 1: prog = calm; name = prog[bi % 4]; arp_gain = 1.0
    elif t < payoff: prog = tense; name = prog[bi % 4]; arp_gain = 0.8
    else: prog = warm; name = prog[min(len(warm) - 1, bi % len(warm))] if t < sunrise else "Fmaj9"; arp_gain = 1.0
    ch = C[name]
    inten = 0.55 if t < storm_start else (0.75 if t < payoff else 0.7)
    add(music, pad([note(m) for m in ch[1:]], bar + 0.6), t, 0.55 * inten)
    add(music, bass(note(ch[0] - 12), bar), t, 0.35 * inten)
    steps = 8
    pattern = [1, 2, 3, 4, 3, 2, 3, 4] if t < payoff else [1, 2, 3, 4, 2, 3, 4, 3]
    for k in range(steps):
        m = ch[pattern[k]] + (12 if k in (3, 6) and t >= sunrise else 0)
        at = t + k * bar / steps + rng.uniform(-0.012, 0.012)
        vel = (0.9 if k % 2 == 0 else 0.65) * arp_gain
        add(music, felt_piano(note(m), 2.2, vel), at, 1.0)
    if t >= sunrise:
        for k, m in enumerate([77, 76, 72]):
            add(music, felt_piano(note(m), 2.5, 0.7), t + k * bar / 3, 0.8)
    t += bar; bi += 1

ir_len = int(2.2 * SR)
ir = rng.standard_normal(ir_len) * np.exp(-np.arange(ir_len) / SR * 2.6)
ir = sosfilt(butter(2, 5000, fs=SR, output="sos"), ir)
ir /= np.sqrt(np.sum(ir ** 2))
wet = fftconvolve(music, ir)[:N]
music = music * 0.75 + wet * 0.35
fi = int(1.0 * SR); fo = int(1.0 * SR)
music[:fi] *= np.linspace(0, 1, fi)
music[-fo:] *= np.linspace(1, 0, fo)
music /= np.max(np.abs(music)) + 1e-9
sf.write(os.path.join(EP, "audio/music.wav"), np.stack([music, music], 1) * 0.8, SR)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def env_exp(n, d):
    return np.exp(-np.arange(n) / SR * d)

def bell(freqs, dur, decay):
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * tt) * env_exp(n, decay * (1 + i * 0.6)) for i, (f, a) in enumerate(freqs))
    s[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return s

def bandnoise(dur, lo, hi, shape):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    x = sosfilt(butter(4, [lo, hi], btype="band", fs=SR, output="sos"), x)
    return x * shape(np.arange(n) / SR, dur)

tt = np.arange(N) / SR
if not TL.get("generic"):
    door_t = scenes[10]["start"] + 0.3 * (scenes[10]["end"] - scenes[10]["start"])
    b = bell([(2093, 1.0), (2637, 0.6), (3520, 0.3)], 1.6, 2.5)
    add(sfx, b, door_t, 0.35)
    add(sfx, b, door_t + 0.18, 0.25)
    wind = bandnoise(DUR, 120, 1400, lambda tt, d: 1.0)
    wenv = np.interp(tt, [0, scenes[2]["start"], scenes[6]["start"], storm_start, scenes[11]["start"], scenes[13]["start"], scenes[14]["start"], DUR],
                        [0.25, 0.2, 0.35, 1.0, 0.45, 0.3, 0.12, 0.08])
    wenv *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.23 * tt)
    gust = bandnoise(DUR, 300, 2500, lambda a, d: 1.0) * np.clip(np.sin(2 * np.pi * 0.11 * tt + 1.0), 0, 1) ** 2
    sfx += (wind * 0.9 + gust * 0.5) * wenv * 0.09
    mug_t = scenes[11]["start"] + 0.6
    add(sfx, bell([(2600, 1.0), (5300, 0.4), (7900, 0.15)], 0.35, 14), mug_t, 0.22)
    plate_t = scenes[12]["start"] + 1.0
    add(sfx, bell([(1800, 1.0), (3900, 0.3)], 0.3, 18), plate_t, 0.18)
    r_t = scenes[14]["start"] + 0.8
    rust = bandnoise(0.7, 2000, 9000, lambda a, d: np.clip(np.sin(np.pi * a / d), 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * a)))
    add(sfx, rust / (np.max(np.abs(rust)) + 1e-9), r_t, 0.12)
    rust2 = bandnoise(0.6, 1500, 8000, lambda a, d: np.clip(np.sin(np.pi * a / d), 0, 1))
    add(sfx, rust2 / (np.max(np.abs(rust2)) + 1e-9), scenes[15]["start"] + 0.2, 0.1)
    tick_words = [w for w in TL["words"] if w["text"].lower().startswith("ticking")]
    if tick_words:
        for k in range(6):
            n = int(0.03 * SR)
            tk = rng.standard_normal(n) * env_exp(n, 160)
            tk = sosfilt(butter(2, [2500, 7000], btype="band", fs=SR, output="sos"), tk)
            add(sfx, tk / (np.max(np.abs(tk)) + 1e-9), tick_words[0]["start"] + k * 0.5, 0.12 if k % 2 == 0 else 0.08)
    light_on = [w for w in TL["words"] if w["text"].lower() == "on"][-1]["start"]
    for k, f in enumerate([69, 72, 76, 81]):
        add(sfx, felt_piano(note(f), 3.0, 0.9), light_on + k * 0.16, 0.5)
        add(sfx, bell([(note(f) * 2, 0.3)], 2.5, 1.6), light_on + k * 0.16, 0.12)
else:
    # story-driven cues: story["sfx"] = [{"type": "bell"|"knock"|"paper"|"chime"|"whoosh"|"clap"|"click", "scene": id, "at": frac, "gain": g}]
    # story["ambience"] = [{"type": "wind"|"rain", "from": scene, "to": scene, "gain": g}]
    def cue_time(c):
        scn = scenes.get(c.get("scene"))
        if scn is None: return float(c.get("time", 0))
        return scn["start"] + float(c.get("at", 0.3)) * (scn["end"] - scn["start"]) + float(c.get("offset", 0))
    def knock():
        out = np.zeros(int(0.25 * SR))
        for j in range(3):
            n = int(0.09 * SR)
            k = rng.standard_normal(n) * env_exp(n, 60)
            k = sosfilt(butter(2, [120, 900], btype="band", fs=SR, output="sos"), k)
            i0 = int(j * 0.17 * SR)
            out[i0:i0 + n] += k[: len(out) - i0] / (np.max(np.abs(k)) + 1e-9)
        return out
    def clap_one():
        n = int(0.08 * SR)
        k = rng.standard_normal(n) * env_exp(n, 45)
        return sosfilt(butter(2, [800, 5000], btype="band", fs=SR, output="sos"), k)
    for c in ST.get("sfx", []):
        at = cue_time(c); g = float(c.get("gain", 1.0)); typ = c["type"]
        if typ == "bell":
            b = bell([(2093, 1.0), (2637, 0.6), (3520, 0.3)], 1.6, 2.5)
            add(sfx, b, at, 0.35 * g); add(sfx, b, at + 0.18, 0.25 * g)
        elif typ == "knock":
            add(sfx, knock(), at, 0.5 * g)
        elif typ == "paper":
            rust = bandnoise(0.7, 2000, 9000, lambda a, d: np.clip(np.sin(np.pi * a / d), 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * a)))
            add(sfx, rust / (np.max(np.abs(rust)) + 1e-9), at, 0.5 * g)
        elif typ == "chime":
            for k, f in enumerate([69, 72, 76, 81]):
                add(sfx, felt_piano(note(f), 3.0, 0.9), at + k * 0.16, 0.5 * g)
                add(sfx, bell([(note(f) * 2, 0.3)], 2.5, 1.6), at + k * 0.16, 0.12 * g)
        elif typ == "whoosh":
            w = bandnoise(0.8, 300, 3000, lambda a, d: np.sin(np.pi * a / d) ** 2)
            add(sfx, w / (np.max(np.abs(w)) + 1e-9), at, 0.4 * g)
        elif typ == "beep":
            # Crisp grocery barcode scanner beep (2400 Hz)
            n = int(0.095 * SR); tt = np.arange(n) / SR
            bp = np.sin(2 * np.pi * 2400 * tt) * np.minimum(1, tt / 0.004) * np.minimum(1, (0.095 - tt) / 0.01)
            add(sfx, bp, at, 0.42 * g)
        elif typ == "error_beep":
            # Double harsh self-checkout error tone
            for k, fr in enumerate([520, 390]):
                n = int(0.14 * SR); tt = np.arange(n) / SR
                eb = (np.sin(2 * np.pi * fr * tt) + 0.35 * np.sin(2 * np.pi * fr * 2 * tt)) * np.minimum(1, tt / 0.005) * np.minimum(1, (0.14 - tt) / 0.015)
                add(sfx, eb, at + k * 0.16, 0.38 * g)
        elif typ == "intercom":
            # Store PA chime + brief speaker crackle
            add(sfx, bell([(880, 1.0), (1320, 0.4)], 0.35, 10), at, 0.32 * g)
            add(sfx, bell([(660, 1.0), (990, 0.35)], 0.45, 8), at + 0.18, 0.30 * g)
            cr = bandnoise(0.55, 1400, 5200, lambda a, d: np.sin(np.pi * a / d))
            add(sfx, cr / (np.max(np.abs(cr)) + 1e-9), at + 0.35, 0.18 * g)
        elif typ == "printer":
            # Thermal receipt printer whir
            n = int(0.85 * SR); tt = np.arange(n) / SR
            wh = bandnoise(0.85, 1200, 6200, lambda a, d: np.clip(np.sin(np.pi * a / d), 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * a)))
            add(sfx, wh / (np.max(np.abs(wh)) + 1e-9), at, 0.34 * g)
        elif typ == "click":
            add(sfx, bell([(1800, 1.0), (3600, 0.3)], 0.12, 40), at, 0.5 * g)
        elif typ == "clap":
            for j in range(int(c.get("count", 18))):
                k = clap_one()
                add(sfx, k / (np.max(np.abs(k)) + 1e-9), at + rng.uniform(0, float(c.get("spread", 2.5))), 0.25 * g)
        elif typ == "tick":
            for k in range(int(c.get("count", 4))):
                n = int(0.03 * SR)
                tk = rng.standard_normal(n) * env_exp(n, 160)
                tk = sosfilt(butter(2, [2500, 7000], btype="band", fs=SR, output="sos"), tk)
                add(sfx, tk / (np.max(np.abs(tk)) + 1e-9), at + k * 0.5, (0.5 if k % 2 == 0 else 0.35) * g)
        elif typ == "thunk":
            n = int(0.35 * SR)
            th = np.sin(2 * np.pi * (70 + 40 * np.exp(-np.arange(n) / SR * 30)) * np.arange(n) / SR) * env_exp(n, 14)
            nz = rng.standard_normal(n) * env_exp(n, 60)
            nz = sosfilt(butter(2, [200, 1800], btype="band", fs=SR, output="sos"), nz)
            add(sfx, th + 0.4 * nz / (np.max(np.abs(nz)) + 1e-9), at, 0.7 * g)
        elif typ == "box_drop":
            # Cardboard parcel thump on concrete steps
            n = int(0.28 * SR)
            tt = np.arange(n) / SR
            th = np.sin(2 * np.pi * (88 + 55 * np.exp(-tt * 38)) * tt) * np.exp(-tt * 18)
            cr = rng.standard_normal(n) * np.exp(-tt * 55)
            cr = sosfilt(butter(2, [280, 2200], btype="band", fs=SR, output="sos"), cr)
            add(sfx, th + 0.45 * cr / (np.max(np.abs(cr)) + 1e-9), at, 0.65 * g)
        elif typ == "camera_chirp":
            # Crisp high-tech doorbell camera LED chirp
            for k, f in enumerate([1960, 2640]):
                n = int(0.08 * SR)
                tt = np.arange(n) / SR
                ch = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 32)
                ch[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
                add(sfx, ch, at + k * 0.09, 0.42 * g)
        elif typ == "footsteps":
            # Soft night footsteps on concrete
            for k in range(int(c.get("count", 4))):
                n = int(0.09 * SR)
                tt = np.arange(n) / SR
                st = rng.standard_normal(n) * np.exp(-tt * 48)
                st = sosfilt(butter(2, [180, 1400], btype="band", fs=SR, output="sos"), st)
                add(sfx, st / (np.max(np.abs(st)) + 1e-9), at + k * 0.34, (0.38 if k % 2 == 0 else 0.30) * g)
        elif typ == "sparkle":
            for k, f in enumerate([2637, 3136, 3520, 4186, 4699, 5274]):
                add(sfx, bell([(f, 1.0), (f * 2, 0.25)], 0.5, 9), at + k * 0.07 + rng.uniform(0, 0.02), 0.16 * g)
        elif typ == "steam":
            hs = bandnoise(0.9, 3000, 11000, lambda a, d: np.clip(a / 0.08, 0, 1) * np.exp(-a * 2.2))
            add(sfx, hs / (np.max(np.abs(hs)) + 1e-9), at, 0.35 * g)
        elif typ == "party_horn":
            # Comedic brassy kazoo/party-horn blast with slight pitch lift!
            dur_h = float(c.get("dur", 0.55))
            n = int(dur_h * SR)
            tt = np.arange(n) / SR
            f0 = 330.0 + 45.0 * np.minimum(1.0, tt / 0.12) + 8.0 * np.sin(2 * np.pi * 24 * tt)
            ph = 2 * np.pi * np.cumsum(f0) / SR
            horn = (0.55 * np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph) + 0.18 * np.sin(5 * ph))
            env = np.minimum(1.0, tt / 0.02) * np.minimum(1.0, (dur_h - tt) / 0.08)
            add(sfx, (horn * env) / (np.max(np.abs(horn * env)) + 1e-9), at, 0.72 * g)
        elif typ == "door_creak":
            # Slow suspenseful wooden door creak
            dur_c = float(c.get("dur", 0.9))
            n = int(dur_c * SR)
            tt = np.arange(n) / SR
            f0 = 260.0 + 180.0 * np.sin(np.pi * tt / dur_c) + 35.0 * np.sin(2 * np.pi * 11 * tt)
            ph = 2 * np.pi * np.cumsum(f0) / SR
            cr = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.35 * np.sin(3.1 * ph)) * (0.6 + 0.4 * np.sin(2 * np.pi * 19 * tt))
            env = np.sin(np.pi * tt / dur_c)
            add(sfx, (cr * env) / (np.max(np.abs(cr * env)) + 1e-9), at, 0.52 * g)
        elif typ == "confetti_pop":
            # Crisp pop + papery confetti flutter
            n = int(0.45 * SR)
            tt = np.arange(n) / SR
            pop = np.sin(2 * np.pi * (180 + 240 * np.exp(-tt * 60)) * tt) * np.exp(-tt * 38)
            fl = rng.standard_normal(n) * np.exp(-tt * 9)
            fl = sosfilt(butter(2, [1800, 7200], btype="band", fs=SR, output="sos"), fl)
            sig = pop + 0.55 * fl / (np.max(np.abs(fl)) + 1e-9)
            add(sfx, sig / (np.max(np.abs(sig)) + 1e-9), at, 0.68 * g)
        elif typ == "tv_cheer":
            # Filtered crowd cheer + bright chime for TV ball drop
            dur_v = float(c.get("dur", 1.4))
            n = int(dur_v * SR)
            tt = np.arange(n) / SR
            ch_n = rng.standard_normal(n) * np.minimum(1.0, tt / 0.15) * np.minimum(1.0, (dur_v - tt) / 0.4)
            ch_n = sosfilt(butter(2, [600, 2800], btype="band", fs=SR, output="sos"), ch_n)
            add(sfx, ch_n / (np.max(np.abs(ch_n)) + 1e-9), at, 0.36 * g)
            add(sfx, bell([(784, 1.0), (1046.5, 0.7), (1318.5, 0.5)], 0.9, 3.0), at, 0.45 * g)
        elif typ == "rumble":
            n = int(2.5 * SR)
            rb = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 1.4)
            rb = sosfilt(butter(2, [30, 140], btype="band", fs=SR, output="sos"), rb)
            add(sfx, rb / (np.max(np.abs(rb)) + 1e-9), at, 0.8 * g)
    tt = np.arange(N) / SR
    for a_ in ST.get("ambience", []):
        s0 = scenes[a_["from"]]["start"]; s1 = scenes[a_["to"]]["end"]
        g = float(a_.get("gain", 1.0))
        fade = 1.5
        env = np.clip(np.minimum((tt - s0) / fade + 1, (s1 - tt) / fade + 1), 0, 1)
        env = np.where((tt >= s0 - fade) & (tt <= s1 + fade), env, 0)
        if a_["type"] == "rain":
            rn = bandnoise(DUR, 600, 7000, lambda a, d: 1.0)
            sfx += rn * env * 0.10 * g
        elif a_["type"] == "wind":
            wd = bandnoise(DUR, 120, 1400, lambda a, d: 1.0) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.23 * tt))
            sfx += wd * env * 0.10 * g
        elif a_["type"] == "engine":
            n = len(tt)
            en = np.sin(2 * np.pi * 55 * tt) * 0.6 + np.sin(2 * np.pi * 110 * tt) * 0.3
            sfx += en * env * 0.05 * g
sfx /= max(1.0, np.max(np.abs(sfx)))
sf.write(os.path.join(EP, "audio/sfx.wav"), np.stack([sfx, sfx], 1), SR)
print("wrote music + sfx")
