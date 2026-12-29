#!/usr/bin/env node
// cartoon-shorts — command line for the Cartoon Shorts Engine.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { readJsonFile, validateTimeline, formatReport } from "../src/engine/validate.mjs";
import { renderVideo, renderStills } from "../src/engine/render.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Minimal .env loader (KEY=VALUE lines). Existing environment variables win.
function loadDotEnv() {
  const f = path.join(ROOT, ".env");
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}

const HELP = `Cartoon Shorts Engine — code-drawn 9:16 cartoon shorts.

Usage:
  cartoon-shorts render <timeline.json> [options]   Render a timeline to an MP4
  cartoon-shorts stills <timeline.json> --times 1,4 Render PNG stills at given seconds
  cartoon-shorts validate <timeline.json> [--strict] Check a timeline and explain problems
  cartoon-shorts build <story.json> [options]      Story -> voice -> timeline -> music -> MP4
  cartoon-shorts demo [options]                    Build the bundled demo episode
  cartoon-shorts catalog                           List backgrounds and characters

Render options:
  --out <file>            Output MP4 (default: renders/<timeline name>.mp4)
  --audio <file>          Audio track to mux in (wav/mp3)
  --workers <n>           Parallel browser pages (default: 2)
  --fps <n>               Frames per second (default: timeline fps or 30)
  --resolution <WxH>      Output size, 9:16 (default: 1080x1920)
  --width <n> --height <n>  Output size as separate numbers
  --stills <t1,t2>        Only save PNG stills at these seconds
  --guides                Draw safe-area guides (preview only)
  --frames-dir <dir>      Keep PNG frames in this folder
  --keep-frames           Keep the temporary PNG frames
  --lock <path|off>       Shared render lock file (default: $CARTOON_RENDER_LOCK or /tmp/shared-cpu-render.lock)
  --chrome <path>         Chrome/Chromium executable (default: $CHROME_PATH or auto-detect)
  --strict                Treat validation warnings as errors
  --skip-validate         Render without validating the timeline

Build options (in addition to the render options):
  --provider <name>       Voice: auto (default), silent, edge, elevenlabs
  --no-music              Skip the synthesized music and sound effects
  --reuse-voice           Keep existing audio/narration + words.json
`;

const OPTIONS = {
  out: { type: "string" }, audio: { type: "string" }, workers: { type: "string" }, fps: { type: "string" },
  resolution: { type: "string" }, width: { type: "string" }, height: { type: "string" }, stills: { type: "string" },
  times: { type: "string" }, guides: { type: "boolean" }, "frames-dir": { type: "string" }, "keep-frames": { type: "boolean" },
  lock: { type: "string" }, chrome: { type: "string" }, strict: { type: "boolean" }, "skip-validate": { type: "boolean" },
  provider: { type: "string" }, "no-music": { type: "boolean" }, "reuse-voice": { type: "boolean" },
  help: { type: "boolean", short: "h" },
};

class UsageError extends Error {}

function intOpt(v, name, min, max) {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new UsageError(`--${name} must be a whole number between ${min} and ${max} (got "${v}").`);
  return n;
}

function sizeOpts(o) {
  let width, height;
  if (o.resolution) {
    const m = /^(\d+)x(\d+)$/i.exec(o.resolution);
    if (!m) throw new UsageError(`--resolution must look like 1080x1920 (got "${o.resolution}").`);
    width = Number(m[1]); height = Number(m[2]);
  }
  width = intOpt(o.width, "width", 90, 4320) ?? width ?? 1080;
  height = intOpt(o.height, "height", 160, 7680) ?? height ?? 1920;
  if (width % 2 || height % 2) throw new UsageError("Width and height must be even numbers (H.264 yuv420p requirement).");
  if (Math.abs(width / height - 1080 / 1920) > 0.01) console.warn(`warning: ${width}x${height} is not 9:16, so the picture will look stretched.`);
  return { width, height };
}

function loadTimeline(file, o) {
  const tl = readJsonFile(file);
  if (tl && Array.isArray(tl.scenes) && tl.scenes.length && tl.scenes[0] && tl.scenes[0].start === undefined && tl.duration === undefined) {
    throw new UsageError(`${file} looks like a story file (scenes have no start/end times). Use "cartoon-shorts build ${file}" instead.`);
  }
  if (!o["skip-validate"]) {
    const rep = validateTimeline(tl);
    if (rep.warnings.length || rep.errors.length) console.log(formatReport(file, rep));
    if (rep.errors.length || (o.strict && rep.warnings.length)) process.exit(2);
  }
  if (tl.duration === undefined) tl.duration = Math.max(...tl.scenes.map((s) => s.end));
  // Lip-sync: use build/audio_envelope.json beside the timeline when the timeline has none.
  const envPath = path.join(path.dirname(path.resolve(file)), "audio_envelope.json");
  if (!tl.audioEnvelope && fs.existsSync(envPath)) {
    try { tl.audioEnvelope = readJsonFile(envPath); } catch (e) { console.warn("warning: " + e.message); }
  }
  return tl;
}

function findAudioNextTo(file) {
  const dir = path.dirname(path.resolve(file));
  for (const c of ["audio/mix.wav", "mix.wav", "audio/narration.wav", "audio/narration.mp3", "narration.wav"]) {
    const p = path.join(dir, c);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function cmdRender(file, o, { stillsOnly = false } = {}) {
  if (!file) throw new UsageError("Missing timeline file. Example: cartoon-shorts render examples/demo/timeline.json");
  const tl = loadTimeline(file, o);
  const { width, height } = sizeOpts(o);
  const fps = intOpt(o.fps, "fps", 1, 120);
  const stills = o.stills ?? (stillsOnly ? o.times : undefined);
  if (stillsOnly && !stills) throw new UsageError("stills needs --times 1.5,4.0");
  if (stills) {
    const times = stills.split(",").map((s) => Number(s.trim()));
    if (times.some((t) => !Number.isFinite(t) || t < 0)) throw new UsageError(`Still times must be seconds, e.g. --stills 1.5,4 (got "${stills}").`);
    const outDir = o.out ? path.resolve(o.out) : path.join(ROOT, "renders", "stills");
    await renderStills(tl, times, { outDir, width, height, guides: !!o.guides, chrome: o.chrome });
    return;
  }
  const base = path.basename(file).replace(/\.json$/i, "");
  const out = o.out ? path.resolve(o.out) : path.join(ROOT, "renders", `${base}.mp4`);
  let audio = o.audio ? path.resolve(o.audio) : findAudioNextTo(file);
  if (o.audio && !fs.existsSync(audio)) throw new UsageError(`Audio file not found: ${audio}`);
  if (audio) console.log(`audio: ${audio}`);
  await renderVideo(tl, {
    out, fps, width, height, workers: intOpt(o.workers, "workers", 1, 32) ?? Number(process.env.WORKERS || 2),
    audio, keepFrames: !!o["keep-frames"], framesDir: o["frames-dir"], guides: !!o.guides, chrome: o.chrome, lock: o.lock,
  });
}

function cmdValidate(file, o) {
  if (!file) throw new UsageError("Missing timeline file.");
  const tl = readJsonFile(file);
  const rep = validateTimeline(tl);
  console.log(formatReport(file, rep));
  if (rep.errors.length || (o.strict && rep.warnings.length)) process.exit(2);
}

function python() {
  if (process.env.PYTHON) return process.env.PYTHON;
  for (const c of [path.join(ROOT, ".venv", "bin", "python"), "python3", "python"]) {
    const r = spawnSync(c, ["--version"], { encoding: "utf8" });
    if (!r.error && r.status === 0) return c;
  }
  throw new Error("Python 3 was not found. Install Python 3.10+ (needed for voice, timeline and music).");
}

function py(args, env = {}) {
  const r = spawnSync(python(), args, { stdio: "inherit", cwd: ROOT, env: { ...process.env, ...env } });
  if (r.status !== 0) throw new Error(`Step failed: python ${args.map((a) => path.relative(ROOT, a) || a).join(" ")}`);
}

async function cmdBuild(storyArg, o) {
  if (!storyArg) throw new UsageError("Missing story file. Example: cartoon-shorts build examples/demo/story.json");
  const story = path.resolve(storyArg);
  const st = readJsonFile(story);
  if (!st || !Array.isArray(st.scenes)) throw new UsageError(`${story} is not a story file (missing "scenes").`);
  const ep = path.dirname(story);
  for (const d of ["audio", "build", "output"]) fs.mkdirSync(path.join(ep, d), { recursive: true });
  const T = (n) => path.join(ROOT, "tools", n);
  if (!o["reuse-voice"]) {
    const args = [T("voice.py"), story];
    if (o.provider) args.push("--provider", o.provider);
    py(args);
    fs.rmSync(path.join(ep, "audio", "tempo-applied.json"), { force: true }); // freshly assembled = unstretched
    py([T("tempo.py"), story]);
    py([T("align_words.py"), story]);
  }
  py([T("timeline.py"), story]);
  const tlPath = path.join(ep, "build", "timeline.json");
  let audio = null;
  if (!o["no-music"]) {
    py([T("audio.py")], { EP_DIR: ep });
    py([T("mix.py"), ep]);
    audio = path.join(ep, "audio", "mix.wav");
  } else {
    audio = findAudioNextTo(tlPath);
  }
  const envPath = path.join(ep, "build", "audio_envelope.json");
  if (fs.existsSync(path.join(ep, "audio", "narration.wav"))) py([T("audio_envelope.py"), ep, String(st.fps || 30)]);
  const out = o.out ? path.resolve(o.out) : path.join(ep, "output", `${path.basename(ep)}.mp4`);
  const pass = { ...o, out, audio: audio ?? undefined };
  await cmdRender(tlPath, pass);
  return out;
}

async function main() {
  loadDotEnv();
  let parsed;
  try { parsed = parseArgs({ args: process.argv.slice(2), options: OPTIONS, allowPositionals: true }); }
  catch (e) { throw new UsageError(e.message + "\n\n" + HELP); }
  const { values: o, positionals } = parsed;
  const [cmd, file] = positionals;
  if (!cmd || o.help || cmd === "help") { console.log(HELP); return; }
  switch (cmd) {
    case "render": return cmdRender(file, o);
    case "stills": return cmdRender(file, o, { stillsOnly: true });
    case "validate": return cmdValidate(file, o);
    case "build": return cmdBuild(file, o);
    case "demo": return cmdBuild(path.join(ROOT, "examples", "demo", "story.json"), o);
    case "catalog": {
      const { catalog } = await import("../src/engine/validate.mjs");
      const c = catalog();
      console.log("Backgrounds:\n  " + [...c.backgrounds].sort().join(", "));
      console.log("Prop inserts:\n  " + [...c.propInserts].sort().join(", "));
      console.log("Characters:\n  " + [...c.characters].sort().join(", "));
      return;
    }
    default: throw new UsageError(`Unknown command "${cmd}".\n\n` + HELP);
  }
}

main().catch((e) => {
  console.error("error: " + (e instanceof UsageError ? e.message : e.stack || e.message));
  process.exit(e instanceof UsageError ? 1 : 1);
});
