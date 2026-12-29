// CLI behaviour: help, validation exit codes, bad flags, story-vs-timeline hints.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const CLI = new URL("../bin/cartoon-shorts.mjs", import.meta.url).pathname;
const DEMO = new URL("../examples/demo/timeline.json", import.meta.url).pathname;
const STORY = new URL("../examples/demo/story.json", import.meta.url).pathname;
const run = (...args) => spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });

test("help lists commands", () => {
  const r = run("--help");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /cartoon-shorts render/);
  assert.match(r.stdout, /--provider/);
});

test("validate passes the demo timeline", () => {
  const r = run("validate", DEMO);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /OK/);
});

test("validate fails with exit code 2 and readable errors", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cse-cli-"));
  const f = path.join(dir, "bad.json");
  fs.writeFileSync(f, JSON.stringify({ generic: true, duration: 2, scenes: [{ id: 1, bg: "bakery_ext", start: 1, end: 0.5 }] }));
  const r = run("validate", f);
  assert.equal(r.status, 2);
  assert.match(r.stdout, /error:.*must be after/);
});

test("strict turns warnings into failure", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cse-cli-"));
  const tl = JSON.parse(fs.readFileSync(DEMO, "utf8"));
  tl.scenes[0].bg = "no_such_place";
  const f = path.join(dir, "warn.json");
  fs.writeFileSync(f, JSON.stringify(tl));
  assert.equal(run("validate", f).status, 0);
  assert.equal(run("validate", f, "--strict").status, 2);
});

test("rendering a story file points to the build command", () => {
  const r = run("render", STORY);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /looks like a story file.*build/);
});

test("bad resolution and workers are rejected before rendering", () => {
  let r = run("render", DEMO, "--resolution", "big");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--resolution must look like/);
  r = run("render", DEMO, "--workers", "0");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /--workers must be/);
  r = run("render", DEMO, "--width", "541");
  assert.match(r.stderr, /even numbers/);
});

test("unknown command is an error", () => {
  const r = run("frobnicate");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Unknown command/);
});

test("missing file is a friendly error", () => {
  const r = run("validate", "does-not-exist.json");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /File not found/);
});

test("catalog lists backgrounds and characters", () => {
  const r = run("catalog");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /bakery_ext/);
  assert.match(r.stdout, /clara/);
});
