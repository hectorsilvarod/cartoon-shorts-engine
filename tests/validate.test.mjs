// Timeline validation: good files pass, broken files produce clear human-readable errors.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { validateTimeline, readJsonFile, catalog } from "../src/engine/validate.mjs";

const demo = () => JSON.parse(fs.readFileSync(new URL("../examples/demo/timeline.json", import.meta.url), "utf8"));

test("catalog reads backgrounds, props and characters from the drawing code", () => {
  const c = catalog();
  assert.ok(c.backgrounds.has("bakery_ext"));
  assert.ok(c.backgrounds.size >= 40);
  assert.ok(c.characters.has("clara") && c.characters.has("milo"));
  assert.ok(c.propInserts.has("elevator_panel_L"));
});

test("demo timeline is valid with no warnings", () => {
  const r = validateTimeline(demo());
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
});

test("missing scenes is an error", () => {
  const r = validateTimeline({ duration: 3 });
  assert.ok(r.errors.some((e) => e.includes('Missing "scenes"')));
});

test("top-level array is an error", () => {
  assert.equal(validateTimeline([]).errors.length, 1);
});

test("scene without start/end explains how to build a timeline from a story", () => {
  const tl = demo();
  delete tl.scenes[1].start;
  const r = validateTimeline(tl);
  assert.ok(r.errors.some((e) => e.includes('missing "start"') && e.includes("cartoon-shorts timeline") === false || e.includes("build a timeline")));
});

test("end before start is an error", () => {
  const tl = demo();
  tl.scenes[0].end = tl.scenes[0].start;
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes("must be after")));
});

test("duplicate scene ids are an error", () => {
  const tl = demo();
  tl.scenes[1].id = tl.scenes[0].id;
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes("duplicate scene id")));
});

test("out-of-order scenes are an error", () => {
  const tl = demo();
  tl.scenes[2].start = 0.1;
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes("time order")));
});

test("unknown background is a warning with a suggestion", () => {
  const tl = demo();
  tl.scenes[0].bg = "bakery_exterior";
  const r = validateTimeline(tl);
  assert.deepEqual(r.errors, []);
  assert.ok(r.warnings.some((w) => w.includes('unknown background "bakery_exterior"') && w.includes('Did you mean "bakery_ext"')));
});

test("unknown character is a warning", () => {
  const tl = demo();
  tl.scenes[0].actors[0].who = "clarra";
  assert.ok(validateTimeline(tl).warnings.some((w) => w.includes('unknown character "clarra"') && w.includes("clara")));
});

test("bad actor coordinate is an error", () => {
  const tl = demo();
  tl.scenes[0].actors[0].x = "left";
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes('"x" must be a number')));
});

test("caption word missing timings is an error", () => {
  const tl = demo();
  delete tl.captions[0].words[0].s;
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes('"s" and "e" must be numbers')));
});

test("negative duration is an error", () => {
  const tl = demo();
  tl.duration = -1;
  assert.ok(validateTimeline(tl).errors.some((e) => e.includes("positive number")));
});

test("invalid JSON reports line and column", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cse-")), "bad.json");
  fs.writeFileSync(f, '{\n  "a": 1,\n  "b": \n}\n');
  assert.throws(() => readJsonFile(f), /not valid JSON \(line \d+, column \d+\)/);
});

test("missing file reports a friendly error", () => {
  assert.throws(() => readJsonFile("/nonexistent/timeline.json"), /File not found/);
});
