// lock.mjs — shared CPU render lock.
// Several render jobs on one machine can agree to run one at a time by sharing a lock file.
// The lock file contains "<pid> <token>". A lock is stale when its pid is no longer running.
// Default path: CARTOON_RENDER_LOCK, else /tmp/shared-cpu-render.lock (kept for compatibility
// with other render jobs on the same machine). Set CARTOON_RENDER_LOCK=off to disable.
import fs from "node:fs";
import crypto from "node:crypto";

export const DEFAULT_LOCK = "/tmp/shared-cpu-render.lock";

export function resolveLockPath(explicit) {
  const v = explicit ?? process.env.CARTOON_RENDER_LOCK;
  if (v === "off" || v === "none" || v === "0") return null;
  return v || DEFAULT_LOCK;
}

export function pidIsAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; }
  catch (e) { return !!e && e.code === "EPERM"; }
}

function readLock(lockPath) {
  try {
    const raw = fs.readFileSync(lockPath, "utf8").trim();
    const [pidRaw, token] = raw.split(/\s+/);
    const pid = Number.parseInt(pidRaw, 10);
    return { raw, pid: Number.isInteger(pid) ? pid : null, token: token || null };
  } catch { return null; }
}

// Remove the lock only if it is still exactly the stale content we inspected, so we never
// delete a fresh lock that another process created in the meantime.
function removeIfUnchanged(lockPath, raw) {
  try {
    if (fs.readFileSync(lockPath, "utf8").trim() === raw) { fs.unlinkSync(lockPath); return true; }
  } catch {}
  return false;
}

export async function acquireLock(lockPath, { log = console.log, pollMs = 5000, emptyGraceMs = 15000 } = {}) {
  if (!lockPath) return { release() {}, path: null };
  const token = crypto.randomBytes(8).toString("hex");
  let announced = false;
  for (;;) {
    try {
      const fd = fs.openSync(lockPath, "wx");
      try { fs.writeSync(fd, `${process.pid} ${token}`); } finally { fs.closeSync(fd); }
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        const cur = readLock(lockPath);
        if (cur && cur.pid === process.pid && cur.token === token) { try { fs.unlinkSync(lockPath); } catch {} }
      };
      return { release, path: lockPath };
    } catch (e) {
      if (!e || e.code !== "EEXIST") throw new Error(`Cannot create render lock ${lockPath}: ${e.message}`);
    }
    const cur = readLock(lockPath);
    if (cur === null) continue; // vanished between open and read
    let stale = false;
    if (cur.pid) stale = !pidIsAlive(cur.pid);
    else {
      // Empty or unreadable lock: only stale if it has been that way for a while
      // (a writer may have created the file but not written its pid yet).
      try { stale = Date.now() - fs.statSync(lockPath).mtimeMs > emptyGraceMs; } catch { continue; }
    }
    if (stale) {
      if (removeIfUnchanged(lockPath, cur.raw)) log(`removed stale render lock ${lockPath} (pid ${cur.pid ?? "unknown"} is not running)`);
      continue;
    }
    if (!announced) { log(`waiting for render lock ${lockPath} held by pid ${cur.pid ?? "unknown"} ...`); announced = true; }
    await new Promise((r) => setTimeout(r, pollMs));
  }
}
