// captions.js — pure caption layout (no DOM), shared by the browser renderer and the Node unit test.
// Guarantees a visible gap between neighbouring caption words, including the black outline
// (stroke) that extends past each glyph and the 1.07x pop of the highlighted word.

export const CAP = {
  baseSize: 96,
  minSize: 56,
  maxWidth: 880,      // keeps captions inside the 2026 safe zone (x 120..780 is safe; 100..980 allowed for big captions)
  strokeFactor: 0.2,  // stroke-width relative to font size (half sticks out on each side)
  activeScale: 1.07,  // highlighted word pops
  minGapFactor: 0.34, // minimum clear space between neighbouring outlines, relative to font size
  lineHeight: 1.22,
};

/**
 * Lay out one caption chunk.
 * @param {string[]} words  already upper-cased words
 * @param {(w:string, fs:number)=>number} measure  glyph advance width
 * @returns {{fs:number, lines:{items:{i:number,cx:number,left:number,right:number,inkL:number,inkR:number}[], y:number}[]}}
 */
export function layoutCaption(words, measure, opt = {}) {
  const C = { ...CAP, ...opt };
  const baseY = opt.baseY ?? 1470;
  const centerX = opt.centerX ?? 540;
  let fs = C.baseSize;
  let plan;
  for (;;) {
    plan = planLines(words, measure, fs, C);
    const widest = Math.max(...plan.lines.map(ln => lineInkWidth(ln, plan, fs, C)));
    if (widest <= C.maxWidth || fs <= C.minSize) break;
    fs -= 4;
  }
  const lh = fs * C.lineHeight;
  const n = plan.lines.length;
  const lines = plan.lines.map((ln, li) => {
    const inkW = lineInkWidth(ln, plan, fs, C);
    // place so the ink (incl. outline) of the line is centred
    let x = centerX - inkW / 2 + inkPad(plan.widths[ln[0]], fs, C);
    const items = [];
    ln.forEach((i, k) => {
      const w = plan.widths[i];
      items.push({ i, cx: x + w / 2, left: x, right: x + w, inkL: x - inkPad(w, fs, C), inkR: x + w + inkPad(w, fs, C) });
      if (k + 1 < ln.length) {
        const j = ln[k + 1];
        x += w + inkPad(w, fs, C) + gap(fs, C) + inkPad(plan.widths[j], fs, C);
      }
    });
    return { items, y: baseY - (n - 1 - li) * lh + (n - 1) * lh * 0.5 };
  });
  return { fs, lines, gap: gap(fs, C) };
}

function gap(fs, C) { return fs * C.minGapFactor; }
// how far the ink of a word extends past its advance box on each side (outline + active pop)
function inkPad(w, fs, C) { return (fs * C.strokeFactor) / 2 + ((C.activeScale - 1) * w) / 2 + fs * 0.02; }
function lineInkWidth(ln, plan, fs, C) {
  let t = 0;
  ln.forEach((i, k) => {
    const w = plan.widths[i];
    t += w + 2 * inkPad(w, fs, C);
    if (k + 1 < ln.length) t += gap(fs, C);
  });
  return t;
}
function planLines(words, measure, fs, C) {
  const widths = words.map(w => measure(w, fs));
  const lines = [[]];
  words.forEach((_, i) => {
    const cur = lines[lines.length - 1];
    cur.push(i);
    if (cur.length > 1 && lineInkWidth(cur, { widths }, fs, C) > C.maxWidth) {
      cur.pop();
      lines.push([i]);
    }
  });
  return { widths, lines };
}

/** Smallest clear gap between neighbouring word outlines across all lines (Infinity if single words). */
export function minNeighbourGap(layout) {
  let m = Infinity;
  for (const ln of layout.lines) for (let k = 1; k < ln.items.length; k++) m = Math.min(m, ln.items[k].inkL - ln.items[k - 1].inkR);
  return m;
}

export function escapeXml(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
