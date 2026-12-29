// validate.mjs — checks a timeline JSON before rendering and explains problems in plain English.
// Errors stop the render. Warnings are printed but rendering continues (unknown names silently
// fall back to defaults inside the drawing code, which is exactly why we warn about them).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, "..");

function read(f) { return fs.readFileSync(path.join(SRC, f), "utf8"); }

function keysOfObject(source, exportName) {
  const i = source.indexOf("export const " + exportName);
  if (i < 0) return [];
  const body = source.slice(i);
  const end = body.indexOf("\n};");
  return [...body.slice(0, end).matchAll(/^\s{2}([a-z_0-9]+):\s*\{/gm)].map((m) => m[1]);
}

/** Names the drawing code understands, read straight from the source so the list never goes stale. */
export function catalog() {
  const sets = read("sets.js");
  const backgrounds = new Set([...sets.matchAll(/sc\.bg === "([a-z_0-9]+)"/g)].map((m) => m[1]));
  const propInserts = new Set(["sandwich_floor"]);
  for (const m of sets.matchAll(/\[([^\]]*)\]\.includes\(sc\.propInsert\)/g))
    for (const n of m[1].matchAll(/"([a-z_0-9]+)"/g)) propInserts.add(n[1]);
  for (const m of sets.matchAll(/"(elevator_panel_[A-Za-z_0-9]+)"/g)) propInserts.add(m[1]);
  const characters = new Set([...keysOfObject(read("characters.js"), "CAST"), ...keysOfObject(read("cast_extra.js"), "EXTRA")]);
  return { backgrounds, propInserts, characters };
}

const SHOTS = new Set(["wide", "medium", "closeup_left", "closeup_right", "reaction_closeup", "prop_insert"]);
const EXPRESSIONS = new Set(["neutral", "happy", "warm", "proud", "sad", "shocked", "worried", "stern", "angry"]);

const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function suggest(name, options) {
  if (typeof name !== "string") return "";
  let best = null, bestD = Infinity;
  for (const o of options) {
    const d = lev(name, o);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best && bestD <= Math.max(2, Math.floor(name.length / 3)) ? ` Did you mean "${best}"?` : "";
}
function lev(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Read and parse a JSON file with friendly errors. */
export function readJsonFile(file) {
  let raw;
  try { raw = fs.readFileSync(file, "utf8"); }
  catch (e) {
    if (e.code === "ENOENT") throw new Error(`File not found: ${file}`);
    throw new Error(`Cannot read ${file}: ${e.message}`);
  }
  try { return JSON.parse(raw); }
  catch (e) {
    let m = /position (\d+)/.exec(e.message) || /line (\d+) column (\d+)/.exec(e.message);
    let where = "";
    if (!m) {
      // Newer V8 messages omit the position. Scan prefixes: a prefix is merely "incomplete" when the
      // parser complains at its very end; the first prefix that fails before its end holds the mistake.
      for (let n = 1; n <= raw.length && !m; n++) {
        try { JSON.parse(raw.slice(0, n)); }
        catch (err) {
          const pm = /position (\d+)/.exec(err.message);
          const incomplete = /end of JSON input/i.test(err.message) || /Unterminated string/i.test(err.message) || (pm && Number(pm[1]) >= n);
          if (!incomplete) m = [null, String(pm ? Number(pm[1]) : n - 1)];
        }
      }
    }
    if (m) {
      let pos = Number(m[1]);
      if (m[2] !== undefined) {
        const lines = raw.split("\n");
        pos = lines.slice(0, pos - 1).reduce((n, l) => n + l.length + 1, 0) + Number(m[2]) - 1;
      }
      const before = raw.slice(0, pos);
      const line = before.split("\n").length;
      const col = pos - before.lastIndexOf("\n");
      where = ` (line ${line}, column ${col})`;
    }
    throw new Error(`${file} is not valid JSON${where}: ${e.message}. Check for a missing comma, quote, or bracket.`);
  }
}

/**
 * Validate a parsed timeline.
 * @returns {{errors: string[], warnings: string[]}}
 */
export function validateTimeline(tl, { cat = catalog() } = {}) {
  const errors = [], warnings = [];
  const E = (m) => errors.push(m), W = (m) => warnings.push(m);

  if (!isObj(tl)) { E("The timeline must be a JSON object ({ ... }) at the top level."); return { errors, warnings }; }

  if (tl.scenes === undefined) E('Missing "scenes": add a list of scenes, e.g. "scenes": [ { "id": 1, ... } ].');
  else if (!Array.isArray(tl.scenes)) E('"scenes" must be a list (square brackets).');
  else if (tl.scenes.length === 0) E('"scenes" is empty: a video needs at least one scene.');

  if (tl.duration !== undefined && (!isNum(tl.duration) || tl.duration <= 0)) E(`"duration" must be a positive number of seconds (got ${JSON.stringify(tl.duration)}).`);
  if (tl.fps !== undefined && (!isNum(tl.fps) || tl.fps <= 0 || tl.fps > 120)) E(`"fps" must be a number between 1 and 120 (got ${JSON.stringify(tl.fps)}).`);
  if (tl.generic !== undefined && typeof tl.generic !== "boolean") E('"generic" must be true or false.');
  if (tl.generic === false) W('"generic" is false, so the legacy renderer is used. New projects should set "generic": true.');
  if (tl.generic === undefined) W('"generic" is missing; the legacy renderer will be used. Set "generic": true for the modern look.');

  if (tl.captions !== undefined && !Array.isArray(tl.captions)) E('"captions" must be a list.');
  if (Array.isArray(tl.captions)) {
    tl.captions.forEach((c, i) => {
      const at = `captions[${i}]`;
      if (!isObj(c)) { E(`${at} must be an object with "start", "end" and "words".`); return; }
      if (!isNum(c.start) || !isNum(c.end)) E(`${at}: "start" and "end" must be numbers (seconds).`);
      else if (c.end <= c.start) E(`${at}: "end" (${c.end}) must be after "start" (${c.start}).`);
      if (!Array.isArray(c.words) || c.words.length === 0) { E(`${at}: "words" must be a non-empty list.`); return; }
      c.words.forEach((w, j) => {
        if (!isObj(w) || typeof w.t !== "string") E(`${at}.words[${j}]: each word must look like { "t": "HELLO", "s": 0.0, "e": 0.3 }.`);
        else if (!isNum(w.s) || !isNum(w.e)) E(`${at}.words[${j}] ("${w.t}"): "s" and "e" must be numbers (seconds).`);
      });
    });
  }

  if (!Array.isArray(tl.scenes)) return { errors, warnings };

  const ids = new Set();
  let prevStart = -Infinity;
  let maxEnd = 0;
  tl.scenes.forEach((sc, i) => {
    const at = `scenes[${i}]`;
    if (!isObj(sc)) { E(`${at} must be an object.`); return; }
    const label = sc.id !== undefined ? `${at} (id ${JSON.stringify(sc.id)})` : at;
    if (sc.id === undefined) W(`${at}: missing "id". Give every scene a unique number.`);
    else if (ids.has(sc.id)) E(`${label}: duplicate scene id. Scene ids must be unique.`);
    else ids.add(sc.id);

    const hasStart = sc.start !== undefined, hasEnd = sc.end !== undefined;
    if (!hasStart || !hasEnd) {
      E(`${label}: missing ${!hasStart ? '"start"' : ""}${!hasStart && !hasEnd ? " and " : ""}${!hasEnd ? '"end"' : ""} (seconds). If this is a story file, build a timeline from it first with "cartoon-shorts build <story.json>".`);
    } else {
      if (!isNum(sc.start) || !isNum(sc.end)) E(`${label}: "start" and "end" must be numbers (seconds).`);
      else {
        if (sc.start < 0) E(`${label}: "start" cannot be negative.`);
        if (sc.end <= sc.start) E(`${label}: "end" (${sc.end}) must be after "start" (${sc.start}).`);
        if (sc.start < prevStart) E(`${label}: starts at ${sc.start}s, before the previous scene (${prevStart}s). Scenes must be in time order.`);
        prevStart = sc.start;
        maxEnd = Math.max(maxEnd, sc.end);
      }
    }

    if (sc.bg === undefined && sc.shot !== "prop_insert") W(`${label}: missing "bg"; the default bus-stop background will be drawn.`);
    else if (sc.bg !== undefined && typeof sc.bg !== "string") E(`${label}: "bg" must be a text name.`);
    else if (sc.bg !== undefined && tl.generic === true && !cat.backgrounds.has(sc.bg)) W(`${label}: unknown background "${sc.bg}"; the bus-stop background will be drawn instead.${suggest(sc.bg, cat.backgrounds)}`);

    if ((sc.bg === "prop_insert" || sc.shot === "prop_insert") && sc.propInsert !== undefined && !cat.propInserts.has(sc.propInsert))
      W(`${label}: unknown propInsert "${sc.propInsert}".${suggest(sc.propInsert, cat.propInserts)}`);

    if (sc.shot !== undefined && !SHOTS.has(sc.shot)) W(`${label}: unknown shot "${sc.shot}"; the camera will use its default move.${suggest(sc.shot, SHOTS)}`);

    if (sc.actors !== undefined && !Array.isArray(sc.actors)) E(`${label}: "actors" must be a list.`);
    (Array.isArray(sc.actors) ? sc.actors : []).forEach((a, j) => {
      const aat = `${label}.actors[${j}]`;
      if (!isObj(a)) { E(`${aat} must be an object.`); return; }
      if (typeof a.who !== "string" || !a.who) E(`${aat}: missing "who" (the character name).`);
      else if (!cat.characters.has(a.who)) W(`${aat}: unknown character "${a.who}"; a default character will be drawn instead.${suggest(a.who, cat.characters)}`);
      for (const k of ["x", "y"]) if (a[k] !== undefined && !isNum(a[k])) E(`${aat}: "${k}" must be a number (pixels on the 1080x1920 canvas).`);
      if (a.x === undefined || a.y === undefined) W(`${aat}: missing "x" or "y"; the character may be drawn off-screen.`);
      if (a.scale !== undefined && (!isNum(a.scale) || a.scale <= 0)) E(`${aat}: "scale" must be a positive number (1 = normal size).`);
      const face = a.face ?? a.expr;
      if (face !== undefined && !EXPRESSIONS.has(face)) W(`${aat}: unknown expression "${face}"; it will look neutral.${suggest(face, EXPRESSIONS)}`);
      for (const k of ["from", "to", "enter", "exit"]) if (a[k] !== undefined && !(Array.isArray(a[k]) && a[k].length >= 1 && a[k].every(isNum))) E(`${aat}: "${k}" must be a list of numbers, e.g. [-400, 0].`);
    });

    if (sc.camera !== undefined) {
      if (!isObj(sc.camera)) E(`${label}: "camera" must be an object like { "from": [1, 0, 0], "to": [1.05, 0, -10] }.`);
      else for (const k of ["from", "to"]) if (sc.camera[k] !== undefined && !(Array.isArray(sc.camera[k]) && sc.camera[k].length === 3 && sc.camera[k].every(isNum)))
        E(`${label}: camera "${k}" must be three numbers [zoom, panX, panY].`);
    }
    for (const k of ["titleCard", "endCard"]) if (sc[k] !== undefined && tl.generic !== false && !Array.isArray(sc[k])) W(`${label}: "${k}" should be a list of text lines, e.g. ["HELLO", "WORLD"].`);
  });

  if (tl.scenes.length && isObj(tl.scenes[0]) && isNum(tl.scenes[0].start) && tl.scenes[0].start > 0)
    W(`The first scene starts at ${tl.scenes[0].start}s, so the video opens on a held frame.`);

  if (tl.duration === undefined) {
    if (maxEnd > 0) W(`"duration" is missing; ${maxEnd}s (the end of the last scene) will be used.`);
    else if (!errors.length) E('Missing "duration" (total video length in seconds).');
  } else if (isNum(tl.duration) && maxEnd > tl.duration + 0.001) {
    W(`The last scene ends at ${maxEnd}s, after "duration" (${tl.duration}s); the video stops at ${tl.duration}s.`);
  }

  if (tl.audioEnvelope !== undefined) {
    const env = tl.audioEnvelope;
    if (!isObj(env) || !Array.isArray(env.frames)) E('"audioEnvelope" must be an object with a "frames" list.');
  }
  return { errors, warnings };
}

export function formatReport(file, { errors, warnings }) {
  const out = [];
  for (const w of warnings) out.push(`  warning: ${w}`);
  for (const e of errors) out.push(`  error:   ${e}`);
  if (errors.length) out.push(`${file}: ${errors.length} error(s), ${warnings.length} warning(s). Fix the errors above and try again.`);
  else out.push(`${file}: OK (${warnings.length} warning(s)).`);
  return out.join("\n");
}
