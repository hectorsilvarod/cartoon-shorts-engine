#!/usr/bin/env node
// lint.mjs — cheap checks: JS syntax (node --check), JSON validity, Python byte-compile.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", ".git", "renders", ".venv"].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else files.push(p);
  }
})(ROOT);
let bad = 0, n = 0;
const py = ["python3", "python"].find((c) => spawnSync(c, ["--version"]).status === 0);
for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (/\.(m?js)$/.test(f)) {
    n++;
    const r = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" });
    if (r.status !== 0) { bad++; console.log(`syntax error: ${rel}\n${r.stderr}`); }
  } else if (f.endsWith(".json")) {
    n++;
    try { JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { bad++; console.log(`invalid JSON: ${rel}: ${e.message}`); }
  } else if (f.endsWith(".py") && py) {
    n++;
    const r = spawnSync(py, ["-m", "py_compile", f], { encoding: "utf8" });
    if (r.status !== 0) { bad++; console.log(`python error: ${rel}\n${r.stderr}`); }
  }
}
console.log(`lint: ${n} file(s) checked, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);
