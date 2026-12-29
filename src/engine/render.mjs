// render.mjs — headless Chrome frame renderer -> H.264 MP4 (library used by the CLI).
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { acquireLock, resolveLockPath } from "./lock.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const STAGE_HTML = path.join(HERE, "..", "index.html");
export const DESIGN_W = 1080, DESIGN_H = 1920;

export function findChrome(explicit) {
  const candidates = [explicit, process.env.CHROME_PATH, process.env.PUPPETEER_EXECUTABLE_PATH,
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/snap/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  for (const name of ["google-chrome", "chromium", "chromium-browser"]) {
    const r = spawnSync(process.platform === "win32" ? "where" : "which", [name], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim().split(/\r?\n/)[0];
  }
  throw new Error("Could not find Google Chrome or Chromium. Install it, or set CHROME_PATH to the browser executable.");
}

export function checkFfmpeg() {
  const r = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (r.error || r.status !== 0) throw new Error("ffmpeg was not found on PATH. Install ffmpeg (it also provides ffprobe) and try again.");
}

export async function launchBrowser(chromePath) {
  return puppeteer.launch({
    executablePath: findChrome(chromePath),
    headless: true,
    protocolTimeout: 600000,
    args: ["--no-sandbox", "--allow-file-access-from-files", "--force-device-scale-factor=1", "--hide-scrollbars", "--font-render-hinting=none"],
  });
}

export async function openStage(browser, tl, { width = DESIGN_W, height = DESIGN_H, guides = false } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width, height, deviceScaleFactor: 1 });
  const pageErrors = [];
  p.on("pageerror", (e) => pageErrors.push(e.message));
  await p.goto("file://" + STAGE_HTML, { waitUntil: "networkidle0" });
  // Output size can differ from the 1080x1920 design canvas; the SVG viewBox scales the drawing.
  if (width !== DESIGN_W || height !== DESIGN_H) {
    await p.evaluate((w, h) => { const s = document.getElementById("stage"); s.setAttribute("width", w); s.setAttribute("height", h); }, width, height);
  }
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(async () => {
    await Promise.all(['96px "Archivo Black"', '60px "Bungee"', '800 58px "Nunito"'].map((f) => document.fonts.load(f)));
  });
  await p.evaluate((t) => window.init(t), tl);
  if (guides) await p.evaluate(() => { window.SAFE_GUIDES = true; });
  p.pageErrors = pageErrors;
  return p;
}

function fmtTime(s) {
  s = Math.max(0, Math.round(s));
  return `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`;
}

/** Render a validated timeline to an MP4. */
export async function renderVideo(tl, opts) {
  const {
    out, fps = tl.fps || 30, width = DESIGN_W, height = DESIGN_H, workers = 1,
    audio = null, keepFrames = false, framesDir = null, guides = false, chrome = null,
    lock = undefined, log = console.log, crf = 17, preset = "slow",
  } = opts;
  checkFfmpeg();
  const total = Math.round(tl.duration * fps);
  if (total < 1) throw new Error("The timeline duration is too short to render a single frame.");
  const N = Math.max(1, Math.min(workers, os.cpus().length, total));
  const tmpFrames = framesDir ? path.resolve(framesDir) : fs.mkdtempSync(path.join(os.tmpdir(), "cartoon-frames-"));
  fs.rmSync(tmpFrames, { recursive: true, force: true });
  fs.mkdirSync(tmpFrames, { recursive: true });
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

  const held = await acquireLock(resolveLockPath(lock), { log });
  let browser;
  const t0 = Date.now();
  const cleanup = () => {
    if (!keepFrames && !framesDir) { try { fs.rmSync(tmpFrames, { recursive: true, force: true }); } catch {} }
    held.release();
  };
  const onSignal = (code) => async () => {
    try { if (browser) await browser.close(); } catch {}
    cleanup();
    process.exit(code);
  };
  const sigint = onSignal(130), sigterm = onSignal(143);
  process.once("SIGINT", sigint);
  process.once("SIGTERM", sigterm);
  try {
    browser = await launchBrowser(chrome);
    log(`rendering ${total} frames at ${width}x${height}, ${fps} fps, ${N} worker(s)`);
    const pages = await Promise.all(Array.from({ length: N }, () => openStage(browser, tl, { width, height, guides })));
    let next = 0, written = 0, lastPrint = 0;
    const done = new Map();
    const flush = () => {
      while (done.has(written)) {
        const buf = done.get(written); done.delete(written);
        fs.writeFileSync(path.join(tmpFrames, `f${String(written).padStart(5, "0")}.png`), buf);
        written++;
      }
    };
    const worker = async (p) => {
      for (;;) {
        const f = next++;
        if (f >= total) return;
        // Bound memory: don't race more than a few frames ahead of the frames written to disk.
        while (f - written > N * 6) await new Promise((r) => setTimeout(r, 20));
        await p.evaluate((t) => window.renderFrame(t), f / fps);
        const buf = await p.screenshot({ type: "png", optimizeForSpeed: true });
        done.set(f, buf); flush();
        const now = Date.now();
        if (now - lastPrint > 3000 || written === total) {
          lastPrint = now;
          const el = (now - t0) / 1000;
          const rate = written / Math.max(el, 0.001);
          const eta = rate > 0 ? (total - written) / rate : 0;
          log(`  ${String(Math.floor((written / total) * 100)).padStart(3)}%  frame ${written}/${total}  ${rate.toFixed(1)} fps  elapsed ${fmtTime(el)}  eta ${fmtTime(eta)}`);
        }
      }
    };
    await Promise.all(pages.map(worker));
    const errs = pages.flatMap((p) => p.pageErrors);
    await browser.close(); browser = null;
    if (errs.length) log(`warning: the drawing code reported ${errs.length} page error(s); first: ${errs[0]}`);

    log("encoding MP4 with ffmpeg ...");
    const args = ["-y", "-v", "error", "-framerate", String(fps), "-i", path.join(tmpFrames, "f%05d.png")];
    if (audio) args.push("-i", path.resolve(audio));
    args.push("-map", "0:v");
    if (audio) args.push("-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest");
    args.push("-c:v", "libx264", "-preset", preset, "-crf", String(crf), "-pix_fmt", "yuv420p", "-r", String(fps), "-movflags", "+faststart", path.resolve(out));
    const r = spawnSync("ffmpeg", args, { stdio: ["ignore", "inherit", "pipe"], encoding: "utf8" });
    if (r.status !== 0) throw new Error("ffmpeg failed to encode the video:\n" + (r.stderr || "").trim());
    log(`rendered ${total} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${path.resolve(out)}`);
    return { frames: total, seconds: (Date.now() - t0) / 1000, out: path.resolve(out), pageErrors: errs };
  } finally {
    try { if (browser) await browser.close(); } catch {}
    process.removeListener("SIGINT", sigint);
    process.removeListener("SIGTERM", sigterm);
    cleanup();
  }
}

/** Render selected timestamps to PNG stills (no lock: quick previews). */
export async function renderStills(tl, times, opts) {
  const { outDir, width = DESIGN_W, height = DESIGN_H, guides = false, chrome = null, log = console.log } = opts;
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await launchBrowser(chrome);
  const files = [];
  try {
    const p = await openStage(browser, tl, { width, height, guides });
    for (const t of times) {
      await p.evaluate((tt) => window.renderFrame(tt), t);
      const f = path.join(outDir, `t${t.toFixed(2)}.png`);
      await p.screenshot({ path: f });
      files.push(f);
      log(`  still @ ${t.toFixed(2)}s -> ${f}`);
    }
    if (p.pageErrors.length) log(`warning: page error: ${p.pageErrors[0]}`);
  } finally { await browser.close(); }
  return files;
}
