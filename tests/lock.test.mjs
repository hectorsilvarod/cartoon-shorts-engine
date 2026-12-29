// Shared render lock: exclusive, waits for live holders, clears stale locks, releases only its own.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { acquireLock, resolveLockPath } from "../src/engine/lock.mjs";

const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "cse-lock-")), "render.lock");
const quiet = () => {};

test("acquire writes pid and release removes the lock", async () => {
  const lp = tmp();
  const h = await acquireLock(lp, { log: quiet });
  assert.ok(fs.readFileSync(lp, "utf8").startsWith(String(process.pid)));
  h.release();
  assert.equal(fs.existsSync(lp), false);
  h.release(); // idempotent
});

test("stale lock from a dead pid is removed", async () => {
  const lp = tmp();
  const child = spawn(process.execPath, ["-e", ""], { stdio: "ignore" });
  const deadPid = child.pid;
  await new Promise((r) => child.on("exit", r));
  fs.writeFileSync(lp, `${deadPid} abc`);
  const h = await acquireLock(lp, { log: quiet, pollMs: 50 });
  assert.ok(fs.readFileSync(lp, "utf8").startsWith(String(process.pid)));
  h.release();
});

test("waits while a live process holds the lock", async () => {
  const lp = tmp();
  const child = spawn(process.execPath, ["-e", "setTimeout(() => {}, 700)"], { stdio: "ignore" });
  fs.writeFileSync(lp, `${child.pid} other`);
  const t0 = Date.now();
  const h = await acquireLock(lp, { log: quiet, pollMs: 50 });
  assert.ok(Date.now() - t0 >= 400, "should have waited for the holder to exit");
  h.release();
});

test("release does not delete a lock owned by someone else", async () => {
  const lp = tmp();
  const h = await acquireLock(lp, { log: quiet });
  fs.writeFileSync(lp, `${process.pid} someone-else`);
  h.release();
  assert.equal(fs.existsSync(lp), true);
});

test("lock path resolution: off disables, explicit wins", () => {
  assert.equal(resolveLockPath("off"), null);
  assert.equal(resolveLockPath("/tmp/x.lock"), "/tmp/x.lock");
});
