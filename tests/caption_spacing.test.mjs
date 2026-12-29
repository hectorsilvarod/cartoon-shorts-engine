// Unit test: caption words never squish together.
// Measures real glyph widths with Archivo Black via headless Chrome canvas (same font the renderer uses),
// lays out every caption chunk of an episode timeline with the OLD logic and the NEW logic,
// and checks the clear gap between neighbouring word outlines (incl. stroke + active-word pop).
import puppeteer from "puppeteer-core";
import { findChrome } from "../src/engine/render.mjs";
import fs from "fs";
import { layoutCaption, minNeighbourGap, CAP } from "../src/captions.js";

const tlPath = process.argv[2] || new URL("../examples/demo/timeline.json", import.meta.url).pathname;
const TL = JSON.parse(fs.readFileSync(tlPath, "utf8"));
const chunks = TL.captions.map(c => c.words.map(w => w.t.replace(/"/g, "").trim().toUpperCase()).filter(Boolean));
// plus stress phrases
chunks.push(["RIVERBEND", "THE", "NIGHT", "THE"], ["OUTSIDE", "LITTLE", "MILO", "SEARCHED"], ["ARTHUR", "KNELT", "FOUND", "IT"], ["WWWW", "MMMM", "WWWW"]);

const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setContent("<html><body></body></html>");
const table = await page.evaluate(async (chunks) => {
  await document.fonts.load('96px "Archivo Black"'); await document.fonts.ready;
  const mc = document.createElement("canvas").getContext("2d");
  const out = {};
  for (let fs = 40; fs <= 100; fs += 1) { mc.font = `${fs}px "Archivo Black"`; for (const ch of chunks) for (const w of ch) out[fs + "|" + w] = mc.measureText(w).width; }
  return out;
}, chunks);
await browser.close();
const measure = (w, fs) => table[Math.round(fs) + "|" + w];

// OLD layout, reproduced from the test-episode renderer (gap = 0.3*fs between advance boxes, no stroke/pop allowance)
function oldLayout(words) {
  let fs = 96; const maxW = 940;
  const layout = (fs) => {
    const widths = words.map(w => measure(w, fs)); const gap = fs * 0.3; const lines = [[]]; let wsum = 0;
    words.forEach((w, i) => {
      const add = widths[i] + (lines[lines.length - 1].length ? gap : 0);
      if (wsum + add > maxW && lines[lines.length - 1].length) { lines.push([]); wsum = 0; }
      lines[lines.length - 1].push(i);
      wsum += widths[i] + (lines[lines.length - 1].length > 1 ? gap : 0);
    });
    return { widths, gap, lines };
  };
  let L = layout(fs);
  while (L.lines.some(ln => ln.reduce((a, i) => a + L.widths[i], 0) + L.gap * (ln.length - 1) > maxW) && fs > 56) { fs -= 4; L = layout(fs); }
  // clear gap between outlines = advance gap - stroke (half each side x2) - pop expansion of both words
  let min = Infinity;
  for (const ln of L.lines) for (let k = 1; k < ln.length; k++) {
    const a = L.widths[ln[k - 1]], b = L.widths[ln[k]];
    min = Math.min(min, L.gap - fs * 0.2 - 0.035 * a - 0.035 * b);
  }
  return min;
}

let fails = 0, oldBad = 0, worstNew = Infinity, worstOld = Infinity;
const rows = [];
for (const ch of chunks) {
  const L = layoutCaption(ch, measure);
  const g = minNeighbourGap(L);
  const need = L.fs * 0.25; // required clear space between outlines
  const o = oldLayout(ch);
  if (g < need) fails++;
  if (o < 8) oldBad++;
  worstNew = Math.min(worstNew, g - 0); worstOld = Math.min(worstOld, o);
  if (ch.join(" ").match(/RIVERBEND THE|OUTSIDE LITTLE|ARTHUR KNELT/)) rows.push(`  "${ch.join(" ")}": old clear gap ${o.toFixed(1)}px -> new clear gap ${g.toFixed(1)}px (fs ${L.fs})`);
}
console.log(rows.join("\n"));
console.log(`chunks tested: ${chunks.length}`);
console.log(`OLD renderer: ${oldBad} chunks with < 8px clear gap between word outlines (squished); worst ${worstOld.toFixed(1)}px`);
console.log(`NEW renderer: worst clear gap ${worstNew.toFixed(1)}px; failures (gap < 0.25*fs): ${fails}`);
if (fails) { console.log("FAIL"); process.exit(1); }
console.log("PASS: every neighbouring caption word pair keeps a clear gap");
