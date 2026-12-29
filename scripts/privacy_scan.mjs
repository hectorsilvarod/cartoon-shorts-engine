#!/usr/bin/env node
// privacy_scan.mjs — fails if tracked files contain secrets, emails, home paths, or private terms.
// Usage: node scripts/privacy_scan.mjs
//   PRIVACY_DENY_FILE=/path/outside/repo/deny.txt  adds private terms (one per line, case-insensitive).
// The deny file must live OUTSIDE the repository so personal names are never committed.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const PATTERNS = [
  ["email address", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
  ["home directory path", /(?:\/home\/[a-z0-9_-]+|\/Users\/[A-Za-z0-9_-]+|[A-Za-z]:\\Users\\[^\\\s]+)/g],
  ["workspace path", /\/workspace\//g],
  ["OpenAI/Anthropic-style key", /\bsk-[A-Za-z0-9_-]{16,}/g],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/g],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{30,}/g],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/g],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/g],
  ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ["Notion id", /\bnotion[_-]?(?:page|db|database)?[_-]?id\s*[:=]\s*["']?[0-9a-f-]{32,36}/gi],
  ["assigned secret", /\b(?:api[_-]?key|secret|token|password)\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/gi],
];

// Values that look like secrets but are obvious placeholders are allowed.
const PLACEHOLDER = /(?:YOUR_|PLACEHOLDER|EXAMPLE|xxxx|<[^>]+>|\$\{)/i;

function trackedFiles() {
  try {
    const out = execSync("git ls-files -z --cached --others --exclude-standard", { cwd: ROOT, encoding: "utf8" });
    return out.split("\0").filter(Boolean);
  } catch {
    const files = [];
    const walk = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (["node_modules", ".git", "renders"].includes(e.name)) continue;
        const p = path.join(d, e.name);
        if (e.isDirectory()) walk(p); else files.push(path.relative(ROOT, p));
      }
    };
    walk(ROOT);
    return files;
  }
}

const denyFile = process.env.PRIVACY_DENY_FILE;
let deny = [];
if (denyFile) {
  const abs = path.resolve(denyFile);
  if (abs.startsWith(ROOT + path.sep)) {
    console.error(`PRIVACY_DENY_FILE must be outside the repository (got ${abs}).`);
    process.exit(2);
  }
  if (!fs.existsSync(abs)) {
    console.error(`PRIVACY_DENY_FILE not found: ${abs}`);
    process.exit(2);
  }
  deny = fs.readFileSync(abs, "utf8").split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));
} else {
  console.error("warning: PRIVACY_DENY_FILE is not set; only generic secret/email/path patterns were checked, not private names or brand terms.");
}

const BINARY = /\.(png|jpg|jpeg|gif|webp|mp4|mp3|wav|woff2?|ttf|otf|ico)$/i;
let hits = 0, scanned = 0;
for (const rel of trackedFiles()) {
  if (BINARY.test(rel)) continue;
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) continue;
  scanned++;
  const lines = fs.readFileSync(abs, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [label, re] of PATTERNS) {
      for (const m of line.matchAll(re)) {
        if (PLACEHOLDER.test(m[0])) continue;
        // example emails in docs
        if (label === "email address" && /@(example\.(com|org|net)|users\.noreply\.github\.com)$/i.test(m[0])) continue;
        hits++;
        console.log(`${rel}:${i + 1}: ${label}: ${m[0]}`);
      }
    }
    const lower = line.toLowerCase();
    for (const term of deny) {
      if (lower.includes(term.toLowerCase())) {
        hits++;
        console.log(`${rel}:${i + 1}: private deny term: ${term}`);
      }
    }
  });
}
console.log(`privacy scan: ${hits} hit(s) across ${scanned} text file(s)${denyFile ? ` (deny list: ${deny.length} term(s))` : " (no external deny list)"}`);
process.exit(hits ? 1 : 0);
