// characters.js — Studio Engine v2.0 Illustrated 2D cartoon characters.
// Local coords: origin at feet (0, 0), y grows UP (inverted inside SVG group).
// Features: Kurzgesagt/Klaus tinted soft outlines, multi-stop shading, chin shadows,
// directional rim lighting, grounded contact shadows, fixed seated anatomy,
// 7-shape audio-synced lip-sync, natural blinks, dynamic eye gaze, and spring follow-through.
import { isExtra, extraCharacter } from "./cast_extra.js";
import { breathCycle, walkBob, sway, clamp } from "./physics.js";
import { M, pxPerMeter } from "./scale.js";

export const CAST = {
  arthur: { name: "Arthur", kid: false, skin: "#e9bd97", hair: "#c9ccd1", eyes: "#3e4854", top: "#243a63", pants: "#3a3a42", shoes: "#2a211c", legs: "pants", outfit: "coat", headwear: "drivercap", cap: "#565e6b", beard: true, scarf: "#732c2c", satchel: true, hairStyle: "side" },
  clara:  { name: "Clara",  kid: false, skin: "#f1c7a5", hair: "#a4472a", eyes: "#4a3c2c", top: "#f0bd48", pants: "#a84b36", shoes: "#4a2c22", legs: "skirt", outfit: "apron", apron: "#f6efe0", hairStyle: "bun" },
  grant:  { name: "Grant",  kid: false, skin: "#e6bb98", hair: "#a7adb6", eyes: "#3a4552", top: "#3b3f47", pants: "#2d3036", shoes: "#1c1c1f", legs: "pants", outfit: "overcoat", hairStyle: "short" },
  milo:   { name: "Milo",   kid: true,  skin: "#f0c49e", hair: "#2e2420", eyes: "#3b2c22", top: "#1fa39a", pants: "#3d4a66", shoes: "#e8e2d6", legs: "pants", outfit: "puffer", headwear: "beanie", cap: "#e0a526", scarf: "#d23b3b", hairStyle: "messy" },
};

let _uid = 0;

export function shade(hex, amt) {
  if (!hex || hex[0] !== "#" || hex.length < 7) return "#222228";
  const n = parseInt(hex.slice(1, 7), 16);
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = cl((n >> 16) + amt), g = cl(((n >> 8) & 255) + amt), b = cl((n & 255) + amt);
  return "#" + ((r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
}

function softStroke(hex) {
  return shade(hex, -68);
}

// ---------- 7-shape studio lip-sync ----------
// Shapes: closed | slight | open_a | open_o | wide_e | f_v | shock
function drawMouth(c, expr, mouthShape, mouthOpen, my) {
  const strokeCol = shade(c.skin, -78);
  const mo = clamp(mouthOpen || 0);
  let shape = mouthShape || "closed";
  if (shape === "closed" && mo > 0.14) {
    shape = mo > 0.62 ? "open_a" : (mo > 0.35 ? "open_o" : "slight");
  }
  if (expr === "shocked" && mo < 0.15) shape = "shock";

  if (shape === "open_a") {
    const h = 11 + mo * 13;
    const w = 15 + mo * 5;
    return `<g transform="translate(0 ${my})">
      <path d="M-${w} 4 Q0 8 ${w} 4 Q${w * 0.85} -${h} 0 -${h} Q-${w * 0.85} -${h} -${w} 4 Z" fill="#5e202a" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-${w * 0.72} 3 Q0 6 ${w * 0.72} 3 L${w * 0.62} -1 Q0 1 -${w * 0.62} -1 Z" fill="#fcfaf5"/>
      <ellipse cx="0" cy="${-h * 0.68}" rx="${w * 0.48}" ry="${h * 0.28}" fill="#d66874"/>
    </g>`;
  }
  if (shape === "open_o") {
    const r = 8 + mo * 6;
    return `<g transform="translate(0 ${my - 2})">
      <ellipse cx="0" cy="0" rx="${r * 0.88}" ry="${r * 1.1}" fill="#5e202a" stroke="${strokeCol}" stroke-width="2.2"/>
      <ellipse cx="0" cy="${-r * 0.55}" rx="${r * 0.45}" ry="${r * 0.3}" fill="#d66874"/>
    </g>`;
  }
  if (shape === "wide_e") {
    const w = 17 + mo * 5;
    const h = 7 + mo * 5;
    return `<g transform="translate(0 ${my})">
      <path d="M-${w} 2 Q0 5 ${w} 2 Q${w * 0.8} -${h} 0 -${h} Q-${w * 0.8} -${h} -${w} 2 Z" fill="#5e202a" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="${-w * 0.65}" y="-2" width="${w * 1.3}" height="4.2" rx="2" fill="#fcfaf5"/>
    </g>`;
  }
  if (shape === "f_v") {
    return `<g transform="translate(0 ${my})">
      <path d="M-13 2 Q0 4 13 2 Q8 -5 0 -5 Q-8 -5 -13 2 Z" fill="#fcfaf5" stroke="${strokeCol}" stroke-width="2"/>
      <path d="M-11 -3 Q0 -6 11 -3" stroke="${strokeCol}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  if (shape === "slight") {
    const h = 5 + mo * 5;
    return `<g transform="translate(0 ${my})">
      <path d="M-13 1 Q0 3 13 1 Q9 -${h} 0 -${h} Q-9 -${h} -13 1 Z" fill="#632530" stroke="${strokeCol}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-8 1 Q0 2 8 1" stroke="#fcfaf5" stroke-width="2.5" stroke-linecap="round"/>
    </g>`;
  }
  if (shape === "shock") {
    return `<g transform="translate(0 ${my - 2})">
      <ellipse cx="0" cy="0" rx="10" ry="13.5" fill="#591f29" stroke="${strokeCol}" stroke-width="2.4"/>
      <ellipse cx="0" cy="-7" rx="5.5" ry="3.8" fill="#d66874"/>
    </g>`;
  }

  // Closed expressive mouths
  if (expr === "warm" || expr === "proud") {
    return `<g transform="translate(0 ${my})">
      <path d="M-18 4 Q0 -13 18 4" stroke="${strokeCol}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M-19 2 Q-21 5 -17 7 M19 2 Q21 5 17 7" stroke="${shade(c.skin, -42)}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.65"/>
    </g>`;
  }
  if (expr === "sad") {
    return `<path d="M-14 ${my - 6} Q0 ${my + 6} 14 ${my - 6}" stroke="${strokeCol}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  }
  if (expr === "worried") {
    return `<path d="M-13 ${my - 4} Q-4 ${my + 4} 0 ${my + 2} Q6 ${my + 4} 13 ${my - 5}" stroke="${strokeCol}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  }
  if (expr === "stern" || expr === "angry") {
    return `<path d="M-14 ${my - 2} Q0 ${my + 2} 14 ${my - 3}" stroke="${strokeCol}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
  }
  return `<path d="M-12 ${my} Q0 ${my - 4} 12 ${my}" stroke="${strokeCol}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
}

// ---------- Alive Eyes + Gaze + Eyelid Acting ----------
function drawEyes(c, expr, blinkAmt, gaze, ex, ey, kid) {
  const gx = gaze === "left" ? -4.5 : gaze === "right" ? 4.5 : gaze === "prop" ? 2.5 : 0;
  const gy = gaze === "up" ? 3.5 : gaze === "down" || gaze === "prop" ? -3.8 : 0;
  const irisCol = c.eyes || "#3d2f24";
  const lidStroke = shade(c.skin, -76);
  const b = clamp(typeof blinkAmt === "boolean" ? (blinkAmt ? 1 : 0) : (blinkAmt || 0));
  let out = "";

  for (const side of [-1, 1]) {
    const x = side * ex;
    if (b > 0.72) {
      // Closed blink arc (warm smiling curve or relaxed lash line)
      const curve = (expr === "warm" || expr === "proud") ? ey + 6 : ey - 5;
      out += `<path d="M${x - 13} ${ey} Q${x} ${curve} ${x + 13} ${ey}" stroke="${lidStroke}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
      continue;
    }
    const rx = (expr === "shocked" ? 15.2 : kid ? 13.8 : 13.0);
    const ry = rx * (expr === "shocked" ? 1.18 : 1.12) * (1 - b * 0.78);
    const pr = rx * (expr === "shocked" ? 0.44 : 0.56);
    const px = x + gx + (gaze === "camera" ? 0 : 1.2);
    const py = ey + gy - (expr === "sad" ? 2.2 : 0.5);

    // Sclera with subtle top shadow
    out += `<ellipse cx="${x}" cy="${ey}" rx="${rx}" ry="${ry}" fill="#fbfaf7" stroke="${lidStroke}" stroke-width="2.1"/>`;
    // Colored iris + pupil + dual specular catchlights
    out += `<circle cx="${px}" cy="${py}" r="${pr}" fill="${irisCol}"/>`;
    out += `<circle cx="${px}" cy="${py}" r="${pr * 0.58}" fill="#171419"/>`;
    out += `<circle cx="${px + pr * 0.32}" cy="${py + pr * 0.34}" r="${pr * 0.28}" fill="#ffffff" opacity="0.95"/>`;
    out += `<circle cx="${px - pr * 0.30}" cy="${py - pr * 0.28}" r="${pr * 0.13}" fill="#ffffff" opacity="0.72"/>`;

    // Emotion-shaped eyelids
    if (expr === "sad" || expr === "worried") {
      const yIn = ey + ry * 0.82, yOut = ey + ry * 0.12;
      const yL = side < 0 ? yOut : yIn, yR = side < 0 ? yIn : yOut;
      out += `<path d="M${x - rx - 2} ${yL} Q${x} ${(yL + yR) / 2 + 4} ${x + rx + 2} ${yR} L${x + rx + 2} ${ey + ry + 5} L${x - rx - 2} ${ey + ry + 5} Z" fill="${c.skin}"/>`;
      out += `<path d="M${x - rx - 1} ${yL} Q${x} ${(yL + yR) / 2 + 4} ${x + rx + 1} ${yR}" stroke="${lidStroke}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    } else if (expr === "stern" || expr === "angry") {
      const yIn = ey + ry * 0.08, yOut = ey + ry * 0.65;
      const yL = side < 0 ? yOut : yIn, yR = side < 0 ? yIn : yOut;
      out += `<path d="M${x - rx - 2} ${yL} L${x + rx + 2} ${yR} L${x + rx + 2} ${ey + ry + 5} L${x - rx - 2} ${ey + ry + 5} Z" fill="${c.skin}"/>`;
      out += `<path d="M${x - rx - 1} ${yL} L${x + rx + 1} ${yR}" stroke="${lidStroke}" stroke-width="3" stroke-linecap="round"/>`;
    } else if (expr === "warm" || expr === "proud") {
      // Gentle smiling lower-eyelid push
      out += `<path d="M${x - rx} ${ey - ry * 0.68} Q${x} ${ey - ry * 0.34} ${x + rx} ${ey - ry * 0.68} L${x + rx} ${ey - ry - 4} L${x - rx} ${ey - ry - 4} Z" fill="${c.skin}"/>`;
    }
    // Crisp upper lash line
    if (expr !== "sad" && expr !== "worried" && expr !== "stern" && expr !== "angry") {
      out += `<path d="M${x - rx * 0.92} ${ey + ry * 0.25} Q${x} ${ey + ry * 1.08} ${x + rx * 0.92} ${ey + ry * 0.25}" stroke="${lidStroke}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
    }
  }
  return out;
}

// ---------- Expressive Tapered Eyebrows ----------
function drawBrows(c, expr, ex, ey, kid, talkLift = 0) {
  let inner = 0, outer = 0;
  if (expr === "sad") { inner = 11; outer = -4; }
  else if (expr === "worried") { inner = 9; outer = -3; }
  else if (expr === "stern" || expr === "angry") { inner = -10; outer = 5; }
  else if (expr === "shocked") { inner = 11; outer = 9; }
  else if (expr === "warm" || expr === "proud") { inner = 4; outer = 2; }
  const lift = talkLift * 3.5;
  const isGrey = ["#e3e3e6", "#c9ccd1", "#b9bcc2", "#dedee2", "#b8bcc4"].includes(c.hair);
  const col = isGrey ? "#787d87" : shade(c.hair, -18);
  let out = "";
  for (const dir of [-1, 1]) {
    const x = dir * ex;
    const yL = ey + 24 + lift + (dir < 0 ? outer : inner);
    const yR = ey + 24 + lift + (dir < 0 ? inner : outer);
    out += `<path d="M${x - 16} ${yL} Q${x} ${(yL + yR) / 2 + 5} ${x + 16} ${yR}" stroke="${col}" stroke-width="${kid ? 5.2 : 6.4}" fill="none" stroke-linecap="round"/>`;
  }
  return out;
}

// ---------- Grounded Contact Shadow ----------
function contactShadow(cx, cy, rx, ry, opacity = 0.34) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0d111c" opacity="${opacity}"/>`;
}

// ---------- Props ----------
function drawProp(prop, x, y, c, gt_ = 0) {
  if (!prop) return "";
  if (prop === "broom") {
    return `<g transform="translate(${x} ${y}) rotate(-10)">
      <rect x="-5" y="-120" width="10" height="310" rx="5" fill="#9c6c40" stroke="#5e3e22" stroke-width="2.2"/>
      <path d="M-28 190 L28 190 L38 258 L-38 258 Z" fill="#d9b25f" stroke="#856527" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-22 195 L-26 254 M-8 195 L-10 254 M8 195 L10 254 M22 195 L26 254" stroke="#9e7830" stroke-width="2" opacity="0.7"/>
      <rect x="-29" y="184" width="58" height="14" rx="4" fill="#c94b3b" stroke="#7a2a20" stroke-width="2"/>
    </g>`;
  }
  if (prop === "sandwich") {
    return `<g transform="translate(${x} ${y})">
      <rect x="-28" y="-16" width="56" height="34" rx="6" fill="#fcfaf2" stroke="#b5aa94" stroke-width="2"/>
      <path d="M-20 -6 L0 16 L20 -6 Z" fill="#e6b76e" stroke="#8c6430" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M-16 -2 L0 11 L16 -2" stroke="#5ca350" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  if (prop === "napkin" || prop === "letter" || prop === "note") {
    return `<g transform="translate(${x} ${y}) rotate(8)">
      <rect x="-24" y="-18" width="48" height="36" rx="4" fill="#fff8e8" stroke="#a69578" stroke-width="2.2"/>
      <path d="M-22 16 L0 0 L22 16" stroke="#c9b89b" stroke-width="2" fill="none"/>
    </g>`;
  }
  if (prop === "loaf") {
    return `<g transform="translate(${x} ${y})">
      <ellipse cx="0" cy="0" rx="34" ry="20" fill="#d99141" stroke="#7d4d1c" stroke-width="2.4"/>
      <path d="M-14 14 Q-6 2 -12 -10 M2 16 Q10 2 4 -10 M16 12 Q22 2 18 -8" stroke="#f2cc88" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  if (prop === "phone") {
    return `<g transform="translate(${x} ${y}) rotate(-6)">
      <rect x="-20" y="-36" width="40" height="72" rx="8" fill="#1b1f2a" stroke="#0b0d13" stroke-width="2.4"/>
      <rect x="-16" y="-31" width="32" height="62" rx="5" fill="#bfe6ff"/>
      <path d="M-10 22 Q-4 4 2 -2 Q8 -8 10 -22" stroke="#3d7fd6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M10 -30 L16 -22 L10 -14 L4 -22 Z" fill="#e23b3b" stroke="#7a1a1a" stroke-width="1.4"/>
    </g>`;
  }
  if (prop === "key") {
    return `<g transform="translate(${x} ${y}) rotate(18)">
      <circle cx="0" cy="-22" r="12" fill="none" stroke="#d9b25f" stroke-width="5"/>
      <rect x="-3.5" y="-12" width="7" height="46" rx="2" fill="#e0bc66" stroke="#8a6a24" stroke-width="1.6"/>
      <rect x="3" y="22" width="9" height="6" fill="#e0bc66" stroke="#8a6a24" stroke-width="1.4"/>
      <rect x="3" y="30" width="7" height="5" fill="#e0bc66" stroke="#8a6a24" stroke-width="1.4"/>
      <rect x="-20" y="-2" width="40" height="16" rx="3" fill="#f4ead2" stroke="#b5483a" stroke-width="1.8"/>
    </g>`;
  }
  if (prop === "keys") {
    const j = Math.sin(gt_ * 9) * 6;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + j.toFixed(1) + ')">' +
      '<circle cx="0" cy="-16" r="11" fill="none" stroke="#c9ccd4" stroke-width="4"/>' +
      '<rect x="-3" y="-6" width="6" height="34" rx="2" fill="#d9b25f" stroke="#7a5a1c" stroke-width="1.4"/>' +
      '<rect x="3" y="16" width="8" height="5" fill="#d9b25f"/>' +
      '<g transform="rotate(22)"><rect x="2" y="-4" width="6" height="32" rx="2" fill="#c0c4cc" stroke="#5a5e68" stroke-width="1.3"/><rect x="8" y="16" width="7" height="5" fill="#c0c4cc"/></g>' +
      '<rect x="-16" y="-2" width="14" height="12" rx="3" fill="#d7263d" stroke="#7a1422" stroke-width="1.4"/>' +
    '</g>';
  }
  if (prop === "toothbrush" || prop === "glitter_toothbrush") {
    const gl = prop === "glitter_toothbrush";
    let o = '<g transform="translate(' + x + ' ' + y + ') rotate(-28)">' +
      '<rect x="-5" y="-8" width="10" height="62" rx="5" fill="' + (gl ? "#f27fb8" : "#5cc8e8") + '" stroke="#5a2a48" stroke-width="1.8"/>' +
      '<rect x="-7" y="-40" width="14" height="34" rx="5" fill="#fbfbff" stroke="#8a8aa0" stroke-width="1.6"/>' +
      '<path d="M-6 -36 L6 -36 M-6 -30 L6 -30 M-6 -24 L6 -24 M-6 -18 L6 -18" stroke="#c9c9dc" stroke-width="1.6"/>';
    if (gl) o += '<circle cx="-12" cy="-44" r="3" fill="#ffe36b"/><circle cx="13" cy="-30" r="2.6" fill="#ff8fd0"/><circle cx="9" cy="-48" r="2.2" fill="#fff"/><circle cx="-14" cy="-22" r="2.4" fill="#b48cff"/>';
    return o + '</g>';
  }
  if (prop === "glitter_glue") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-30)">' +
      '<rect x="-11" y="-6" width="22" height="52" rx="6" fill="#f58ac4" stroke="#8a2f62" stroke-width="2"/>' +
      '<path d="M-6 -6 L-4 -26 L4 -26 L6 -6 Z" fill="#f7b7dc" stroke="#8a2f62" stroke-width="1.8"/>' +
      '<rect x="-12" y="12" width="24" height="16" fill="#fff4fb" opacity="0.9"/>' +
      '<circle cx="-4" cy="20" r="2.2" fill="#ffd84a"/><circle cx="4" cy="18" r="1.8" fill="#b48cff"/><circle cx="1" cy="24" r="1.6" fill="#7fe0ff"/>' +
      '<circle cx="0" cy="-32" r="4" fill="#ffd1ec" stroke="#8a2f62" stroke-width="1.2"/>' +
    '</g>';
  }
  if (prop === "iron") {
    // Clothes iron pressed to the shirt: pointed soleplate, body, handle, steam holes
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-70) scale(1.25)">' +
      '<path d="M-46 16 L30 16 Q50 16 54 4 Q50 -6 30 -8 L-46 -8 Z" fill="#d5dae3" stroke="#3d4350" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-46 -8 L30 -8 Q46 -8 50 0 L-46 0 Z" fill="#3f78d6" stroke="#23467f" stroke-width="2"/>' +
      '<path d="M-34 -8 Q-32 -34 -6 -34 L22 -34 Q34 -34 32 -22 L28 -8" fill="#3f78d6" stroke="#23467f" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-26 -12 Q-24 -27 -6 -27 L18 -27" fill="none" stroke="#d5dae3" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="-30" cy="8" r="2.2" fill="#6b7280"/><circle cx="-16" cy="8" r="2.2" fill="#6b7280"/><circle cx="-2" cy="8" r="2.2" fill="#6b7280"/><circle cx="12" cy="8" r="2.2" fill="#6b7280"/>' +
      '<circle cx="24" cy="-4" r="3" fill="#e23b3b"/>' +
    '</g>';
  }
  if (prop === "sock") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(12)">' +
      '<path d="M-12 -34 L12 -34 L12 6 Q12 18 24 18 L34 18 Q40 18 40 26 Q40 34 30 34 L-2 34 Q-12 34 -12 22 Z" fill="#f4f1ea" stroke="#6a6258" stroke-width="2"/>' +
      '<path d="M-12 -26 L12 -26 M-12 -18 L12 -18 M-12 -10 L12 -10" stroke="#3d6fd6" stroke-width="4"/>' +
    '</g>';
  }
  if (prop === "coats") {
    // Two coats on hangers: navy coat (mom) and mustard jacket (dad)
    const coat = (cx, col, dark, sw) => '<g transform="translate(' + cx + ' 0) rotate(' + sw + ')">' +
      '<path d="M0 -58 L0 -50" stroke="#8a8f99" stroke-width="2.5"/>' +
      '<path d="M-22 -50 Q0 -62 22 -50" fill="none" stroke="#8a8f99" stroke-width="3"/>' +
      '<path d="M-16 -50 L-34 -40 L-44 -6 L-32 -2 L-28 -14 L-27 58 L27 58 L28 -14 L32 -2 L44 -6 L34 -40 L16 -50 L0 -36 Z" fill="' + col + '" stroke="' + dark + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M-12 -48 L0 -30 L12 -48" fill="none" stroke="' + dark + '" stroke-width="2.2"/>' +
      '<line x1="0" y1="-28" x2="0" y2="56" stroke="' + dark + '" stroke-width="1.8" opacity="0.7"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(0.72 -0.72)">' + coat(-34, "#24345c", "#121a33", -6) + coat(36, "#e0b030", "#7a5a10", 6) + '</g>';
  }
  if (prop === "parcels") {
    // Stack of 3 cardboard delivery boxes with tape & shipping label
    let p = `<g transform="translate(${x} ${y})">`;
    const boxes = [
      { bx: -38, by: -10, bw: 76, bh: 44, col: "#c9945b" },
      { bx: -34, by: 34,  bw: 68, bh: 40, col: "#d5a269" },
      { bx: -30, by: 74,  bw: 60, bh: 36, col: "#bf884f" },
    ];
    for (const b of boxes) {
      p += `<rect x="${b.bx}" y="${b.by}" width="${b.bw}" height="${b.bh}" rx="4" fill="${b.col}" stroke="#5e3d1e" stroke-width="2.4"/>`;
      p += `<rect x="${b.bx + b.bw * 0.42}" y="${b.by}" width="${b.bw * 0.16}" height="${b.bh}" fill="#e6c896" opacity="0.85"/>`;
      p += `<rect x="${b.bx + 8}" y="${b.by + b.bh - 16}" width="22" height="10" rx="1.5" fill="#f7f4ec" stroke="#8a7a64" stroke-width="1"/>`;
    }
    return p + `</g>`;
  }
  if (prop === "parcel") {
    // Single unopened cardboard delivery box with shipping label
    return `<g transform="translate(${x} ${y})">
      <rect x="-34" y="-8" width="68" height="48" rx="4" fill="#d09a60" stroke="#5e3d1e" stroke-width="2.5"/>
      <rect x="-6" y="-8" width="12" height="48" fill="#e8cb98" opacity="0.9"/>
      <rect x="-26" y="18" width="24" height="14" rx="2" fill="#f9f6ef" stroke="#8a7a64" stroke-width="1.2"/>
      <line x1="-22" y1="26" x2="-6" y2="26" stroke="#45403a" stroke-width="1.8"/>
      <line x1="-22" y1="22" x2="-10" y2="22" stroke="#45403a" stroke-width="1.4"/>
    </g>`;
  }
  if (prop === "phone_film") {
    // Smartphone held up recording with red REC dot
    return `<g transform="translate(${x} ${y + 8}) rotate(-10)">
      <rect x="-13" y="-22" width="26" height="44" rx="5" fill="#182032" stroke="#0c101a" stroke-width="2.4"/>
      <rect x="-10" y="-17" width="20" height="33" rx="2" fill="#2c4468"/>
      <circle cx="5" cy="11" r="3" fill="#ff3b30"/>
      <rect x="-7" y="-12" width="14" height="16" rx="1.5" fill="#6390c4" opacity="0.65"/>
    </g>`;
  }
  if (prop === "milk") {
    return `<g transform="translate(${x} ${y + 6})">
      <path d="M-16 -26 L-16 14 L0 26 L16 14 L16 -26 Z" fill="#2b7cd3" stroke="#143a66" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="-16,14 0,26 16,14" fill="#5da4ef" stroke="#143a66" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-12" y="-16" width="24" height="22" rx="3" fill="#f7fbff"/>
      <rect x="-9" y="-8" width="18" height="7" rx="1.5" fill="#2b7cd3"/>
    </g>`;
  }
  if (prop === "clipboard") {
    return `<g transform="translate(${x} ${y + 4}) rotate(-8)">
      <rect x="-20" y="-26" width="40" height="54" rx="5" fill="#8e98a8" stroke="#2c3340" stroke-width="2.5"/>
      <rect x="-15" y="-18" width="30" height="40" rx="2" fill="#fbfaf6"/>
      <rect x="-9" y="-30" width="18" height="10" rx="3" fill="#4e5868" stroke="#222732" stroke-width="2"/>
      <line x1="-10" y1="-8" x2="10" y2="-8" stroke="#6d788a" stroke-width="2"/>
      <line x1="-10" y1="0" x2="8" y2="0" stroke="#6d788a" stroke-width="2"/>
      <line x1="-10" y1="8" x2="10" y2="8" stroke="#6d788a" stroke-width="2"/>
    </g>`;
  }
  if (prop === "keyboard") {
    return `<g transform="translate(${x} ${y + 6}) rotate(-12)">
      <rect x="-32" y="-13" width="64" height="26" rx="6" fill="#f4f6fa" stroke="#232836" stroke-width="2.6"/>
      <rect x="-25" y="-7" width="8" height="5" rx="1" fill="#3a4254"/>
      <rect x="-14" y="-7" width="8" height="5" rx="1" fill="#3a4254"/>
      <rect x="-3" y="-7" width="8" height="5" rx="1" fill="#3a4254"/>
      <rect x="8" y="-7" width="8" height="5" rx="1" fill="#3a4254"/>
      <rect x="19" y="-7" width="7" height="5" rx="1" fill="#9be53c"/>
      <rect x="-18" y="2" width="36" height="5" rx="1.5" fill="#3a4254"/>
    </g>`;
  }
  if (prop === "milk_receipt") {
    return `<g transform="translate(${x} ${y + 6})">
      <path d="M-14 20 C-55 32 -78 12 -118 28 C-148 40 -175 18 -210 34" fill="none" stroke="#fcfbf7" stroke-width="18" stroke-linecap="round"/>
      <path d="M-14 20 C-55 32 -78 12 -118 28 C-148 40 -175 18 -210 34" fill="none" stroke="#9aa4b4" stroke-width="2.2" stroke-dasharray="6 8"/>
      <path d="M-16 -26 L-16 14 L0 26 L16 14 L16 -26 Z" fill="#2b7cd3" stroke="#143a66" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="-16,14 0,26 16,14" fill="#5da4ef" stroke="#143a66" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-12" y="-16" width="24" height="22" rx="3" fill="#f7fbff"/>
      <rect x="-9" y="-8" width="18" height="7" rx="1.5" fill="#2b7cd3"/>
    </g>`;
  }
  if (prop === "cactus") {
    // Small terracotta potted cactus (y grows UP)
    return `<g transform="translate(${x} ${y + 4})">
      <polygon points="-18,-26 18,-26 23,2 -23,2" fill="#c96843" stroke="#6e321d" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-26" y="0" width="52" height="9" rx="3" fill="#d97750" stroke="#6e321d" stroke-width="2.4"/>
      <rect x="-11" y="9" width="22" height="36" rx="11" fill="#4f9b58" stroke="#24522a" stroke-width="2.4"/>
      <path d="M-11 22 C-24 22 -24 34 -18 34" fill="none" stroke="#4f9b58" stroke-width="8" stroke-linecap="round"/>
      <path d="M-11 22 C-24 22 -24 34 -18 34" fill="none" stroke="#24522a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M11 18 C23 18 23 30 17 30" fill="none" stroke="#4f9b58" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M11 18 C23 18 23 30 17 30" fill="none" stroke="#24522a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="0" cy="46" r="5" fill="#ffd84d" stroke="#8a6510" stroke-width="1.6"/>
    </g>`;
  }
  if (prop === "blue_folder") {
    return `<g transform="translate(${x} ${y + 4}) rotate(-8)">
      <path d="M-30,-20 L30,-20 L30,22 L-4,22 L-10,28 L-30,28 Z" fill="#2c7bd4" stroke="#153c6b" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="-22" y="-12" width="44" height="24" rx="2" fill="#f7fbff" opacity="0.9"/>
      <line x1="-15" y1="-2" x2="15" y2="-2" stroke="#2c7bd4" stroke-width="2.4"/>
      <line x1="-15" y1="6" x2="9" y2="6" stroke="#6aa6eb" stroke-width="2.2"/>
    </g>`;
  }
  if (prop === "coffee_mug" || prop === "coffee_spill") {
    const spill = prop === "coffee_spill";
    return `<g transform="translate(${x} ${y + 2}) rotate(${spill ? -42 : 0})">
      <path d="M16,-12 C28,-12 28,10 16,10" fill="none" stroke="#e9e4da" stroke-width="5" stroke-linecap="round"/>
      <path d="M16,-12 C28,-12 28,10 16,10" fill="none" stroke="#3c3730" stroke-width="2" stroke-linecap="round"/>
      <rect x="-18" y="-20" width="36" height="40" rx="5" fill="#f7f4ec" stroke="#3c3730" stroke-width="2.4"/>
      <rect x="-18" y="13" width="36" height="6" rx="2" fill="#d4a74a"/>
      ${spill ? `<path d="M-12,20 Q-34,42 -58,28 Q-72,18 -64,6 Q-46,16 -20,16 Z" fill="#5c341d" stroke="#2d170b" stroke-width="2"/>` : `<ellipse cx="0" cy="20" rx="15" ry="4" fill="#5c341d"/>`}
    </g>`;
  }
  if (prop === "iced_coffee") {
    return `<g transform="translate(${x} ${y + 4})">
      <line x1="2" y1="22" x2="10" y2="44" stroke="#2d9e58" stroke-width="4" stroke-linecap="round"/>
      <polygon points="-13,-22 13,-22 17,16 -17,16" fill="#c98648" stroke="#5c3518" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-10" y="-4" width="9" height="9" rx="2" fill="#f4e6d2" opacity="0.7"/>
      <rect x="2" y="2" width="9" height="9" rx="2" fill="#f4e6d2" opacity="0.7"/>
      <path d="M-18,16 Q0,30 18,16 Z" fill="#eef6fc" fill-opacity="0.75" stroke="#5c6f82" stroke-width="2"/>
    </g>`;
  }
  if (prop === "lanyard") {
    return `<g transform="translate(${x} ${y + 4}) rotate(10)">
      <path d="M-8,12 Q0,36 8,12" fill="none" stroke="#2866b8" stroke-width="4" stroke-linecap="round"/>
      <rect x="-16" y="-22" width="32" height="34" rx="4" fill="#ffffff" stroke="#263245" stroke-width="2.2"/>
      <rect x="-16" y="4" width="32" height="8" rx="2" fill="#2866b8"/>
      <circle cx="-5" cy="-7" r="5" fill="#9fb0c7"/>
      <line x1="3" y1="-9" x2="12" y2="-9" stroke="#3c4a60" stroke-width="2"/>
      <line x1="3" y1="-4" x2="10" y2="-4" stroke="#8595ad" stroke-width="2"/>
    </g>`;
  }
  if (prop === "contract") {
    return `<g transform="translate(${x} ${y + 6}) rotate(-4)">
      <rect x="-24" y="-28" width="48" height="58" rx="3" fill="#fffdf7" stroke="#2c3545" stroke-width="2.4"/>
      <rect x="-18" y="14" width="36" height="8" rx="1.5" fill="#ffd84d"/>
      <line x1="-16" y1="4" x2="16" y2="4" stroke="#2c3545" stroke-width="2.4"/>
      <line x1="-16" y1="-4" x2="14" y2="-4" stroke="#6d7a8f" stroke-width="2"/>
      <line x1="-16" y1="-12" x2="10" y2="-12" stroke="#6d7a8f" stroke-width="2"/>
      <path d="M-12,-22 Q0,-18 12,-22" fill="none" stroke="#2463b8" stroke-width="2"/>
    </g>`;
  }
  if (prop === "blueprints") {
    // Nora: rolled white blueprints tucked under the arm
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-62)">' +
      '<rect x="-11" y="-78" width="22" height="150" rx="10" fill="#f6f7fb" stroke="#7d8798" stroke-width="2.4"/>' +
      '<ellipse cx="0" cy="-78" rx="11" ry="4.5" fill="#dfe4ee" stroke="#7d8798" stroke-width="2"/>' +
      '<rect x="-12" y="-6" width="24" height="12" rx="2" fill="#3f6fb5" stroke="#24457a" stroke-width="1.6"/>' +
      '<line x1="-5" y1="-60" x2="-5" y2="60" stroke="#c9d0dc" stroke-width="1.6"/>' +
    '</g>';
  }
  if (prop === "pocket_watch") {
    // Eli: brass pocket watch on a short chain
    return '<g transform="translate(' + x + ' ' + (y - 4) + ')">' +
      '<path d="M0,-30 Q-4,-46 -14,-52" stroke="#c9a24a" stroke-width="2.4" fill="none"/>' +
      '<rect x="-4" y="-34" width="8" height="8" rx="2" fill="#d8b25a" stroke="#7a5a1c" stroke-width="1.6"/>' +
      '<circle cx="0" cy="-8" r="22" fill="#d9b25a" stroke="#7a5a1c" stroke-width="2.6"/>' +
      '<circle cx="0" cy="-8" r="16.5" fill="#fbf6e6" stroke="#9a7630" stroke-width="1.6"/>' +
      '<line x1="0" y1="-8" x2="0" y2="-20" stroke="#2c2620" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line x1="0" y1="-8" x2="8" y2="-4" stroke="#2c2620" stroke-width="2.2" stroke-linecap="round"/>' +
    '</g>';
  }
  if (prop === "dumbbell") {
    const curl = Math.sin(gt_ * 5.2) * 8;
    return `<g transform="translate(${x} ${(y + curl).toFixed(1)}) rotate(-12)">
      <rect x="-24" y="-5" width="48" height="10" rx="4" fill="#6b7485" stroke="#1e222b" stroke-width="2"/>
      <rect x="-34" y="-17" width="14" height="34" rx="4" fill="#2b303c" stroke="#101218" stroke-width="2.2"/>
      <rect x="20" y="-17" width="14" height="34" rx="4" fill="#2b303c" stroke="#101218" stroke-width="2.2"/>
      <rect x="-30" y="-13" width="4" height="26" rx="1.5" fill="#4f586b" opacity="0.6"/>
      <rect x="24" y="-13" width="4" height="26" rx="1.5" fill="#4f586b" opacity="0.6"/>
    </g>`;
  }
  if (prop === "guitar_one_string") {
    const strum = Math.sin(gt_ * 4.5) * 4;
    return `<g transform="translate(${x} ${y}) rotate(${(22 + strum).toFixed(1)})">
      <rect x="-6" y="28" width="12" height="86" rx="3" fill="#6e4526" stroke="#362010" stroke-width="2"/>
      <rect x="-10" y="112" width="20" height="16" rx="3" fill="#52321a" stroke="#2c190c" stroke-width="1.8"/>
      <ellipse cx="0" cy="16" rx="28" ry="24" fill="#d48c46" stroke="#633a16" stroke-width="2.4"/>
      <ellipse cx="0" cy="-18" rx="36" ry="28" fill="#d48c46" stroke="#633a16" stroke-width="2.4"/>
      <circle cx="0" cy="8" r="11" fill="#3a2110" stroke="#805025" stroke-width="2"/>
      <rect x="-14" y="-22" width="28" height="6" rx="2" fill="#4a2b14"/>
      <path d="M0 112 Q6 58 -3 8 Q5 -6 0 -18" stroke="#f0e8d0" stroke-width="1.8" fill="none"/>
    </g>`;
  }
  if (prop === "flashcards") {
    const flip = Math.sin(gt_ * 4.8) * 5;
    return `<g transform="translate(${x} ${y}) rotate(${(-8 + flip).toFixed(1)})">
      <rect x="-26" y="-22" width="46" height="32" rx="4" fill="#d9e5f5" stroke="#5d728f" stroke-width="1.8" transform="rotate(-12)"/>
      <rect x="-22" y="-20" width="46" height="32" rx="4" fill="#f5ecd6" stroke="#8a7a5c" stroke-width="1.8" transform="rotate(-4)"/>
      <rect x="-18" y="-18" width="46" height="32" rx="4" fill="#fffdf6" stroke="#475569" stroke-width="2.2" transform="rotate(6)"/>
      <text x="5" y="4" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="11" fill="#1e293b" transform="scale(1,-1) rotate(-6)">HOLA</text>
    </g>`;
  }
  if (prop === "piggybank") {
    const shk = Math.sin(gt_ * 14) * 7;
    return `<g transform="translate(${x} ${y}) rotate(${(165 + shk).toFixed(1)})">
      <ellipse cx="0" cy="0" rx="30" ry="22" fill="#f29db2" stroke="#994b61" stroke-width="2.4"/>
      <ellipse cx="28" cy="2" rx="8" ry="10" fill="#e8829c" stroke="#994b61" stroke-width="2"/>
      <circle cx="29" cy="0" r="1.8" fill="#80354b"/><circle cx="29" cy="5" r="1.8" fill="#80354b"/>
      <circle cx="15" cy="-6" r="2.6" fill="#2a1e24"/>
      <rect x="-8" y="-20" width="16" height="4" rx="2" fill="#6b2c3f"/>
      <rect x="-18" y="16" width="8" height="10" rx="3" fill="#e8829c" stroke="#994b61" stroke-width="1.8"/>
      <rect x="8" y="16" width="8" height="10" rx="3" fill="#e8829c" stroke="#994b61" stroke-width="1.8"/>
    </g>`;
  }
  if (prop === "notebook") {
    return `<g transform="translate(${x} ${y}) rotate(-8)">
      <rect x="-22" y="-28" width="44" height="56" rx="5" fill="#f7e3ad" stroke="#8a6523" stroke-width="2.4"/>
      <rect x="-22" y="-28" width="9" height="56" rx="3" fill="#d49e38" stroke="#8a6523" stroke-width="2"/>
      <rect x="-8" y="-12" width="22" height="14" rx="2" fill="#fffaf0" stroke="#bfa269" stroke-width="1.4"/>
      <line x1="-5" y1="-5" x2="11" y2="-5" stroke="#8a6523" stroke-width="1.8"/>
    </g>`;
  }
  if (prop === "cereal_bowl") {
    return `<g transform="translate(${x} ${y})">
      <path d="M-28 4 Q-26 -20 0 -20 Q26 -20 28 4 Z" fill="#e8edf5" stroke="#5b667a" stroke-width="2.4"/>
      <ellipse cx="0" cy="4" rx="28" ry="8" fill="#fff8e8" stroke="#8c96a8" stroke-width="1.8"/>
      <circle cx="-10" cy="4" r="3.5" fill="#e0a44a"/><circle cx="0" cy="5" r="3.5" fill="#d99438"/><circle cx="10" cy="3" r="3.5" fill="#e5b35c"/>
      <line x1="12" y1="6" x2="26" y2="24" stroke="#b0b8c5" stroke-width="3.2" stroke-linecap="round"/>
    </g>`;
  }
  if (prop === "sneakers") {
    return `<g transform="translate(${x} ${y})">
      <path d="M-24 -8 L16 -8 Q26 -8 28 2 L24 10 L-24 10 Z" fill="#f5f2ea" stroke="#2d3442" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="-24" y="-10" width="52" height="6" rx="2" fill="#d9a52b" stroke="#2d3442" stroke-width="1.6"/>
      <path d="M-6 10 Q0 22 8 18" stroke="#f5f2ea" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  if (prop === "cash_fan" || prop === "cash_fan_six") {
    const bills = prop === "cash_fan_six" ? 6 : 5;
    let g = '<g transform="translate(' + x + ' ' + y + ')">';
    for (let i = 0; i < bills; i++) {
      const ang = -28 + i * (56 / Math.max(1, bills - 1));
      g += '<g transform="rotate(' + ang.toFixed(1) + ')">' +
        '<rect x="-24" y="-44" width="48" height="26" rx="3" fill="#4f9a5b" stroke="#224a29" stroke-width="2"/>' +
        '<rect x="-18" y="-39" width="36" height="16" rx="2" fill="#82c98d" opacity="0.65"/>' +
        '<circle cx="0" cy="-31" r="6" fill="#2d6336" opacity="0.8"/>' +
        '<text x="0" y="-27" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="9" fill="#f0fff2">100</text>' +
      '</g>';
    }
    return g + '</g>';
  }
  if (prop === "briefcase") {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M-10 -24 L-10 -32 Q-10 -38 0 -38 Q10 -38 10 -32 L10 -24" fill="none" stroke="#1e222b" stroke-width="4"/>' +
      '<rect x="-32" y="-24" width="64" height="44" rx="6" fill="#2b2628" stroke="#141215" stroke-width="2.4"/>' +
      '<line x1="-32" y1="-8" x2="32" y2="-8" stroke="#141215" stroke-width="2"/>' +
      '<rect x="-16" y="-12" width="8" height="8" rx="1.5" fill="#cfd6e2"/>' +
      '<rect x="8" y="-12" width="8" height="8" rx="1.5" fill="#cfd6e2"/>' +
    '</g>';
  }
  if (prop === "silver_watch") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-15)">' +
      '<rect x="-18" y="-7" width="36" height="14" rx="4" fill="#9aa4b5" stroke="#39404f" stroke-width="2"/>' +
      '<circle cx="0" cy="0" r="12" fill="#e8eef7" stroke="#454e5e" stroke-width="2.6"/>' +
      '<line x1="0" y1="0" x2="0" y2="-7" stroke="#1e232e" stroke-width="2.2" stroke-linecap="round"/>' +
      '<line x1="0" y1="0" x2="6" y2="2" stroke="#d93838" stroke-width="1.8" stroke-linecap="round"/>' +
    '</g>';
  }
  if (prop === "manila_folder") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-8)">' +
      '<path d="M-28 -26 L-4 -26 L2 -20 L28 -20 L28 24 L-28 24 Z" fill="#e4c283" stroke="#7d5e2b" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<rect x="-18" y="-8" width="36" height="6" rx="2" fill="#b89250" opacity="0.7"/>' +
      '<rect x="-18" y="4" width="24" height="5" rx="2" fill="#b89250" opacity="0.7"/>' +
    '</g>';
  }
  if (prop === "safety_badge") {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<rect x="-20" y="-26" width="40" height="52" rx="6" fill="#fffaf0" stroke="#d49b27" stroke-width="3"/>' +
      '<rect x="-20" y="-26" width="40" height="14" rx="5" fill="#1e2e4f"/>' +
      '<circle cx="0" cy="2" r="9" fill="#f0be43" stroke="#9e6d12" stroke-width="1.8"/>' +
      '<rect x="-12" y="15" width="24" height="4" rx="2" fill="#1e2e4f"/>' +
    '</g>';
  }
  if (prop === "party_horn") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-18)">' +
      '<polygon points="-6,-6 34,-14 34,14 -6,6" fill="#ff4e6a" stroke="#7a1628" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<line x1="8" y1="-9" x2="8" y2="9" stroke="#ffd84a" stroke-width="4"/>' +
      '<line x1="20" y1="-11" x2="20" y2="11" stroke="#4fd1ff" stroke-width="4"/>' +
      '<rect x="-14" y="-4" width="10" height="8" rx="3" fill="#fff5d6" stroke="#7a5e22" stroke-width="1.8"/>' +
      '<path d="M34 0 Q48 -14 58 -4 Q66 6 54 12" fill="none" stroke="#ffd84a" stroke-width="4" stroke-linecap="round"/>' +
    '</g>';
  }
  if (prop === "tv_remote") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-22)">' +
      '<rect x="-11" y="-26" width="22" height="52" rx="7" fill="#232836" stroke="#0d1018" stroke-width="2.6"/>' +
      '<circle cx="-4" cy="-16" r="3.4" fill="#ff4040"/>' +
      '<circle cx="4" cy="-16" r="2.6" fill="#5ce1e6"/>' +
      '<rect x="-7" y="-7" width="14" height="6" rx="2" fill="#465066"/>' +
      '<circle cx="-4" cy="5" r="2.2" fill="#8b96ad"/><circle cx="4" cy="5" r="2.2" fill="#8b96ad"/>' +
      '<circle cx="-4" cy="13" r="2.2" fill="#8b96ad"/><circle cx="4" cy="13" r="2.2" fill="#8b96ad"/>' +
    '</g>';
  }
    if (prop === "daughter_photo") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-6)">' +
      '<rect x="-20" y="-24" width="40" height="48" rx="3" fill="#fffdf8" stroke="#6c584c" stroke-width="2.2"/>' +
      '<rect x="-15" y="-19" width="30" height="32" fill="#89c4e1"/>' +
      '<circle cx="0" cy="-6" r="7" fill="#d9a279"/>' +
      '<path d="M-10 13 Q0 2 10 13 Z" fill="#e86f8c"/>' +
    '</g>';
  }
  if (prop === "remote") {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(-10)">' +
      '<rect x="-9" y="-30" width="18" height="60" rx="6" fill="#2a2d38" stroke="#101218" stroke-width="1.8"/>' +
      '<circle cx="0" cy="-18" r="4" fill="#e23b3b"/>' +
      '<circle cx="-3" cy="-4" r="2.4" fill="#c9ced8"/><circle cx="3" cy="-4" r="2.4" fill="#c9ced8"/>' +
      '<circle cx="-3" cy="6" r="2.4" fill="#c9ced8"/><circle cx="3" cy="6" r="2.4" fill="#c9ced8"/>' +
    '</g>';
  }
  return "";
}

// ---------- Main Illustrated Character Renderer v2 ----------
export function renderCharacterV2(who, c, opts = {}) {
  const {
    x = 540, y = 1360, scale = 1, pose = "stand", expr = "neutral",
    flip = false, t = 0, gt = t, blink = 0, mouthOpen = 0, mouthShape = "closed",
    gaze = "camera", shiver = false, prop = null, tear = false, walkPhase = 0,
    rimColor = "#ffd99c", rimDir = 1, ambientTint = null, opacity = 1, aura = null,
  } = opts;

  const id = `ch${++_uid}`;
  const kid = !!c.kid;
  const seed = who.charCodeAt(0) * 1.13 + (who.charCodeAt(1) || 7) * 0.47;

  // Organic breathing & walk bob
  const br = breathCycle(gt, seed);
  const wb = pose === "walk" ? walkBob(walkPhase) : pose === "hop" ? { bob: Math.abs(Math.sin(gt * 7)) * 16, tilt: Math.sin(gt * 7) * 3 } : { bob: 0, tilt: 0 };
  const shivX = shiver ? Math.sin(gt * 48) * 3.5 : 0;
  const hairSway = sway(gt, 1.6, 2.2, seed);
  const talkLift = mouthOpen > 0.25 ? clamp(mouthOpen, 0, 1) : 0;

  // Proportions (y grows UP from 0 at feet)
  const legH = kid ? 76 : 108;
  const torsoH = kid ? 116 : 148;
  const torsoW = kid ? 50 : 62;
  const headR = kid ? 50 : 54;
  const sitDrop = pose === "sit" ? (kid ? 28 : 42) : 0;
  const slumpY = pose === "slump" ? -14 : 0;
  const cushionLocal = M.seatCushion * pxPerMeter(1) / (scale || 1);
  const hipY = pose === "sit" ? cushionLocal + wb.bob : legH - sitDrop + wb.bob + slumpY;
  const shY = hipY + torsoH + br.dy;
  const headY = shY + (kid ? 56 : 62) + (pose === "slump" ? -6 : 0);

  const skinDark = shade(c.skin, -26);
  const skinLight = shade(c.skin, 18);
  const topDark = shade(c.top, -28);
  const topLight = shade(c.top, 20);
  const pantsDark = shade(c.pants, -22);
  const hairDark = shade(c.hair, -26);
  const hairLight = shade(c.hair, 22);

  // Build SVG local defs (gradients for sculpted form shading)
  const opAttr = opacity < 0.999 ? ` opacity="${clamp(opacity, 0, 1).toFixed(3)}"` : "";
  let s = `<g${opAttr} transform="translate(${(x + shivX).toFixed(1)} ${y.toFixed(1)}) scale(${(flip ? -scale : scale).toFixed(3)} ${(-scale).toFixed(3)})">`;
  if (aura) s += `<ellipse cx="0" cy="${(legH + torsoH * 0.65).toFixed(1)}" rx="96" ry="205" fill="${aura}" opacity="0.22"/><ellipse cx="0" cy="${(legH + torsoH * 0.65).toFixed(1)}" rx="76" ry="185" fill="none" stroke="${aura}" stroke-width="6" opacity="0.58"/>`;
  s += `<defs>
    <linearGradient id="${id}_skin" x1="0" y1="0" x2="1" y2="0.8">
      <stop offset="0%" stop-color="${rimDir < 0 ? skinLight : skinDark}"/>
      <stop offset="50%" stop-color="${c.skin}"/>
      <stop offset="100%" stop-color="${rimDir > 0 ? skinLight : skinDark}"/>
    </linearGradient>
    <linearGradient id="${id}_top" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0%" stop-color="${rimDir < 0 ? topLight : topDark}"/>
      <stop offset="55%" stop-color="${c.top}"/>
      <stop offset="100%" stop-color="${rimDir > 0 ? topLight : topDark}"/>
    </linearGradient>
    <linearGradient id="${id}_hair" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="${hairDark}"/>
      <stop offset="65%" stop-color="${c.hair}"/>
      <stop offset="100%" stop-color="${hairLight}"/>
    </linearGradient>
  </defs>`;

  // Ground contact shadow (always anchored at y=0, outside body bounce)
  if (pose === "sit") {
    s += contactShadow(0, -4, torsoW * 1.15, 13, 0.28);
  } else {
    s += contactShadow(0, 0, torsoW * 1.05, 14, 0.34);
  }

  // Whole-body subtle squash/lean container
  const bodyLean = pose === "lean_in" ? 5 : (pose === "slump" ? -3 : wb.tilt * 0.5);
  s += `<g transform="rotate(${bodyLean.toFixed(2)} 0 ${hipY})">`;

  // ---------- LEGS & SHOES (clean seated vs standing/walking anatomy!) ----------
  const swing = pose === "walk" ? Math.sin(walkPhase) * 26 : 0;
  if (pose === "sit") {
    // Front-view seated anatomy: hips flush on the cushion, thighs come toward camera
    // (foreshortened, slight outward splay), knees rounded, shins drop straight down,
    // boots flat on the floor. The set draws the cushion top at exactly hipY.
    const kneeY = hipY * 0.62;
    const thighW = kid ? 15 : 18;
    for (const side of [-1, 1]) {
      const hx = side * (kid ? 13 : 16);
      const kx = side * (kid ? 36 : 44);
      const col = side < 0 ? pantsDark : c.pants;
      s += `<path d="M${hx - thighW} ${hipY + 6} L${kx - thighW} ${kneeY + 4} Q${kx} ${kneeY - thighW * 0.9} ${kx + thighW} ${kneeY + 4} L${hx + thighW} ${hipY + 6} Z" fill="${col}" stroke="${softStroke(c.pants)}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s += `<path d="M${hx - thighW * 0.4} ${hipY - 2} L${kx - thighW * 0.3} ${kneeY + thighW * 0.6}" stroke="${shade(c.pants, 22)}" stroke-width="3" opacity="0.35" stroke-linecap="round"/>`;
      s += `<path d="M${kx - thighW * 0.86} ${kneeY + 2} L${kx - thighW * 0.78} 16 L${kx + thighW * 0.78} 16 L${kx + thighW * 0.86} ${kneeY + 2} Z" fill="${col}" stroke="${softStroke(c.pants)}" stroke-width="2.3" stroke-linejoin="round"/>`;
      s += `<path d="M${kx - thighW * 0.55} ${kneeY + 1} Q${kx} ${kneeY - 3} ${kx + thighW * 0.55} ${kneeY + 1}" stroke="${shade(c.pants, -30)}" stroke-width="1.8" fill="none" opacity="0.6"/>`;
      if (c.outfit === "vest") s += `<rect x="${kx - thighW * 0.8}" y="30" width="${thighW * 1.6}" height="6" rx="2" fill="#f5efc8" opacity="0.88"/>`;
      const tx = kx + side * 5;
      s += `<ellipse cx="${kx + side * 3}" cy="1" rx="${thighW + 8}" ry="4" fill="#0d111c" opacity="0.30"/>`;
      s += `<path d="M${kx - thighW * 0.9} 18 Q${kx - thighW} 2 ${kx - thighW * 0.6} 1 L${tx + thighW * 0.9} 1 Q${tx + thighW * 1.25} 3 ${tx + thighW * 1.1} 10 Q${kx + thighW * 0.6} 19 ${kx - thighW * 0.9} 18 Z" fill="${c.shoes}" stroke="${softStroke(c.shoes)}" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += `<path d="M${kx - thighW * 0.8} 3.5 L${tx + thighW} 3.5" stroke="#e8e4dc" stroke-width="2.2" opacity="0.5" stroke-linecap="round"/>`;
      s += `<path d="M${kx - thighW * 0.2} 15 L${kx + thighW * 0.5} 14" stroke="${shade(c.shoes, 40)}" stroke-width="1.6" opacity="0.6" stroke-linecap="round"/>`;
    }
  } else {
    // Standing / walking legs
    const lFootX = -20 + swing, rFootX = 20 - swing;
    const lFootY = pose === "walk" ? Math.max(0, Math.cos(walkPhase) * 14) : 0;
    const rFootY = pose === "walk" ? Math.max(0, -Math.cos(walkPhase) * 14) : 0;
    const drawLeg = (fx, fy, hipX, dark) => {
      const col = dark ? pantsDark : c.pants;
      let o = `<path d="M${hipX - 13} ${hipY + 8} Q${(hipX + fx) / 2 - 12} ${(hipY + fy) / 2} ${fx - 12} ${fy + 16} L${fx + 12} ${fy + 16} Q${(hipX + fx) / 2 + 12} ${(hipY + fy) / 2} ${hipX + 13} ${hipY + 8} Z" fill="${col}" stroke="${softStroke(c.pants)}" stroke-width="2.3" stroke-linejoin="round"/>`;
      // Reflective cuff stripe for Gus
      if (c.outfit === "vest") {
        o += `<rect x="${fx - 12.5}" y="${fy + 26}" width="25" height="6" rx="2" fill="#f5efc8" opacity="0.88"/>`;
      }
      // Boot/shoe
      o += `<path d="M${fx - 14} ${fy + 16} Q${fx} ${fy + 23} ${fx + 20} ${fy + 13} L${fx + 20} ${fy + 2} Q${fx} ${fy} ${fx - 14} ${fy + 2} Z" fill="${c.shoes}" stroke="${softStroke(c.shoes)}" stroke-width="2.2" stroke-linejoin="round"/>`;
      o += `<path d="M${fx - 13} ${fy + 4} L${fx + 19} ${fy + 4}" stroke="#f0ece3" stroke-width="2.4" opacity="0.45" stroke-linecap="round"/>`;
      if (c.untied) {
        o += `<path d="M${fx - 2} ${fy + 15} Q${fx - 12} ${fy + 8} ${fx - 20} ${fy + 12}" stroke="#f7f4ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
        o += `<path d="M${fx + 2} ${fy + 15} Q${fx + 12} ${fy + 6} ${fx + 24} ${fy + 9}" stroke="#f7f4ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      }
      return o;
    };
    s += drawLeg(lFootX, lFootY, -18, true);
    if (c.oneSock) {
      // Marco: one foot in a striped sock, no shoe (the other sock is missing)
      const fx = rFootX, fy = rFootY;
      s += `<path d="M5 ${hipY + 8} Q${(18 + fx) / 2 - 12} ${(hipY + fy) / 2} ${fx - 12} ${fy + 16} L${fx + 12} ${fy + 16} Q${(18 + fx) / 2 + 12} ${(hipY + fy) / 2} 31 ${hipY + 8} Z" fill="${c.pants}" stroke="${softStroke(c.pants)}" stroke-width="2.3" stroke-linejoin="round"/>`;
      s += `<path d="M${fx - 12} ${fy + 30} L${fx - 12} ${fy + 6} Q${fx - 12} ${fy} ${fx - 4} ${fy} L${fx + 22} ${fy} Q${fx + 30} ${fy + 2} ${fx + 28} ${fy + 10} Q${fx + 22} ${fy + 17} ${fx + 12} ${fy + 17} L${fx + 12} ${fy + 30} Z" fill="#f6f3ec" stroke="#6a6258" stroke-width="2.2" stroke-linejoin="round"/>`;
      s += `<path d="M${fx - 12} ${fy + 24} L${fx + 12} ${fy + 24} M${fx - 12} ${fy + 18} L${fx + 12} ${fy + 18}" stroke="#3d6fd6" stroke-width="3.2"/>`;
    } else {
      s += drawLeg(rFootX, rFootY, 18, false);
    }
  }

  // ---------- BACK ARM ----------
  const armLen = kid ? 68 : 88;
  const sleeveCol = c.sleeves || c.top;
  const upperLen = armLen * 0.50, foreLen = armLen * 0.46;
  const drawHand = (side, kind, skin) => {
    const st = softStroke(skin);
    let o = "";
    if (kind === "point") {
      o += `<path d="M-8 4 Q-11 -6 -6 -12 L6 -12 Q11 -6 8 4 Q0 9 -8 4 Z" fill="${skin}" stroke="${st}" stroke-width="2"/>`;
      o += `<path d="M-2 -10 L-2 -27 Q-2 -31 1.5 -31 Q5 -31 5 -27 L5 -10 Z" fill="${skin}" stroke="${st}" stroke-width="1.9" stroke-linejoin="round"/>`;
      o += `<ellipse cx="${-side * 8}" cy="-3" rx="4.2" ry="6.5" fill="${skin}" stroke="${st}" stroke-width="1.7" transform="rotate(${-side * 30} ${-side * 8} -3)"/>`;
    } else if (kind === "open" || kind === "wave") {
      o += `<path d="M-9 3 Q-12 -8 -7 -13 L7 -13 Q12 -8 9 3 Q0 9 -9 3 Z" fill="${skin}" stroke="${st}" stroke-width="2"/>`;
      for (let f = 0; f < 4; f++) {
        const fx = -6.6 + f * 4.4;
        const fl = 9 + (f === 1 || f === 2 ? 3 : 0) - (f === 3 ? 2 : 0);
        o += `<rect x="${fx - 1.9}" y="${-13 - fl}" width="3.8" height="${fl + 4}" rx="1.9" fill="${skin}" stroke="${st}" stroke-width="1.4"/>`;
      }
      o += `<ellipse cx="${-side * 9.5}" cy="-5" rx="3.8" ry="6.8" fill="${skin}" stroke="${st}" stroke-width="1.6" transform="rotate(${-side * 38} ${-side * 9.5} -5)"/>`;
    } else if (kind === "grip") {
      o += `<ellipse cx="0" cy="-4" rx="10.5" ry="9.5" fill="${skin}" stroke="${st}" stroke-width="2"/>`;
      o += `<path d="M-6 -9 Q-3 -12 0 -9 M0 -10 Q3 -13 6 -10" stroke="${shade(skin, -40)}" stroke-width="1.4" fill="none" opacity="0.7"/>`;
      o += `<ellipse cx="${-side * 7}" cy="-1" rx="4" ry="6" fill="${shade(skin, 8)}" stroke="${st}" stroke-width="1.6" transform="rotate(${side * 25} ${-side * 7} -1)"/>`;
    } else {
      o += `<path d="M-9 3 Q-11.5 -7 -7 -13 L7 -13 Q11.5 -7 9 3 Q0 9.5 -9 3 Z" fill="${skin}" stroke="${st}" stroke-width="2"/>`;
      o += `<path d="M-4.5 -12.5 L-4.5 -17 Q-4.5 -19.5 -2.3 -19.5 Q0 -19.5 0 -17 M0 -17 Q0 -20 2.3 -20 Q4.6 -20 4.6 -17 L4.6 -12" stroke="${st}" stroke-width="1.5" fill="${skin}"/>`;
      o += `<path d="M-4.6 -15.5 Q-2.3 -17.5 0 -15.5 M0 -16 Q2.3 -18 4.6 -16" stroke="${shade(skin, -36)}" stroke-width="1.2" fill="none" opacity="0.65"/>`;
      o += `<ellipse cx="${-side * 8.8}" cy="-3" rx="3.8" ry="6.4" fill="${skin}" stroke="${st}" stroke-width="1.6" transform="rotate(${-side * 32} ${-side * 8.8} -3)"/>`;
    }
    return o;
  };
  const drawArm = (side, angleDeg, isFront, handProp, bendDeg = 10, handKind = "relaxed") => {
    const sx = side * (torsoW - 10);
    const sy = shY - 18;
    const col = isFront ? sleeveCol : shade(sleeveCol, -18);
    const uw = kid ? 10.5 : 12.5, fw = kid ? 8.6 : 10.2;
    let o = `<g transform="translate(${sx} ${sy}) rotate(${angleDeg})">`;
    o += `<circle cx="0" cy="0" r="${uw + 1.5}" fill="${col}" stroke="${softStroke(sleeveCol)}" stroke-width="2.2"/>`;
    o += `<path d="M${-uw} 0 Q${-uw - 1} ${-upperLen * 0.5} ${-uw + 1.6} ${-upperLen} L${uw - 1.6} ${-upperLen} Q${uw + 1} ${-upperLen * 0.5} ${uw} 0 Z" fill="${col}" stroke="${softStroke(sleeveCol)}" stroke-width="2.3" stroke-linejoin="round"/>`;
    if (isFront && side === rimDir) {
      o += `<path d="M${side * (uw - 2)} -4 Q${side * (uw - 1)} ${-upperLen * 0.5} ${side * (uw - 3)} ${-upperLen + 4}" stroke="${rimColor}" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.5"/>`;
    }
    o += `<g transform="translate(0 ${-upperLen}) rotate(${-side * bendDeg})">`;
    o += `<circle cx="0" cy="0" r="${uw - 1.2}" fill="${col}"/>`;
    o += `<path d="M${-uw + 1.4} 1 Q${-fw - 1} ${-foreLen * 0.55} ${-fw} ${-foreLen} L${fw} ${-foreLen} Q${fw + 1} ${-foreLen * 0.55} ${uw - 1.4} 1 Z" fill="${col}" stroke="${softStroke(sleeveCol)}" stroke-width="2.2" stroke-linejoin="round"/>`;
    o += `<path d="M${-fw - 0.6} ${-foreLen + 5} L${fw + 0.6} ${-foreLen + 5}" stroke="${shade(sleeveCol, -36)}" stroke-width="2.2" opacity="0.7"/>`;
    o += `<path d="M${-fw + 1} ${-foreLen + 1} Q0 ${-foreLen - 2} ${fw - 1} ${-foreLen + 1} L${fw - 2} ${-foreLen - 4} L${-fw + 2} ${-foreLen - 4} Z" fill="${skinDark}"/>`;
    o += `<g transform="translate(0 ${-foreLen - 4})">${drawHand(side, handProp ? "grip" : handKind, c.skin)}</g>`;
    if (handProp) o += drawProp(handProp, 0, -foreLen - 14, c, gt);
    o += `</g></g>`;
    return o;
  };

  // Pose-driven arm angles (in local y-up space: 0 = straight down, + = swing right/up, - = swing left/up)
  let lArm = -10 + Math.sin(walkPhase) * 26, rArm = 10 - Math.sin(walkPhase) * 26;
  let lProp = null, rProp = prop;
  if (pose === "sit") { lArm = -16; rArm = 16; }
  else if (pose === "sweep") { lArm = 26 + Math.sin(gt * 4.5) * 14; rArm = 36 + Math.sin(gt * 4.5) * 14; rProp = prop || (c.broom ? "broom" : null); }
  else if (pose === "point") { lArm = -12; rArm = 74 + Math.sin(gt * 6) * 5; }
  else if (pose === "offer" || pose === "hold_prop" || pose === "hold") { lArm = 36; rArm = 58 + Math.sin(gt * 3) * 4; }
  else if (pose === "wave") { lArm = -14; rArm = 142 + Math.sin(gt * 9) * 18; }
  else if (pose === "celebrate") { lArm = -145 + Math.sin(gt * 8) * 12; rArm = 145 - Math.sin(gt * 8) * 12; }
  else if (pose === "hand_on_chest") { lArm = -12; rArm = -38; }
  else if (pose === "talk") { lArm = -22 - talkLift * 18; rArm = 30 + talkLift * 28; }
  else if (pose === "stand" && c.broom && !prop) { rProp = "broom"; rArm = 16; }

  let lBend = 12, rBend = 12, lHand = "relaxed", rHand = "relaxed";
  if (pose === "sit") { lBend = 62; rBend = 62; }
  else if (pose === "point") { rBend = 4; rHand = "point"; }
  else if (pose === "wave") { rBend = 22 + Math.sin(gt * 9) * 10; rHand = "wave"; }
  else if (pose === "celebrate") { lBend = 16; rBend = 16; lHand = "open"; rHand = "open"; }
  else if (pose === "talk") { lBend = 30 + talkLift * 10; rBend = 34 + talkLift * 12; lHand = "open"; rHand = "open"; }
  else if (pose === "offer" || pose === "hold_prop" || pose === "hold") { lBend = 42; rBend = 48; }
  else if (pose === "sweep") { lBend = 18; rBend = 18; }
  else if (pose === "hand_on_chest") { rBend = 118; rHand = "open"; }
  else if (pose === "walk") { lBend = 16; rBend = 16; }
  s += drawArm(-1, lArm, false, lProp, lBend, lHand);


  // ---------- TORSO (Sculpted Silhouette + Layered Outfit Details) ----------
  const twTop = torsoW * 0.94, twBot = torsoW * 1.04;
  s += `<g transform="translate(0 ${hipY}) scale(${br.sx.toFixed(4)} ${br.sy.toFixed(4)}) translate(0 ${-hipY})">`;

  // Base sculpted torso path (rounded shoulders, slight taper)
  s += `<path d="M-${twBot} ${hipY + 8} Q-${twBot + 4} ${hipY + torsoH * 0.52} -${twTop} ${shY - 12} Q0 ${shY + 12} ${twTop} ${shY - 12} Q${twBot + 4} ${hipY + torsoH * 0.52} ${twBot} ${hipY + 8} Q0 ${hipY - 8} -${twBot} ${hipY + 8} Z" fill="url(#${id}_top)" stroke="${softStroke(c.top)}" stroke-width="2.6" stroke-linejoin="round"/>`;

  // Outfit-specific studio details
  if (c.outfit === "vest") {
    const vCol = c.vest || "#f08524";
    const vDark = shade(vCol, -26);
    // Orange safety vest layered over jacket
    s += `<path d="M-${twBot * 0.88} ${hipY + 10} L-${twTop * 0.86} ${shY - 6} L-18 ${shY - 4} L0 ${shY - 34} L18 ${shY - 4} L${twTop * 0.86} ${shY - 6} L${twBot * 0.88} ${hipY + 10} Q0 ${hipY + 2} -${twBot * 0.88} ${hipY + 10} Z" fill="${vCol}" stroke="${softStroke(vCol)}" stroke-width="2.2" stroke-linejoin="round"/>`;
    // Soft side shading on vest
    s += `<path d="M-${twBot * 0.86} ${hipY + 10} L-${twTop * 0.84} ${shY - 6} L-${twTop * 0.45} ${shY - 6} L-${twBot * 0.45} ${hipY + 8} Z" fill="${vDark}" opacity="0.32"/>`;
    // Reflective hi-vis horizontal & vertical bands with subtle sheen
    s += `<rect x="${-twBot * 0.86}" y="${hipY + 52}" width="${twBot * 1.72}" height="12" rx="2" fill="#f7f3d0" opacity="0.92"/>`;
    s += `<rect x="${-twBot * 0.56}" y="${hipY + 10}" width="11" height="${torsoH - 18}" rx="2" fill="#f7f3d0" opacity="0.88"/>`;
    s += `<rect x="${twBot * 0.56 - 11}" y="${hipY + 10}" width="11" height="${torsoH - 18}" rx="2" fill="#f7f3d0" opacity="0.88"/>`;
  } else if (c.outfit === "puffer") {
    // Quilted puffer ribs + center zipper + mint backpack straps
    for (let ry = hipY + 34; ry < shY - 18; ry += 26) {
      s += `<path d="M-${twBot * 0.92} ${ry} Q0 ${ry - 6} ${twBot * 0.92} ${ry}" stroke="${shade(c.top, -34)}" stroke-width="2.4" fill="none" opacity="0.55"/>`;
    }
    s += `<line x1="0" y1="${hipY + 6}" x2="0" y2="${shY - 6}" stroke="${shade(c.top, -42)}" stroke-width="2.2" opacity="0.6"/>`;
    if (c.backpack) {
      const bp = c.backpack;
      s += `<path d="M-${twTop * 0.68} ${shY - 6} Q-${twTop * 0.58} ${hipY + torsoH * 0.5} -${twBot * 0.7} ${hipY + 8}" stroke="${bp}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M${twTop * 0.68} ${shY - 6} Q${twTop * 0.58} ${hipY + torsoH * 0.5} ${twBot * 0.7} ${hipY + 8}" stroke="${bp}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    }
  } else if (c.outfit === "varsity") {
    // Center snap buttons & varsity letter patch
    s += `<line x1="0" y1="${hipY + 8}" x2="0" y2="${shY - 6}" stroke="#f2ead8" stroke-width="3.2" opacity="0.85"/>`;
    s += `<rect x="${-twBot * 0.96}" y="${hipY + 6}" width="${twBot * 1.92}" height="10" rx="4" fill="#f2ead8" opacity="0.9"/>`;
    s += `<text x="-18" y="${-(hipY + torsoH * 0.58)}" transform="scale(1 -1)" font-family="'Archivo Black', sans-serif" font-size="22" fill="#f2ead8" text-anchor="middle">P</text>`;
  } else if (c.outfit === "hoodie") {
    s += `<path d="M-${twTop * 0.7} ${shY - 4} Q0 ${shY - 30} ${twTop * 0.7} ${shY - 4} Q0 ${shY - 14} -${twTop * 0.7} ${shY - 4} Z" fill="${shade(c.top, -18)}" stroke="${softStroke(c.top)}" stroke-width="2.2"/>`;
    s += `<path d="M-10 ${shY - 12} Q-12 ${shY - 40} -8 ${shY - 62}" stroke="#f6efd8" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M10 ${shY - 12} Q13 ${shY - 38} 9 ${shY - 60}" stroke="#f6efd8" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-${twBot * 0.55} ${hipY + 16} L${twBot * 0.55} ${hipY + 16} L${twBot * 0.46} ${hipY + 52} L-${twBot * 0.46} ${hipY + 52} Z" fill="${shade(c.top, -12)}" stroke="${softStroke(c.top)}" stroke-width="2" stroke-linejoin="round" opacity="0.9"/>`;
    s += `<rect x="${-twBot}" y="${hipY + 4}" width="${twBot * 2}" height="9" rx="3" fill="${shade(c.top, -26)}" opacity="0.7"/>`;
  } else if (c.outfit === "dressshirt") {
    s += `<path d="M-20 ${shY - 2} L0 ${shY - 26} L20 ${shY - 2} L8 ${shY - 8} L0 ${shY - 16} L-8 ${shY - 8} Z" fill="#ffffff" stroke="#8a8478" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<line x1="0" y1="${shY - 16}" x2="0" y2="${hipY + 8}" stroke="#c9c2b2" stroke-width="2.2"/>`;
    for (const by of [0.3, 0.5, 0.7]) s += `<circle cx="0" cy="${hipY + torsoH * by}" r="2.6" fill="#8a8478"/>`;
    if (c.neckTie) {
      s += `<path d="M-7 ${shY - 14} L7 ${shY - 14} L5 ${shY - 24} L-5 ${shY - 24} Z" fill="#b8323c" stroke="#5e141a" stroke-width="1.6"/>`;
      s += `<path d="M-6 ${shY - 14} L6 ${shY - 14} L10 ${hipY + 40} L0 ${hipY + 28} L-10 ${hipY + 40} Z" fill="#c93a44" stroke="#5e141a" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
  } else if (c.outfit === "pajamas") {
    s += `<path d="M-22 ${shY - 2} L0 ${shY - 18} L22 ${shY - 2}" fill="none" stroke="#f4ecff" stroke-width="5" stroke-linejoin="round"/>`;
    for (const by of [0.35, 0.58, 0.8]) s += `<circle cx="0" cy="${hipY + torsoH * by}" r="3" fill="#f4ecff"/>`;
    for (let k = 0; k < 5; k++) s += `<circle cx="${-twBot * 0.6 + k * twBot * 0.3}" cy="${hipY + 22 + (k % 2) * 14}" r="3.2" fill="#f7d6ea" opacity="0.85"/>`;
  } else if (c.outfit === "coat") {
    s += `<path d="M-16 ${shY - 2} L0 ${hipY + torsoH * 0.45} L16 ${shY - 2}" fill="none" stroke="${shade(c.top, 26)}" stroke-width="5" stroke-linejoin="round"/>`;
    s += `<line x1="0" y1="${hipY + torsoH * 0.45}" x2="0" y2="${hipY + 6}" stroke="${shade(c.top, -40)}" stroke-width="2.4"/>`;
    s += `<circle cx="9" cy="${hipY + torsoH * 0.36}" r="3.4" fill="#d9c27a"/>`;
  } else if (c.outfit === "cardigan") {
    // Open knit cardigan with inner cream shirt and wooden buttons
    s += `<path d="M-16 ${shY - 2} L0 ${hipY + torsoH * 0.42} L16 ${shY - 2} Z" fill="#f3ede0" stroke="${softStroke(c.top)}" stroke-width="2"/>`;
    s += `<line x1="0" y1="${hipY + torsoH * 0.42}" x2="0" y2="${hipY + 6}" stroke="${shade(c.top, -36)}" stroke-width="2.4"/>`;
    for (const by of [0.16, 0.28, 0.4]) s += `<circle cx="8" cy="${hipY + torsoH * by}" r="3.2" fill="#d8c39e" stroke="${shade(c.top, -42)}" stroke-width="1"/>`;
  } else if (c.outfit === "trench") {
    // Nora: olive trench coat - lapels, belt with brass buckle, long hem over the hips
    const hem = hipY - 62;
    s += '<path d="M-' + (twBot + 6) + ' ' + hem + ' L-' + (twBot + 2) + ' ' + (hipY + 8) + ' Q-' + (twBot + 4) + ' ' + (hipY + torsoH * 0.52) + ' -' + twTop + ' ' + (shY - 12) + ' L' + twTop + ' ' + (shY - 12) + ' Q' + (twBot + 4) + ' ' + (hipY + torsoH * 0.52) + ' ' + (twBot + 2) + ' ' + (hipY + 8) + ' L' + (twBot + 6) + ' ' + hem + ' Q0 ' + (hem - 10) + ' -' + (twBot + 6) + ' ' + hem + ' Z" fill="url(#' + id + '_top)" stroke="' + softStroke(c.top) + '" stroke-width="2.6" stroke-linejoin="round"/>';
    s += '<path d="M-20 ' + (shY - 4) + ' L-4 ' + (hipY + torsoH * 0.40) + ' L-26 ' + (hipY + torsoH * 0.62) + ' L-30 ' + (shY - 10) + ' Z" fill="' + shade(c.top, 22) + '" stroke="' + softStroke(c.top) + '" stroke-width="2" stroke-linejoin="round"/>';
    s += '<path d="M20 ' + (shY - 4) + ' L4 ' + (hipY + torsoH * 0.40) + ' L26 ' + (hipY + torsoH * 0.62) + ' L30 ' + (shY - 10) + ' Z" fill="' + shade(c.top, 22) + '" stroke="' + softStroke(c.top) + '" stroke-width="2" stroke-linejoin="round"/>';
    s += '<path d="M-6 ' + (shY - 2) + ' L0 ' + (shY - 26) + ' L6 ' + (shY - 2) + ' Z" fill="#f4f1ea"/>';
    s += '<rect x="' + (-twBot - 4) + '" y="' + (hipY + 30) + '" width="' + ((twBot + 4) * 2) + '" height="13" rx="3" fill="' + shade(c.top, -22) + '" stroke="' + softStroke(c.top) + '" stroke-width="1.8"/>';
    s += '<rect x="-9" y="' + (hipY + 27) + '" width="18" height="19" rx="3" fill="none" stroke="#d9b25a" stroke-width="3"/>';
    s += '<line x1="0" y1="' + (hipY + 30) + '" x2="0" y2="' + (hem + 4) + '" stroke="' + shade(c.top, -40) + '" stroke-width="2.2" opacity="0.7"/>';
  } else if (c.outfit === "waistcoat") {
    // Eli: crisp slate vest over a cream shirt, brass buttons, pocket-watch chain
    const vCol = c.vest || "#5b6878";
    s += '<path d="M-13 ' + (shY - 2) + ' L0 ' + (shY - 24) + ' L13 ' + (shY - 2) + ' Z" fill="#fbf7ec" stroke="#b9b09c" stroke-width="1.6"/>';
    s += '<path d="M-' + (twBot * 0.9) + ' ' + (hipY + 8) + ' L-' + (twTop * 0.88) + ' ' + (shY - 6) + ' L-20 ' + (shY - 2) + ' L-9 ' + (shY - 30) + ' L0 ' + (hipY + torsoH * 0.30) + ' L9 ' + (shY - 30) + ' L20 ' + (shY - 2) + ' L' + (twTop * 0.88) + ' ' + (shY - 6) + ' L' + (twBot * 0.9) + ' ' + (hipY + 8) + ' Q0 ' + hipY + ' -' + (twBot * 0.9) + ' ' + (hipY + 8) + ' Z" fill="' + vCol + '" stroke="' + softStroke(vCol) + '" stroke-width="2.2" stroke-linejoin="round"/>';
    s += '<path d="M-9 ' + (shY - 28) + ' L-3 ' + (shY - 20) + ' L-9 ' + (shY - 14) + ' Z" fill="#3a2f2a"/><path d="M9 ' + (shY - 28) + ' L3 ' + (shY - 20) + ' L9 ' + (shY - 14) + ' Z" fill="#3a2f2a"/>';
    for (const by of [0.30, 0.44, 0.58]) s += '<circle cx="0" cy="' + (hipY + torsoH * by) + '" r="3.2" fill="#d9b25a" stroke="#7a5a1c" stroke-width="1"/>';
    s += '<path d="M4 ' + (hipY + torsoH * 0.44) + ' Q18 ' + (hipY + torsoH * 0.36) + ' ' + (twBot * 0.62) + ' ' + (hipY + torsoH * 0.46) + '" stroke="#d9b25a" stroke-width="2.2" fill="none"/>';
  } else if (c.outfit === "apron") {
    const ap = c.apron || "#f6efe0";
    s += `<path d="M-${twBot * 0.72} ${hipY + 6} L-${twTop * 0.52} ${shY - 22} L${twTop * 0.52} ${shY - 22} L${twBot * 0.72} ${hipY + 6} Z" fill="${ap}" stroke="${softStroke(ap)}" stroke-width="2"/>`;
  }

  // Subtle clothing folds, collar shadow and pocket hints (v2.5 surface polish)
  s += `<path d="M-${twBot * 0.7} ${hipY + 26} Q-${twBot * 0.45} ${hipY + 40} -${twBot * 0.55} ${hipY + 62}" stroke="${shade(c.top, -40)}" stroke-width="2.2" fill="none" opacity="0.38" stroke-linecap="round"/>`;
  s += `<path d="M${twBot * 0.62} ${hipY + 22} Q${twBot * 0.4} ${hipY + 38} ${twBot * 0.5} ${hipY + 58}" stroke="${shade(c.top, -40)}" stroke-width="2" fill="none" opacity="0.32" stroke-linecap="round"/>`;
  s += `<path d="M-${twTop * 0.42} ${shY - 8} Q0 ${shY - 22} ${twTop * 0.42} ${shY - 8}" stroke="${shade(c.top, -48)}" stroke-width="3" fill="none" opacity="0.45" stroke-linecap="round"/>`;
  if (pose === "sit") {
    s += `<path d="M-${twBot * 0.8} ${hipY + 16} Q0 ${hipY + 6} ${twBot * 0.8} ${hipY + 16}" stroke="${shade(c.top, -36)}" stroke-width="2.4" fill="none" opacity="0.4"/>`;
  }
  // Rim highlight along lit shoulder/torso edge
  const rxEdge = rimDir * (twTop - 2);
  s += `<path d="M${rimDir * (twBot - 2)} ${hipY + 18} Q${rimDir * (twBot + 2)} ${hipY + torsoH * 0.55} ${rxEdge} ${shY - 12} Q${rimDir * twTop * 0.45} ${shY + 4} ${rimDir * 14} ${shY + 4}" stroke="${rimColor}" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.58"/>`;

  // Scarf if present
  if (c.scarf) {
    s += `<ellipse cx="0" cy="${shY + 2}" rx="${torsoW * 0.56}" ry="14" fill="${c.scarf}" stroke="${softStroke(c.scarf)}" stroke-width="2.2"/>`;
    s += `<path d="M10 ${shY - 4} Q${16 + hairSway} ${shY - 46} ${12 + hairSway * 1.4} ${shY - 68} L${28 + hairSway * 1.4} ${shY - 66} Q${30 + hairSway} ${shY - 42} 24 ${shY - 4} Z" fill="${c.scarf}" stroke="${softStroke(c.scarf)}" stroke-width="2"/>`;
  }

  s += `</g>`; // end breathing torso

  // ---------- NECK + CHIN CAST SHADOW ----------
  const neckW = kid ? 13 : 16;
  s += `<rect x="${-neckW}" y="${shY - 6}" width="${neckW * 2}" height="28" rx="9" fill="${skinDark}"/>`;
  // Soft shadow cast by chin onto neck
  s += `<ellipse cx="0" cy="${shY + 14}" rx="${neckW + 2}" ry="8" fill="${shade(c.skin, -54)}" opacity="0.55"/>`;

  // ---------- HEAD GROUP (with subtle head tilt & speech nod) ----------
  const headTilt = br.headTilt + (expr === "sad" || expr === "worried" ? -3.5 : 0) + (talkLift * 3.4) + Math.sin(gt * 2.3 + seed) * 0.6;
  s += `<g transform="translate(0 ${headY}) rotate(${headTilt.toFixed(2)})">`;

  // Back hair (puffs / braid / pigtails / bun)
  if (c.hairStyle === "puffs") {
    s += `<circle cx="-46" cy="36" r="26" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.3"/>`;
    s += `<circle cx="46" cy="36" r="26" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.3"/>`;
    // Hair ties
    s += `<circle cx="-30" cy="26" r="6" fill="#91dbc0"/><circle cx="30" cy="26" r="6" fill="#91dbc0"/>`;
  } else if (c.hairStyle === "bun") {
    s += `<circle cx="0" cy="${headR + 12}" r="22" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.2"/>`;
  } else if (c.hairStyle === "pigtails") {
    s += `<ellipse cx="-52" cy="8" rx="16" ry="28" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.2"/>`;
    s += `<ellipse cx="52" cy="8" rx="16" ry="28" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.2"/>`;
  } else if (c.hairStyle === "bob") {
    // Nora: dark bob - back mass framing the jaw
    s += '<path d="M-' + (headR + 8) + ' -34 C-' + (headR + 12) + ' ' + (headR * 1.1) + ' -' + (headR * 0.6) + ' ' + (headR * 1.2) + ' 0 ' + (headR * 1.2) + ' C' + (headR * 0.6) + ' ' + (headR * 1.2) + ' ' + (headR + 12) + ' ' + (headR * 1.1) + ' ' + (headR + 8) + ' -34 L' + (headR + 6) + ' -40 L-' + (headR + 6) + ' -40 Z" fill="url(#' + id + '_hair)" stroke="' + softStroke(c.hair) + '" stroke-width="2.3" stroke-linejoin="round"/>';
  } else if (c.hairStyle === "ponytail") {
    // Dark ponytail falling behind the shoulder, with a teal hair tie (ep4 Lena)
    s += `<path d="M-${headR + 2} 18 Q-${headR + 36} ${-10 + hairSway} -${headR + 26} -80 Q-${headR + 18} -106 -${headR + 2} -96 Q-${headR + 8} -40 -${headR - 8} 6 Z" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.2" stroke-linejoin="round"/>`;
    s += `<ellipse cx="-${headR - 2}" cy="22" rx="9" ry="7" fill="#1fa39a" stroke="#0f5d58" stroke-width="1.8"/>`;
  }

  // Ears with subtle inner fold
  for (const side of [-1, 1]) {
    s += `<ellipse cx="${side * (headR - 2)}" cy="-2" rx="10" ry="13" fill="${side === rimDir ? c.skin : skinDark}" stroke="${softStroke(c.skin)}" stroke-width="2"/>`;
    s += `<path d="M${side * (headR - 3)} 3 Q${side * (headR + 2)} -2 ${side * (headR - 3)} -7" stroke="${shade(c.skin, -45)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  }

  // Sculpted Head Shape (slightly tapered soft cheeks/jaw)
  s += `<path d="M-${headR} 4 C-${headR} ${headR * 1.04} -${headR * 0.65} ${headR * 1.06} 0 ${headR * 1.06} C${headR * 0.65} ${headR * 1.06} ${headR} ${headR * 1.04} ${headR} 4 C${headR} -${headR * 0.72} ${headR * 0.54} -${headR * 0.98} 0 -${headR * 0.98} C-${headR * 0.54} -${headR * 0.98} -${headR} -${headR * 0.72} -${headR} 4 Z" fill="url(#${id}_skin)" stroke="${softStroke(c.skin)}" stroke-width="2.5"/>`;

  // Rim highlight crescent on lit side of face
  s += `<path d="M${rimDir * (headR - 3)} 16 C${rimDir * (headR - 3)} -${headR * 0.52} ${rimDir * headR * 0.45} -${headR * 0.92} ${rimDir * 10} -${headR * 0.92}" stroke="${rimColor}" stroke-width="3.8" fill="none" stroke-linecap="round" opacity="0.62"/>`;

  if (!c.silhouette) {
  // Soft warm cheek blush
  const blushCol = kid ? "#e07a7a" : "#d47c6a";
  s += `<ellipse cx="-26" cy="-12" rx="11" ry="6.5" fill="${blushCol}" opacity="${kid ? 0.34 : 0.22}"/>`;
  s += `<ellipse cx="26" cy="-12" rx="11" ry="6.5" fill="${blushCol}" opacity="${kid ? 0.34 : 0.22}"/>`;

  // Sculpted subtle nose + tiny nose shadow
  s += `<path d="M-2 2 Q5 -4 1 -10" stroke="${shade(c.skin, -52)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="0" cy="-9" rx="4.5" ry="2.6" fill="${skinDark}" opacity="0.45"/>`;

  // Eyes, Brows, Mouth
  const ex = kid ? 19 : 21, ey = 6, my = -24;
  s += drawEyes(c, expr, blink, gaze, ex, ey, kid);
  s += drawBrows(c, expr, ex, ey, kid, talkLift);

  // Mustache / Beard
  if (c.mustache) {
    s += `<path d="M-24 ${my + 7} Q-12 ${my + 16} 0 ${my + 10} Q12 ${my + 16} 24 ${my + 7} Q14 ${my + 1} 0 ${my + 5} Q-14 ${my + 1} -24 ${my + 7} Z" fill="${c.hair}" stroke="${softStroke(c.hair)}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }
  if (c.beard) {
    s += `<path d="M-${headR * 0.78} -12 Q-${headR * 0.65} -${headR * 1.05} 0 -${headR * 1.08} Q${headR * 0.65} -${headR * 1.05} ${headR * 0.78} -12 Q${headR * 0.4} -26 0 -22 Q-${headR * 0.4} -26 -${headR * 0.78} -12 Z" fill="${c.hair}" opacity="0.92"/>`;
  }
  s += drawMouth(c, expr, mouthShape, mouthOpen, my - (c.mustache ? 3 : 0));

  // Tear drop if crying
  if (tear) {
    s += `<path d="M-24 ${ey - 16} Q-28 ${ey - 28} -24 ${ey - 32} Q-20 ${ey - 28} -24 ${ey - 16} Z" fill="#9bd8ff" opacity="0.88"/>`;
  }

  // Glasses if present
  if (c.glasses || c.glassesChain) {
    s += `<circle cx="${-ex}" cy="${ey}" r="18" fill="#ffffff" fill-opacity="0.16" stroke="#3a3330" stroke-width="2.8"/>`;
    s += `<circle cx="${ex}" cy="${ey}" r="18" fill="#ffffff" fill-opacity="0.16" stroke="#3a3330" stroke-width="2.8"/>`;
    s += `<line x1="${-ex + 18}" y1="${ey}" x2="${ex - 18}" y2="${ey}" stroke="#3a3330" stroke-width="2.6"/>`;
  }

  }
  // Front Hair / Headwear
  if (!c.headwear) {
    // Swept illustrated front bangs
    s += `<path d="M-${headR + 3} 10 C-${headR + 5} ${headR * 1.28} ${headR + 5} ${headR * 1.28} ${headR + 3} 10 Q${headR * 0.55} 28 12 24 Q0 32 -14 23 Q-${headR * 0.55} 28 -${headR + 3} 10 Z" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.3"/>`;
    // Layered hair strands
    for (let k = -2; k <= 2; k++) {
      const sx0 = k * headR * 0.28;
      s += `<path d="M${sx0} ${headR * 1.02} Q${sx0 + 6} ${headR * 0.72} ${sx0 + 2} ${headR * 0.42}" stroke="${k % 2 ? hairLight : hairDark}" stroke-width="1.8" fill="none" opacity="0.45" stroke-linecap="round"/>`;
    }
    // Soft hair highlight arc
    s += `<path d="M-${headR * 0.55} ${headR * 0.72} Q0 ${headR * 0.94} ${headR * 0.55} ${headR * 0.72}" stroke="${hairLight}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.4"/>`;
    if (c.silverStreak) {
      // Older Lena: one silver streak through the dark hair
      s += `<path d="M-${headR * 0.66} ${headR * 1.0} Q-${headR * 0.52} ${headR * 0.66} -${headR * 0.36} ${headR * 0.40}" stroke="#dfe1e6" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.95"/>`;
    }
  } else if (c.headwear === "sweatband") {
    const cap = c.cap || "#d93b3b";
    // Messy hair on top
    s += `<path d="M-${headR + 2} 14 C-${headR} ${headR * 1.45} ${headR} ${headR * 1.45} ${headR + 2} 14 Z" fill="${c.hair}" stroke="${softStroke(c.hair)}" stroke-width="2.2"/>`;
    s += `<path d="M-22 ${headR * 1.18} Q-8 ${headR * 1.48} 8 ${headR * 1.24} Q20 ${headR * 1.42} 30 ${headR * 1.12}" fill="${c.hair}" stroke="${softStroke(c.hair)}" stroke-width="2"/>`;
    // Athletic sweatband across forehead
    s += `<rect x="${-headR - 3}" y="14" width="${(headR + 3) * 2}" height="17" rx="8" fill="${cap}" stroke="${softStroke(cap)}" stroke-width="2.2"/>`;
    s += `<rect x="${-headR - 2}" y="20" width="${(headR + 2) * 2}" height="5" fill="#fffaf0" opacity="0.9"/>`;
    } else if (c.headwear === "beanie") {
    const cap = c.cap || "#66462d";
    const capDark = shade(cap, -26);
    const capLight = shade(cap, 22);
    // Hair peeks beneath beanie
    s += `<path d="M-${headR} 14 L-${headR * 0.85} 28 L${headR * 0.85} 28 L${headR} 14 Z" fill="${c.hair}"/>`;
    // Knitted beanie dome
    s += `<path d="M-${headR + 3} 22 C-${headR + 2} ${headR * 1.56} ${headR + 2} ${headR * 1.56} ${headR + 3} 22 Z" fill="${cap}" stroke="${softStroke(cap)}" stroke-width="2.4"/>`;
    // Knit ribs
    for (let rx = -34; rx <= 34; rx += 17) {
      s += `<path d="M${rx} 24 Q${rx * 0.7} ${headR * 0.98} ${rx * 0.3} ${headR * 1.14}" stroke="${capDark}" stroke-width="2.2" fill="none" opacity="0.52"/>`;
    }
    // Folded ribbed cuff
    s += `<rect x="${-headR - 5}" y="16" width="${(headR + 5) * 2}" height="18" rx="9" fill="${capDark}" stroke="${softStroke(cap)}" stroke-width="2.2"/>`;
    // Rim highlight on beanie
    s += `<path d="M${rimDir * 10} ${headR * 1.12} Q${rimDir * (headR - 4)} ${headR * 0.85} ${rimDir * (headR + 1)} 30" stroke="${rimColor}" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="0.58"/>`;
  } else if (c.headwear === "backcap") {
    const cap = c.cap || "#233963";
    s += `<path d="M-${headR} 22 C-${headR} ${headR * 1.15} ${headR} ${headR * 1.15} ${headR} 22 Z" fill="${cap}" stroke="${softStroke(cap)}" stroke-width="2.4"/>`;
    s += `<path d="M-${headR + 2} 24 L-${headR + 30} 18 Q-${headR + 16} 12 -${headR + 2} 14 Z" fill="${shade(cap, -22)}" stroke="${softStroke(cap)}" stroke-width="2.2"/>`;
    s += `<rect x="-12" y="20" width="24" height="10" rx="5" fill="#e6c465"/>`;
  } else if (c.headwear === "flatcap" || c.headwear === "drivercap") {
    const cap = c.cap || "#565e6b";
    s += `<path d="M-${headR + 4} 24 Q0 ${headR * 1.18} ${headR + 8} 24 Z" fill="${cap}" stroke="${softStroke(cap)}" stroke-width="2.4"/>`;
    s += `<path d="M-${headR} 24 L${headR + 22} 18 Q${headR + 10} 12 -${headR} 18 Z" fill="${shade(cap, -24)}" stroke="${softStroke(cap)}" stroke-width="2.2"/>`;
  } else if (c.headwear === "hood") {
    const hc = c.cap || "#151a2e";
    s += `<path d="M-${headR + 10} -24 C-${headR + 14} ${headR * 1.15} -${headR * 0.3} ${headR * 1.38} 0 ${headR * 1.36} C${headR * 0.3} ${headR * 1.38} ${headR + 14} ${headR * 1.15} ${headR + 10} -24 Q0 -34 -${headR + 10} -24 Z" fill="${hc}" stroke="#2d3b66" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<path d="M-${headR * 0.72} -14 C-${headR * 0.72} ${headR * 0.85} ${headR * 0.72} ${headR * 0.85} ${headR * 0.72} -14 Q0 -26 -${headR * 0.72} -14 Z" fill="#0b0f1c"/>`;
  } else if (c.headwear === "bowler") {
    s += `<path d="M-${headR - 14} 24 L${headR + 14} 24" stroke="#1e2028" stroke-width="9" stroke-linecap="round"/>`;
    s += `<path d="M-${headR * 0.85} 26 C-${headR * 0.85} ${headR * 1.25} ${headR * 0.85} ${headR * 1.25} ${headR * 0.85} 26 Z" fill="#2c303a" stroke="#181a20" stroke-width="2.4"/>`;
  } else if (c.headwear === "headset") {
    s += `<path d="M-${headR + 3} 6 C-${headR + 4} ${headR * 1.22} ${headR + 4} ${headR * 1.22} ${headR + 3} 6" fill="none" stroke="#222733" stroke-width="5.5" stroke-linecap="round"/>`;
    s += `<rect x="${headR - 3}" y="-12" width="12" height="26" rx="6" fill="#2a3140" stroke="#14171f" stroke-width="2"/>`;
    s += `<rect x="-${headR + 9}" y="-12" width="12" height="26" rx="6" fill="#2a3140" stroke="#14171f" stroke-width="2"/>`;
    s += `<path d="M${headR + 2} -8 Q${headR - 6} -26 14 -25" fill="none" stroke="#222733" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="14" cy="-25" r="4" fill="#171a22"/>`;
  } else if (c.headwear === "partyhat") {
    const hc = c.cap || "#ff4e6a";
    s += `<polygon points="-${(headR * 0.62).toFixed(1)},${(headR * 0.80).toFixed(1)} 0,${(headR * 1.62).toFixed(1)} ${(headR * 0.62).toFixed(1)},${(headR * 0.80).toFixed(1)}" fill="${hc}" stroke="${softStroke(hc)}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += `<line x1="-${(headR * 0.40).toFixed(1)}" y1="${(headR * 1.06).toFixed(1)}" x2="${(headR * 0.40).toFixed(1)}" y2="${(headR * 1.06).toFixed(1)}" stroke="#ffd84a" stroke-width="5" stroke-linecap="round"/>`;
    s += `<line x1="-${(headR * 0.22).toFixed(1)}" y1="${(headR * 1.32).toFixed(1)}" x2="${(headR * 0.22).toFixed(1)}" y2="${(headR * 1.32).toFixed(1)}" stroke="#4fd1ff" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<circle cx="0" cy="${(headR * 1.68).toFixed(1)}" r="9" fill="#ffd84a" stroke="#b8860b" stroke-width="2"/>`;
  }

  if (c.hairStyle === "tuft") {
    s += `<path d="M-8 ${(headR * 0.94).toFixed(1)} Q-2 ${(headR * 1.38).toFixed(1)} 10 ${(headR * 1.24).toFixed(1)} Q4 ${(headR * 1.08).toFixed(1)} 8 ${(headR * 0.94).toFixed(1)} Z" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  if (c.darkCircles) {
    s += `<path d="M-24 -8 Q-15 -16 -6 -8" fill="none" stroke="#5a4768" stroke-width="3.2" stroke-linecap="round" opacity="0.58"/>`;
    s += `<path d="M6 -8 Q15 -16 24 -8" fill="none" stroke="#5a4768" stroke-width="3.2" stroke-linecap="round" opacity="0.58"/>`;
  }

    if (c.hairStyle === "bob") {
    s += '<path d="M-' + (headR + 6) + ' 14 C-' + (headR + 8) + ' -30 -' + (headR + 2) + ' -50 -' + (headR - 6) + ' -52 L-' + (headR - 12) + ' -46 C-' + (headR - 2) + ' -20 -' + (headR + 1) + ' 0 -' + (headR - 2) + ' -34 Z" fill="url(#' + id + '_hair)" stroke="' + softStroke(c.hair) + '" stroke-width="2"/>';
    s += '<path d="M' + (headR + 6) + ' 14 C' + (headR + 8) + ' -30 ' + (headR + 2) + ' -50 ' + (headR + 6) + ' -52 L' + (headR + 12) + ' -46 C' + (headR + 2) + ' -20 ' + (headR + 1) + ' 0 ' + (headR + 2) + ' -34 Z" fill="url(#' + id + '_hair)" stroke="' + softStroke(c.hair) + '" stroke-width="2"/>';
    s += '<path d="M-' + (headR * 0.7) + ' ' + (headR * 0.5) + ' Q-' + (headR * 0.1) + ' ' + (headR * 0.95) + ' ' + (headR * 0.75) + ' ' + (headR * 0.42) + '" stroke="' + shade(c.hair, 30) + '" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>';
  }
  if (c.hairStyle === "messy") {
    s += `<path d="M-30 ${headR * 1.02} L-22 ${headR * 1.42} L-10 ${headR * 1.12} L2 ${headR * 1.5} L12 ${headR * 1.1} L26 ${headR * 1.36} L34 ${headR * 0.98} Z" fill="url(#${id}_hair)" stroke="${softStroke(c.hair)}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }
  if (c.glitterChin) {
    for (const [gx, gy, gc] of [[-14, -40, "#ff7fc4"], [6, -44, "#ffd84a"], [18, -36, "#b48cff"], [-4, -48, "#7fe0ff"], [12, -47, "#ff7fc4"]]) {
      s += `<circle cx="${gx}" cy="${gy}" r="2.6" fill="${gc}" stroke="#ffffff" stroke-width="0.6"/>`;
    }
  }
  if (c.foreheadTie) {
    const fy0 = headR * 0.62;
    s += `<path d="M-${headR + 4} ${fy0 - 7} Q0 ${fy0 - 12} ${headR + 4} ${fy0 - 7} L${headR + 4} ${fy0 + 7} Q0 ${fy0 + 2} -${headR + 4} ${fy0 + 7} Z" fill="#b8323c" stroke="#5e141a" stroke-width="2"/>`;
    s += `<path d="M-9 ${fy0 + 8} L9 ${fy0 + 8} L7 ${fy0 - 9} L-7 ${fy0 - 9} Z" fill="#d23f4a" stroke="#5e141a" stroke-width="1.8"/>`;
    s += `<path d="M-6 ${fy0 + 8} Q-4 ${fy0 + 22} -12 ${fy0 + 34} L2 ${fy0 + 38} Q10 ${fy0 + 24} 6 ${fy0 + 8} Z" fill="#c93a44" stroke="#5e141a" stroke-width="1.8" stroke-linejoin="round"/>`;
  }

  s += `</g>`; // end head

  // ---------- FRONT ARM (drawn over torso) ----------
  s += drawArm(1, rArm, true, rProp, rBend, rHand);

  s += `</g></g>`; // end lean & root character group
  return s;
}

export function character(who, opts = {}) {
  if (isExtra(who)) return extraCharacter(who, opts);
  const spec = CAST[who] || CAST.arthur;
  return renderCharacterV2(who, spec, opts);
}
