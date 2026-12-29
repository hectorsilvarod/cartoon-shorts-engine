#!/usr/bin/env python3
"""mix.py — mix narration + music bed + SFX for one episode.
Default: music sits 20 dB under the narration (measured RMS over speech), SFX sit ~12 dB under,
final master loudness-normalised to -14 LUFS (true peak <= -1.5 dBTP).
Usage: python engine/tools/mix.py <episode_dir> [--music-under-db 20]
"""
import sys, os, subprocess, json
import numpy as np, soundfile as sf

ep = sys.argv[1]
under = float(sys.argv[sys.argv.index('--music-under-db') + 1]) if '--music-under-db' in sys.argv else 20.0
A = lambda n: os.path.join(ep, 'audio', n)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A('narration.mp3'), '-ar', '48000', '-ac', '1', A('narration.wav')], check=True)
voice, sr = sf.read(A('narration.wav'))
if voice.ndim > 1: voice = voice.mean(1)
music, _ = sf.read(A('music.wav')); music = music.mean(1) if music.ndim > 1 else music
sfx, _ = sf.read(A('sfx.wav')); sfx = sfx.mean(1) if sfx.ndim > 1 else sfx
N = max(len(voice), len(music), len(sfx))
pad = lambda x: np.pad(x, (0, N - len(x)))
voice, music, sfx = pad(voice), pad(music), pad(sfx)
# speech-active RMS of the voice (ignore silences)
fr = 4800
frames = voice[: len(voice) // fr * fr].reshape(-1, fr)
rms = np.sqrt((frames ** 2).mean(1) + 1e-12)
active = rms[rms > rms.max() * 0.1]
v_rms = float(np.sqrt((active ** 2).mean()))
m_rms = float(np.sqrt((music ** 2).mean() + 1e-12))
s_rms = float(np.sqrt((sfx ** 2).mean() + 1e-12))
m_gain = v_rms * 10 ** (-under / 20) / m_rms
s_gain = v_rms * 10 ** (-12 / 20) / s_rms
bg = music * m_gain + sfx * s_gain
# gentle extra ducking while the voice speaks (keeps music ~20 dB under, dips a bit more on loud syllables)
env = np.abs(voice)
k = np.ones(2400) / 2400
env = np.convolve(env, k, mode='same')
duck = 1 - 0.35 * np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
bg = bg * duck
mix = voice + bg
sf.write(A('premix.wav'), np.stack([mix, mix], 1), sr)
# two-pass loudnorm to -14 LUFS
p = subprocess.run(['ffmpeg', '-hide_banner', '-i', A('premix.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(p[p.rindex('{'):p.rindex('}') + 1])
f = ('loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s:linear=true' %
     (j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset']))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A('premix.wav'), '-af', f, '-ar', '48000', A('mix.wav')], check=True)
bg_db = 20 * np.log10(np.sqrt(((music * m_gain) ** 2).mean()) / v_rms)
print('music under narration: %.1f dB (target -%.1f dB); sfx gain %.3f; music gain %.3f' % (bg_db, under, s_gain, m_gain))
json.dump({'music_under_db': round(float(bg_db), 2), 'target_db': -under}, open(os.path.join(ep, 'build', 'mix-report.json'), 'w'), indent=1)
