// Voice provider selection + ElevenLabs voice mapping and line cache (mocked: no real API calls).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname;
const VOICE = path.join(ROOT, "tools", "voice.py");
function python() {
  for (const c of [process.env.PYTHON, "python3", "python"].filter(Boolean)) {
    if (spawnSync(c, ["--version"]).status === 0) return c;
  }
  throw new Error("python3 not found");
}
const PY = python();

// Run a python snippet with tools/ on sys.path and a clean voice-related environment.
function py(code, env = {}) {
  const base = { ...process.env };
  for (const k of ["VOICE_PROVIDER", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "ELEVENLABS_MODEL_ID", "VOICES_CONFIG"]) delete base[k];
  const r = spawnSync(PY, ["-c", `import sys, json\nsys.path.insert(0, ${JSON.stringify(path.join(ROOT, "tools"))})\nimport voice\n${code}`], { encoding: "utf8", env: { ...base, ...env } });
  return r;
}

test("auto picks edge when edge-tts exists, otherwise silent; never ElevenLabs", () => {
  const r = py(`voice.have_edge = lambda: True\nprint(voice.resolve_provider("auto", {}))\nvoice.have_edge = lambda: False\nprint(voice.resolve_provider(None, {}))`);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split("\n"), ["edge", "silent"]);
});

test("ElevenLabs is selected when configured by env, flag, or story", () => {
  let r = py(`print(voice.resolve_provider("auto", {}))`, { VOICE_PROVIDER: "elevenlabs", ELEVENLABS_API_KEY: "test-key" });
  assert.equal(r.stdout.trim(), "elevenlabs", r.stderr);
  r = py(`print(voice.resolve_provider("elevenlabs", {}))`);
  assert.equal(r.stdout.trim(), "elevenlabs");
  r = py(`print(voice.resolve_provider("auto", {"voiceProvider": "elevenlabs"}))`);
  assert.equal(r.stdout.trim(), "elevenlabs");
  r = py(`print(voice.resolve_provider("silent", {}))`, { VOICE_PROVIDER: "elevenlabs" });
  assert.equal(r.stdout.trim(), "silent", "explicit flag wins over env");
});

test("per-speaker ElevenLabs voices resolve: story > config characters > narrator fallback > env", () => {
  const r = py(`
cfg = {"model_id": "model_cfg", "narrator": {"voice_id": "narr_voice"}, "characters": {"clara": {"voice_id": "clara_voice", "model_id": "model_clara"}, "milo": "YOUR_MILO_VOICE_ID"}}
print(voice.resolve_elevenlabs_voice("narrator", {}, cfg))
print(voice.resolve_elevenlabs_voice("clara", {}, cfg))
print(voice.resolve_elevenlabs_voice("milo", {}, cfg))
print(voice.resolve_elevenlabs_voice("clara", {"voices": {"clara": {"voice_id": "story_clara"}}}, cfg))
`, { ELEVENLABS_VOICE_ID: "env_voice" });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split("\n"), [
    "('narr_voice', 'model_cfg')",
    "('clara_voice', 'model_clara')",
    "('narr_voice', 'model_cfg')",
    "('story_clara', 'model_cfg')",
  ]);
});

test("missing voice id gives a clear error naming the speaker", () => {
  const r = py(`voice.resolve_elevenlabs_voice("gus", {}, {})`);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /No ElevenLabs voice id for speaker 'gus'/);
});

// End-to-end voice.py run with the ElevenLabs HTTP call replaced by a mock that writes a tone.
function mockRun(dir, extraEnv = {}, args = []) {
  const script = `
import sys, json, math, wave, struct, subprocess, os
sys.path.insert(0, ${JSON.stringify(path.join(ROOT, "tools"))})
import voice
CALLS = []
def fake(text, voice_id, model, key):
    CALLS.append([text, voice_id, model])
    wav = "/tmp/cse-mock-%d.wav" % len(CALLS)
    with wave.open(wav, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
        w.writeframes(b"".join(struct.pack("<h", int(8000 * math.sin(i / 8))) for i in range(24000)))
    mp3 = wav.replace(".wav", ".mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, mp3], check=True)
    words, t = [], 0.05
    for tok in text.split():
        words.append({"text": tok, "start": t, "end": t + 0.2}); t += 0.25
    return open(mp3, "rb").read(), words
voice.elevenlabs_request = fake
sys.argv = ["voice.py"] + ${JSON.stringify(args)}
try:
    voice.main()
finally:
    print("CALLS=" + json.dumps(CALLS))
`;
  const base = { ...process.env };
  for (const k of ["VOICE_PROVIDER", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "VOICES_CONFIG"]) delete base[k];
  return spawnSync(PY, ["-c", script], { encoding: "utf8", env: { ...base, ...extraEnv }, cwd: dir });
}

function storyDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cse-voice-"));
  fs.copyFileSync(path.join(ROOT, "examples", "demo", "story.json"), path.join(dir, "story.json"));
  const cfg = path.join(dir, "voices.json");
  fs.writeFileSync(cfg, JSON.stringify({ model_id: "eleven_multilingual_v2", narrator: { voice_id: "narr_voice" }, characters: { clara: { voice_id: "clara_voice" } } }));
  return { dir, cfg, story: path.join(dir, "story.json") };
}

test("ElevenLabs end-to-end (mocked): per-character voices, words.json, and cache prevents paying twice", () => {
  const { cfg, story, dir } = storyDir();
  const env = { VOICE_PROVIDER: "elevenlabs", ELEVENLABS_API_KEY: "test-key", VOICES_CONFIG: cfg };
  let r = mockRun(dir, env, [story]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /provider = elevenlabs/);
  let calls = JSON.parse(/CALLS=(.*)/.exec(r.stdout)[1]);
  assert.equal(calls.length, 4);
  assert.deepEqual(calls.map((c) => c[1]), ["narr_voice", "narr_voice", "clara_voice", "narr_voice"]);
  const words = JSON.parse(fs.readFileSync(path.join(dir, "audio", "words.json"), "utf8"));
  assert.equal(words.length, 25);
  assert.ok(words.some((w) => w.speaker === "clara"));
  assert.equal(JSON.parse(fs.readFileSync(path.join(dir, "audio", "voice-provider.json"))).provider, "elevenlabs");

  // second run: everything comes from the cache, zero API calls
  r = mockRun(dir, env, [story]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  calls = JSON.parse(/CALLS=(.*)/.exec(r.stdout)[1]);
  assert.equal(calls.length, 0, "cached lines must not call ElevenLabs again");
  assert.match(r.stdout, /4 reused from cache/);

  // changing one character's voice only regenerates that speaker's line
  fs.writeFileSync(cfg, JSON.stringify({ narrator: { voice_id: "narr_voice" }, characters: { clara: { voice_id: "clara_voice_2" } } }));
  r = mockRun(dir, env, [story]);
  calls = JSON.parse(/CALLS=(.*)/.exec(r.stdout)[1]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][1], "clara_voice_2");
});

test("ElevenLabs without an API key fails clearly before any request", () => {
  const { cfg, story, dir } = storyDir();
  const r = mockRun(dir, { VOICE_PROVIDER: "elevenlabs", VOICES_CONFIG: cfg }, [story]);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /ELEVENLABS_API_KEY is not set/);
  assert.equal(JSON.parse(/CALLS=(.*)/.exec(r.stdout)[1]).length, 0);
});

test("silent provider builds narration and word timings with no keys and no network", () => {
  const { story, dir } = storyDir();
  const r = spawnSync(PY, [VOICE, story, "--provider", "silent"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const words = JSON.parse(fs.readFileSync(path.join(dir, "audio", "words.json"), "utf8"));
  assert.equal(words.length, 25);
  for (let i = 1; i < words.length; i++) assert.ok(words[i].start >= words[i - 1].start);
  const tl = spawnSync(PY, [path.join(ROOT, "tools", "timeline.py"), story], { encoding: "utf8" });
  assert.equal(tl.status, 0, tl.stdout + tl.stderr);
  assert.ok(fs.existsSync(path.join(dir, "build", "timeline.json")));
});
