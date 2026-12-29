import { M, FLOOR, px, yAt, ADULT_PX } from "./scale.js";
// sets.js — Studio Engine v2.0 Multi-Plane Parallax Sets, Volumetric Lighting & Prop Cutaways.
// Backwards-compatible with drawSet(sc, t, p, gt) AND exports drawSetLayers(sc, t, p, gt)
// for true multi-plane parallax + automatic close-up DOF blur + scene-matched rim lighting!

const W = 1080, H = 1920;
const SOFT = "#242230";
export function rnd(i, s = 1) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }

export const SKY = {
  predayn:   ["#111936", "#233663", "#4b628f", "#8a9ab8"],
  dawn:      ["#2d4270", "#7c6d99", "#e09b88", "#fbd9a8"],
  morning:   ["#4b86c7", "#88bbe6", "#cde4f7", "#f2f6fb"],
  day:       ["#4287cc", "#84bde8", "#c5e2f7", "#ebf5fc"],
  overcast:  ["#586375", "#7f8a99", "#aeb7c2", "#d4dae0"],
  dusk:      ["#1f2454", "#6e4678", "#d4736c", "#f5b06e"],
  evening:   ["#131c3d", "#2c3a6e", "#5b5882", "#8e7b99"],
  storm:     ["#141926", "#232a38", "#394252", "#525c6e"],
  night:     ["#081026", "#111f42", "#1e325e", "#2d4473"],
  rainnight: ["#0a1122", "#16233d", "#253654", "#354866"],
  sunrise:   ["#355b99", "#9e7aa1", "#edaa7e", "#ffe5a8"],
  gold:      ["#c97b3e", "#e8a856", "#f7ce7e", "#fff1c7"],
};

export function sceneLight(tm) {
  if (tm === "predayn" || tm === "night" || tm === "rainnight" || tm === "evening") {
    return { rimColor: "#a8d4ff", rimDir: 1, grade: "#1a2b5c", gradeOp: 0.08, dark: true };
  }
  if (tm === "dawn" || tm === "sunrise" || tm === "dusk") {
    return { rimColor: "#ffd494", rimDir: 1, grade: "#ff9b54", gradeOp: 0.07, dark: false };
  }
  if (tm === "gold") {
    return { rimColor: "#ffe39e", rimDir: 1, grade: "#ffb84d", gradeOp: 0.09, dark: false };
  }
  return { rimColor: "#fff4d9", rimDir: 1, grade: "#ffd99c", gradeOp: 0.04, dark: false };
}

export function setDefs() {
  let d = "";
  for (const [k, v] of Object.entries(SKY)) {
    const stops = v.map((c, i) => `<stop offset="${(i / (v.length - 1) * 100).toFixed(1)}%" stop-color="${c}"/>`).join("");
    d += `<linearGradient id="xsky_${k}" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>`;
  }
  // Studio gradients & filters
  d += `
    <linearGradient id="xwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9e6d43"/><stop offset="100%" stop-color="#694124"/></linearGradient>
    <linearGradient id="xpaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbf3df"/><stop offset="100%" stop-color="#ebdcba"/></linearGradient>
    <linearGradient id="xnews" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ede3cf"/><stop offset="100%" stop-color="#d6c6a7"/></linearGradient>
    <linearGradient id="xgym" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2d6a0"/><stop offset="100%" stop-color="#d6b076"/></linearGradient>
    <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#dce7f5"/><stop offset="45%" stop-color="#c2d3ea"/><stop offset="100%" stop-color="#9eb4d4"/></linearGradient>
    <linearGradient id="snowGroundNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8da5c9"/><stop offset="50%" stop-color="#6c84ab"/><stop offset="100%" stop-color="#4e648a"/></linearGradient>
    <linearGradient id="busYellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd54f"/><stop offset="55%" stop-color="#f5b82e"/><stop offset="100%" stop-color="#d4911a"/></linearGradient>
    <linearGradient id="busGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e3f4ff" stop-opacity="0.9"/><stop offset="55%" stop-color="#a6cce6" stop-opacity="0.82"/><stop offset="100%" stop-color="#7ca6c7" stop-opacity="0.88"/></linearGradient>
    <linearGradient id="busWallDawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#46586e"/><stop offset="35%" stop-color="#8c9fae"/><stop offset="100%" stop-color="#6d7f91"/></linearGradient>
    <linearGradient id="busWallGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7a5e42"/><stop offset="40%" stop-color="#e8cca0"/><stop offset="100%" stop-color="#cca876"/></linearGradient>
    <linearGradient id="busSeatGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3c6b54"/><stop offset="100%" stop-color="#224233"/></linearGradient>
    <linearGradient id="busFloorGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#343b47"/><stop offset="100%" stop-color="#1f242e"/></linearGradient>
    <linearGradient id="volLamp" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#ffe79e" stop-opacity="0.48"/><stop offset="65%" stop-color="#ffd275" stop-opacity="0.14"/><stop offset="100%" stop-color="#ffd275" stop-opacity="0"/></linearGradient>
    <linearGradient id="volHeadlight" x1="0" y1="0.5" x2="1" y2="0.5"><stop offset="0%" stop-color="#fff4c4" stop-opacity="0.62"/><stop offset="60%" stop-color="#ffe89c" stop-opacity="0.18"/><stop offset="100%" stop-color="#ffe89c" stop-opacity="0"/></linearGradient>
    <radialGradient id="winGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd678" stop-opacity="0.68"/><stop offset="55%" stop-color="#ffba52" stop-opacity="0.22"/><stop offset="100%" stop-color="#ffba52" stop-opacity="0"/></radialGradient>
    <radialGradient id="horizonGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffe9b8" stop-opacity="0.72"/><stop offset="55%" stop-color="#f7b277" stop-opacity="0.25"/><stop offset="100%" stop-color="#f7b277" stop-opacity="0"/></radialGradient>
    <radialGradient id="vignetteV2" cx="50%" cy="48%" r="68%"><stop offset="55%" stop-color="#0a0e1a" stop-opacity="0"/><stop offset="100%" stop-color="#080c17" stop-opacity="0.52"/></radialGradient>
    ${v26Defs()}
    <filter id="dofBlur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4.8"/></filter>
    <filter id="dofBlurSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.6"/></filter>
    <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="filmGrain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
      <feColorMatrix type="saturate" values="0" in="n" result="g"/>
      <feComponentTransfer in="g"><feFuncA type="linear" slope="0.065"/></feComponentTransfer>
    </filter>
  `;
  return d;
}

const isDark = (tm) => ["night", "rainnight", "storm", "evening", "predayn"].includes(tm);

function stars(t) {
  let s = "";
  for (let i = 0; i < 65; i++) {
    const cx = (rnd(i, 3) * W).toFixed(1);
    const cy = (rnd(i, 8) * 680).toFixed(1);
    const r = (1.1 + rnd(i, 2) * 2.2).toFixed(1);
    const op = (0.3 + 0.65 * Math.abs(Math.sin(t * (1.1 + rnd(i, 5)) + i))).toFixed(2);
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#eef5ff" opacity="${op}"/>`;
  }
  return s;
}

function skyLayer(tm, t) {
  const key = SKY[tm] ? tm : "morning";
  let s = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="url(#xsky_${key})"/>`;
  if (["night", "rainnight", "evening", "predayn"].includes(tm)) s += stars(t);
  if (tm === "night" || tm === "rainnight" || tm === "predayn") {
    s += `<circle cx="840" cy="270" r="170" fill="#a8c9ff" opacity="0.12"/>`;
    s += `<circle cx="840" cy="270" r="54" fill="#f5f1de"/>`;
    s += `<circle cx="822" cy="258" r="11" fill="#dcd6be" opacity="0.7"/><circle cx="858" cy="284" r="7" fill="#dcd6be" opacity="0.6"/>`;
  }
  if (tm === "sunrise" || tm === "dawn" || tm === "gold") {
    const sy = tm === "dawn" ? 960 : 880;
    s += `<circle cx="540" cy="${sy}" r="580" fill="url(#horizonGlow)"/>`;
    s += `<circle cx="540" cy="${sy}" r="96" fill="#fff6d6" opacity="0.88"/>`;
  }
  // Soft drifting clouds
  const cloudCol = isDark(tm) ? "#3b4e78" : (tm === "dawn" || tm === "gold" ? "#ffe3c4" : "#ffffff");
  const cloudOp = isDark(tm) ? 0.22 : 0.34;
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * (6 + i * 2)) % 1560) - 240;
    const cy = 220 + i * 95;
    s += `<g opacity="${cloudOp}"><ellipse cx="${cx}" cy="${cy}" rx="180" ry="36" fill="${cloudCol}"/><ellipse cx="${cx + 70}" cy="${cy - 18}" rx="110" ry="30" fill="${cloudCol}"/></g>`;
  }
  return s;
}

function mountainHills(tm, y) {
  const dark = isDark(tm);
  const cFar = dark ? "#182547" : (tm === "dawn" ? "#6d6f96" : "#6c879e");
  const cMid = dark ? "#203057" : (tm === "dawn" ? "#565e82" : "#517078");
  const haze = dark ? "#4a6494" : (tm === "dawn" ? "#f5be9a" : "#d8eaf7");
  let s = `<path d="M-240 ${y + 80} Q120 ${y - 210} 480 ${y - 50} T1320 ${y - 140} L1320 ${y + 520} L-240 ${y + 520} Z" fill="${cFar}"/>`;
  // Soft atmospheric mist band between far & mid hills
  s += `<rect x="-240" y="${y - 80}" width="${W + 480}" height="240" fill="${haze}" opacity="0.16"/>`;
  s += `<path d="M-240 ${y + 170} Q260 ${y - 60} 640 ${y + 60} T1320 ${y + 10} L1320 ${y + 520} L-240 ${y + 520} Z" fill="${cMid}"/>`;
  return s;
}

// Multi-tiered illustrated pine tree (not a single flat triangle!)
function illustratedPine(x, y, h, col, snowCol) {
  const w = h * 0.42;
  let s = `<rect x="${x - w * 0.09}" y="${y - h * 0.16}" width="${w * 0.18}" height="${h * 0.18}" rx="3" fill="#3a2a24"/>`;
  // 3 organic scalloped tiers
  for (let tier = 0; tier < 3; tier++) {
    const ty = y - h * (0.14 + tier * 0.25);
    const tw = w * (1 - tier * 0.22);
    const th = h * (0.42 - tier * 0.05);
    s += `<path d="M${x} ${ty - th} Q${x + tw * 0.35} ${ty - th * 0.35} ${x + tw} ${ty} Q${x} ${ty + 10} ${x - tw} ${ty} Q${x - tw * 0.35} ${ty - th * 0.35} ${x} ${ty - th} Z" fill="${col}"/>`;
    // Subtle snow dusting on upper boughs
    if (snowCol) {
      s += `<path d="M${x} ${ty - th} Q${x + tw * 0.22} ${ty - th * 0.58} ${x + tw * 0.52} ${ty - th * 0.42} Q${x} ${ty - th * 0.5} ${x - tw * 0.52} ${ty - th * 0.42} Q${x - tw * 0.22} ${ty - th * 0.58} ${x} ${ty - th} Z" fill="${snowCol}" opacity="0.72"/>`;
    }
  }
  return s;
}

function pinesLayer(y, n, seed, tm) {
  const dark = isDark(tm);
  const col = dark ? "#16293d" : (tm === "dawn" ? "#2e4254" : "#254a42");
  const snowCol = dark ? "#8aa6cc" : "#e8f1fa";
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = rnd(i, seed) * (W + 260) - 130;
    const py = y + rnd(i, seed + 1) * 55;
    const h = 155 + rnd(i, seed + 2) * 105;
    s += illustratedPine(x, py, h, col, snowCol);
  }
  return s;
}

function cozyHouse(x, y, w, h, tm, wallCol, roofCol = "#3b2c3b") {
  const dark = isDark(tm);
  const lit = dark || tm === "dawn";
  let s = `<g>`;
  // Chimney with soft smoke wisp
  s += `<rect x="${x + w * 0.72}" y="${y - h - h * 0.34}" width="34" height="${h * 0.32}" rx="3" fill="#4f3b3b"/>`;
  // Main walls with subtle side shadow
  s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="4" fill="${wallCol}"/>`;
  s += `<rect x="${x}" y="${y - h}" width="${w * 0.24}" height="${h}" fill="#0f1426" opacity="0.22"/>`;
  // Pitched roof + snow overhang
  s += `<path d="M${x - 26} ${y - h + 6} L${x + w / 2} ${y - h - h * 0.38} L${x + w + 26} ${y - h + 6} Z" fill="${roofCol}"/>`;
  s += `<path d="M${x - 24} ${y - h + 6} L${x + w / 2} ${y - h - h * 0.38} L${x + w + 24} ${y - h + 6} L${x + w + 14} ${y - h + 16} L${x + w / 2} ${y - h - h * 0.28} L${x - 14} ${y - h + 16} Z" fill="${dark ? "#9cb5d6" : "#edf4fc"}" opacity="0.88"/>`;
  // Glowing multi-pane windows with radial spill
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const wx = x + w * (0.26 + c * 0.48) - 24;
      const wy = y - h + 46 + r * 96;
      if (lit) s += `<circle cx="${wx + 24}" cy="${wy + 32}" r="76" fill="url(#winGlow)" opacity="0.65"/>`;
      s += `<rect x="${wx}" y="${wy}" width="48" height="62" rx="5" fill="${lit ? "#ffd370" : "#8fb3d4"}" stroke="#2c2633" stroke-width="3"/>`;
      s += `<path d="M${wx + 24} ${wy} L${wx + 24} ${wy + 62} M${wx} ${wy + 31} L${wx + 48} ${wy + 31}" stroke="#2c2633" stroke-width="2.6"/>`;
    }
  }
  s += `</g>`;
  return s;
}

function streetLamp(x, y, h, on) {
  let s = `<g>`;
  s += `<rect x="${x - 6}" y="${y - h}" width="12" height="${h}" rx="4" fill="#232938"/>`;
  s += `<ellipse cx="${x}" cy="${y}" rx="20" ry="6" fill="#181d29"/>`;
  if (on) {
    // Volumetric warm light cone spilling onto snow!
    s += `<path d="M${x - 22} ${y - h - 18} L${x + 22} ${y - h - 18} L${x + 190} ${y + 40} L${x - 190} ${y + 40} Z" fill="url(#volLamp)"/>`;
    s += `<circle cx="${x}" cy="${y - h - 22}" r="110" fill="url(#winGlow)" opacity="0.85"/>`;
  }
  s += `<path d="M${x - 22} ${y - h - 46} L${x + 22} ${y - h - 46} L${x + 14} ${y - h} L${x - 14} ${y - h} Z" fill="${on ? "#fff0b3" : "#4a5268"}" stroke="#1c202b" stroke-width="3"/>`;
  s += `<path d="M${x - 28} ${y - h - 46} L${x} ${y - h - 68} L${x + 28} ${y - h - 46} Z" fill="#1e2330"/>`;
  s += `</g>`;
  return s;
}

// ---------- Studio Yellow School Bus ----------
function studioBus(x, y, t, moving, dark) {
  const bob = moving ? Math.sin(t * 20) * 3 : Math.sin(t * 4.5) * 1.1;
  let s = `<g transform="translate(${x.toFixed(1)} ${(y + bob).toFixed(1)})">`;
  // Ground under-shadow
  s += `<ellipse cx="445" cy="-24" rx="465" ry="30" fill="#0d1424" opacity="0.42"/>`;
  // Volumetric headlight cone cutting forward!
  s += `<path d="M892 -162 L1340 -260 L1340 -20 L892 -128 Z" fill="url(#volHeadlight)" opacity="${dark ? 0.95 : 0.55}"/>`;
  // Bus body with metallic yellow gradient
  s += `<path d="M0 -340 Q0 -384 48 -384 L748 -384 Q812 -384 844 -310 L886 -246 Q906 -222 906 -178 L906 -112 Q906 -94 888 -94 L18 -94 Q0 -94 0 -112 Z" fill="url(#busYellow)" stroke="#7a5112" stroke-width="3.2" stroke-linejoin="round"/>`;
  // Glossy roof highlight stripe
  s += `<path d="M52 -374 L740 -374" stroke="#fff2b2" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
  // Iconic black rub rails
  s += `<rect x="4" y="-212" width="896" height="14" rx="3" fill="#23252e"/>`;
  s += `<rect x="4" y="-134" width="896" height="10" rx="2" fill="#23252e" opacity="0.85"/>`;
  // Windows with warm interior glow + diagonal glass reflections
  for (let i = 0; i < 5; i++) {
    const wx = 44 + i * 134;
    s += `<rect x="${wx}" y="-348" width="112" height="114" rx="12" fill="url(#busGlass)" stroke="#3d3830" stroke-width="3.5"/>`;
    // Subtle warm interior tint
    s += `<rect x="${wx + 4}" y="-344" width="104" height="106" rx="9" fill="#ffe6a8" opacity="0.24"/>`;
    // Diagonal specular streak
    s += `<path d="M${wx + 16} -244 L${wx + 48} -340 L${wx + 66} -340 L${wx + 34} -244 Z" fill="#ffffff" opacity="0.34"/>`;
  }
  // Windshield
  s += `<path d="M724 -348 L792 -348 L846 -234 L724 -234 Z" fill="url(#busGlass)" stroke="#3d3830" stroke-width="3.5" stroke-linejoin="round"/>`;
  // Lettering cleanly positioned on body beltline (never obscured by windows!)
  s += `<text x="390" y="-164" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" letter-spacing="3" fill="#1e2028">RIVERBEND SCHOOLS</text>`;
  // Wheels with rims & tread depth
  const spin = moving ? t * 520 : 0;
  for (const wx of [185, 725]) {
    s += `<circle cx="${wx}" cy="-94" r="68" fill="#1b1d24"/>`;
    s += `<circle cx="${wx}" cy="-94" r="54" fill="#2a2e38"/>`;
    s += `<circle cx="${wx}" cy="-94" r="30" fill="#aeb8c9" stroke="#454d5c" stroke-width="3"/>`;
    s += `<path d="M${wx} -120 L${wx} -68 M${wx - 26} -94 L${wx + 26} -94" stroke="#535c6e" stroke-width="4" transform="rotate(${spin} ${wx} -94)"/>`;
    s += `<circle cx="${wx}" cy="-94" r="9" fill="#3a404d"/>`;
  }
  // Glowing headlight & amber roof marker
  s += `<rect x="880" y="-168" width="26" height="34" rx="8" fill="#fff8d6" stroke="#856522" stroke-width="2.2"/>`;
  s += `<circle cx="776" cy="-372" r="7" fill="#ff9f2e"/>`;
  s += `</g>`;
  return s;
}

// ---------- Ambient Particles (Depth-Layered Snow or Floating Dust Motes) ----------
export function ambientParticles(mode, t) {
  let s = "";
  if (mode === "snow") {
    for (let i = 0; i < 42; i++) {
      const layer = i % 3; // 0 far, 1 mid, 2 foreground bokeh
      const speed = layer === 0 ? 55 : layer === 1 ? 95 : 145;
      const x = ((rnd(i, 11) * (W + 200) + Math.sin(t * 1.4 + i) * (18 + layer * 14) + t * (16 + layer * 10)) % (W + 200)) - 100;
      const y = ((rnd(i, 17) * H + t * speed) % (H + 100)) - 50;
      const r = layer === 0 ? 2.2 : layer === 1 ? 4.2 : 8.5;
      const op = layer === 0 ? 0.35 : layer === 1 ? 0.62 : 0.28;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#f0f7ff" opacity="${op}"${layer === 2 ? ' filter="url(#dofBlurSoft)"' : ""}/>`;
    }
  } else if (mode === "motes") {
    for (let i = 0; i < 26; i++) {
      const x = rnd(i, 23) * W + Math.sin(t * 0.7 + i * 1.7) * 28;
      const y = 380 + rnd(i, 29) * 1100 + Math.cos(t * 0.55 + i) * 22;
      const r = 2 + rnd(i, 31) * 3.8;
      const op = (0.16 + 0.34 * Math.abs(Math.sin(t * 1.2 + i))).toFixed(2);
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffe9a8" opacity="${op}"/>`;
    }
  }
  return s;
}

// ---------- Multi-Plane Set Builders ----------
function buildBusStop(tm, t, sc) {
  const dark = isDark(tm);
  const far = skyLayer(tm, t) + mountainHills(tm, 760) + pinesLayer(830, 10, 5, tm);
  let mid = "";
  mid += cozyHouse(-50, 1100, 270, 310, tm, dark ? "#303a5c" : "#6f647d", "#33283d");
  mid += cozyHouse(860, 1100, 270, 330, tm, dark ? "#363354" : "#7c606b", "#3a2936");
  // Ground snow bank + paved curb
  mid += `<rect x="-240" y="1140" width="${W + 480}" height="120" fill="${dark ? "#354159" : "#6e7a8c"}"/>`;
  mid += `<path d="M-240 1245 Q280 1228 620 1246 T1320 1238 L1320 2120 L-240 2120 Z" fill="url(#${dark ? "snowGroundNight" : "snowGround"})"/>`;
  // Streetlamp on left casting warm cone!
  mid += streetLamp(130, 1265, 360, dark || tm === "dawn");
  // Bus stop sign on right with snow cap
  mid += `<g transform="translate(946 0)">
    <rect x="-6" y="750" width="12" height="520" rx="4" fill="#3a4252"/>
    <ellipse cx="0" cy="1270" rx="22" ry="6" fill="#182030" opacity="0.32"/>
    <rect x="-74" y="704" width="148" height="114" rx="14" fill="#1e5e5c" stroke="#d8e6e4" stroke-width="4"/>
    <path d="M-70 706 Q0 694 70 706 Q56 716 0 714 Q-56 716 -70 706 Z" fill="#eef6ff"/>
    <text x="0" y="756" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="34" fill="#ffffff">BUS</text>
    <text x="0" y="798" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="34" fill="#ffd23f">STOP</text>
  </g>`;
  const bx = sc.busX ?? -30;
  mid += studioBus(bx, 1295, t, !!sc.busDrive, dark);
  // Subtle frost sparkles on foreground snow
  for (let i = 0; i < 24; i++) {
    const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.2 + i));
    mid += `<circle cx="${(rnd(i, 9) * 1080).toFixed(1)}" cy="${(1290 + rnd(i, 6) * 440).toFixed(1)}" r="2.6" fill="#ffffff" opacity="${(tw * 0.75).toFixed(2)}"/>`;
  }
  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}

function buildBusInterior(tm, t, sc) {
  const gold = tm === "gold" || tm === "morning";
  const F = FLOOR.bus_int;
  const Y = (m) => yAt(F, m);
  const ceilY = Y(M.busCeiling);          // realistic ceiling line where the far wall meets the roof
  const winTop = Y(M.windowTop);
  const winSill = Y(M.windowSill);
  const backTop = Y(M.seatBackTop);
  const cushTop = Y(M.seatCushion);
  const VPX = 540;

  const wallTop = gold ? "#8a6a48" : "#4a5b70";
  const wallBot = gold ? "#c9a677" : "#7d8fa3";
  const ceilCol = gold ? "#6e5438" : "#33404f";
  const ceilCol2 = gold ? "#8a6c4a" : "#435264";
  const frame = gold ? "#3e2f22" : "#1f2a38";
  const seatCol = "#35624c", seatDark = "#1f3d2f", seatLite = "#4f8468";

  // ---------- FAR: Small-town winter townscape passing outside the windows ----------
  let far = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#xsky_${gold ? "gold" : "dawn"})"/>`;
  const hz = winSill - 26;
  far += `<path d="M-300 ${hz - 70} Q200 ${hz - 170} 620 ${hz - 90} T1400 ${hz - 120} L1400 ${F} L-300 ${F} Z" fill="${gold ? "#b9b48f" : "#7d8aa6"}"/>`;
  // distant houses (slow parallax)
  const s1 = (t * 38) % 520;
  for (let i = -1; i < 4; i++) {
    const hx = i * 520 - s1;
    far += `<g opacity="0.92"><rect x="${hx}" y="${hz - 120}" width="120" height="96" fill="${gold ? "#8d6f62" : "#4b4a6a"}"/><path d="M${hx - 12} ${hz - 120} L${hx + 60} ${hz - 172} L${hx + 132} ${hz - 120} Z" fill="${gold ? "#efe6dc" : "#c9d6ea"}"/><rect x="${hx + 24} " y="${hz - 96}" width="26" height="30" fill="#ffd98a" opacity="0.9"/><rect x="${hx + 72}" y="${hz - 96}" width="26" height="30" fill="#ffd98a" opacity="0.75"/></g>`;
  }
  // mid pines (faster)
  const s2 = (t * 95) % 300;
  for (let i = -1; i < 7; i++) {
    const px = i * 300 - s2;
    far += illustratedPine(px, hz + 6, 150 + (i % 2) * 40, gold ? "#345c4c" : "#273b54", "#edf5ff");
  }
  // passing street lamps (nearest, fastest)
  const s3 = (t * 170) % 640;
  for (let i = -1; i < 4; i++) {
    const lx = i * 640 - s3 + 200;
    far += `<rect x="${lx - 4}" y="${hz - 230}" width="8" height="236" fill="#232938"/><path d="M${lx - 16} ${hz - 232} L${lx + 16} ${hz - 232} L${lx + 10} ${hz - 262} L${lx - 10} ${hz - 262} Z" fill="#ffe9a6"/><circle cx="${lx}" cy="${hz - 246}" r="46" fill="url(#winGlow)" opacity="0.7"/>`;
  }
  far += `<rect x="-300" y="${hz}" width="${W + 600}" height="${F - hz + 10}" fill="${gold ? "#e9e2cf" : "#b9c8de"}"/>`;

  // ---------- MID: cabin ----------
  let mid = "";
  const nWin = 4, ww = 330, gap = 36;
  const startX = VPX - (nWin * ww + (nWin - 1) * gap) / 2;
  // Far wall (below ceiling line) with warm-key / cool-fill gradient
  let holes = "";
  for (let i = 0; i < nWin; i++) {
    const wx = startX + i * (ww + gap);
    holes += `M${wx + 10} ${winTop} H${wx + ww - 10} Q${wx + ww} ${winTop} ${wx + ww} ${winTop + 10} V${winSill - 10} Q${wx + ww} ${winSill} ${wx + ww - 10} ${winSill} H${wx + 10} Q${wx} ${winSill} ${wx} ${winSill - 10} V${winTop + 10} Q${wx} ${winTop} ${wx + 10} ${winTop} Z `;;
  }
  mid += `<path fill-rule="evenodd" d="M-300 ${ceilY - 140} H${W + 300} V${F} H-300 Z ${holes}" fill="url(#${gold ? "busWallGold" : "busWallDawn"})"/>`;;
  // Ceiling plane in perspective: near edge at top of frame, far edge = ceiling line.
  mid += `<path d="M-300 -300 L${W + 300} -300 L${W + 300} ${ceilY - 150} Q${VPX} ${ceilY + 26} -300 ${ceilY - 150} Z" fill="${ceilCol}"/>`;
  // curved roof ribs converging toward the vanishing direction
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    const yy = -120 + Math.pow(k, 1.6) * (ceilY - 150 + 120);
    const sag = 18 + k * 70;
    const inset = (1 - k) * 0;
    mid += `<path d="M-300 ${yy} Q${VPX} ${yy + sag} ${W + 300} ${yy}" stroke="${ceilCol2}" stroke-width="${5 + k * 5}" fill="none" opacity="0.85"/>`;
  }
  // longitudinal ceiling panel seams converging to VP
  for (const ex of [-260, 60, 1020, 1340]) {
    mid += `<line x1="${ex}" y1="-300" x2="${VPX + (ex - VPX) * 0.42}" y2="${ceilY - 10}" stroke="${ceilCol2}" stroke-width="3" opacity="0.55"/>`;
  }
  // overhead grab rails with hanging straps (left & right of aisle), in perspective
  for (const side of [-1, 1]) {
    const nearX = VPX + side * 470, farX = VPX + side * 200;
    const nearY = 150, farY = ceilY - 34;
    mid += `<line x1="${nearX}" y1="${nearY}" x2="${farX}" y2="${farY}" stroke="#c9d2dc" stroke-width="9" stroke-linecap="round"/>`;
    mid += `<line x1="${nearX - 2}" y1="${nearY - 3}" x2="${farX - 2}" y2="${farY - 3}" stroke="#f4f7fa" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
    for (let j = 0; j < 3; j++) {
      const k = 0.18 + j * 0.3;
      const sx = nearX + (farX - nearX) * k, sy = nearY + (farY - nearY) * k;
      const len = 70 * (1 - k * 0.55);
      const sw = Math.sin(t * 3 + j + side) * 4;
      mid += `<line x1="${sx}" y1="${sy}" x2="${sx + sw}" y2="${sy + len}" stroke="#8d99a8" stroke-width="4"/>`;
      mid += `<circle cx="${sx + sw}" cy="${sy + len + 12}" r="${15 * (1 - k * 0.5)}" fill="none" stroke="#e0b24a" stroke-width="5"/>`;
    }
  }
  // warm dome lights along the ceiling centre with soft bloom
  for (let j = 0; j < 3; j++) {
    const k = j / 2;
    const ly = 40 + k * (ceilY - 120);
    const rx = 70 - k * 34, ry = 16 - k * 8;
    mid += `<ellipse cx="${VPX}" cy="${ly}" rx="${rx * 2.6}" ry="${ry * 4}" fill="url(#winGlow)" opacity="${gold ? 0.55 : 0.42}"/>`;
    mid += `<ellipse cx="${VPX}" cy="${ly}" rx="${rx}" ry="${ry}" fill="#fff3c4" stroke="${ceilCol2}" stroke-width="3"/>`;
  }
  // ceiling-to-wall cove shadow (ambient occlusion)
  mid += `<path d="M-300 ${ceilY - 150} Q${VPX} ${ceilY + 26} ${W + 300} ${ceilY - 150} L${W + 300} ${ceilY - 120} Q${VPX} ${ceilY + 56} -300 ${ceilY - 120} Z" fill="#0e1420" opacity="0.22"/>`;

  // Side windows along the far wall: sill at 0.48H, top at 0.96H
  for (let i = 0; i < nWin; i++) {
    const wx = startX + i * (ww + gap);
    mid += `<rect x="${wx - 10}" y="${winTop - 10}" width="${ww + 20}" height="${winSill - winTop + 20}" rx="18" fill="none" stroke="${frame}" stroke-width="12"/>`;
    mid += `<rect x="${wx}" y="${winTop}" width="${ww}" height="${winSill - winTop}" rx="10" fill="none" stroke="${gold ? "#6b543c" : "#3b4a5c"}" stroke-width="4"/>`;
    // glass sheen
    mid += `<path d="M${wx + 26} ${winSill - 6} L${wx + 110} ${winTop + 6} L${wx + 150} ${winTop + 6} L${wx + 66} ${winSill - 6} Z" fill="#ffffff" opacity="0.13"/>`;
    // frosted corners
    mid += `<path d="M${wx} ${winSill} L${wx} ${winSill - 34} Q${wx + 30} ${winSill - 20} ${wx + 60} ${winSill} Z" fill="#eaf4ff" opacity="0.28"/>`;
    mid += `<path d="M${wx + ww} ${winSill} L${wx + ww} ${winSill - 30} Q${wx + ww - 30} ${winSill - 18} ${wx + ww - 56} ${winSill} Z" fill="#eaf4ff" opacity="0.24"/>`;
  }
  // We need window interiors transparent: punch holes by redrawing far? Instead draw windows as clip: simpler to draw far clipped into window rects.
  // Window sill ledge
  mid += `<rect x="-300" y="${winSill}" width="${W + 600}" height="16" fill="${frame}"/>`;
  mid += `<rect x="-300" y="${winSill + 16}" width="${W + 600}" height="5" fill="#0d131c" opacity="0.35"/>`;
  // lower wall panel line + heater strip
  const heatTop = Y(0.30);
  mid += `<rect x="-300" y="${heatTop}" width="${W + 600}" height="4" fill="#0d131c" opacity="0.18"/>`;

  // Floor in 1-point perspective (planks converging to VP at horizon ~ window middle)
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H - F + 300}" fill="url(#busFloorGrad)"/>`;
  const vpy = (winTop + winSill) / 2;
  for (let i = -6; i <= 6; i++) {
    const bx = VPX + i * 190;
    mid += `<line x1="${VPX + (bx - VPX) * 0.18}" y1="${F}" x2="${bx}" y2="${H + 200}" stroke="#485263" stroke-width="3" opacity="0.38"/>`;
  }
  for (let i = 1; i < 7; i++) {
    const yy = F + Math.pow(i, 1.7) * 16;
    mid += `<line x1="-300" y1="${yy}" x2="${W + 300}" y2="${yy}" stroke="#485263" stroke-width="3" opacity="0.34"/>`;
  }
  // aisle runner strip
  mid += `<path d="M${VPX - 70} ${F} L${VPX + 70} ${F} L${VPX + 150} ${H} L${VPX - 150} ${H} Z" fill="#3d4656" opacity="0.35"/>`;

  // Bench seat behind the actors: backrest top at seated mid-shoulder (0.62H), cushion top 0.26H
  const bx0 = 150, bx1 = 930;
  mid += `<ellipse cx="${(bx0 + bx1) / 2}" cy="${F + 6}" rx="${(bx1 - bx0) / 2 + 20}" ry="16" fill="#070a12" opacity="0.42"/>`;
  // backrest
  mid += `<rect x="${bx0}" y="${backTop}" width="${bx1 - bx0}" height="${cushTop - backTop + 30}" rx="26" fill="url(#busSeatGrad)" stroke="${seatDark}" stroke-width="3.5"/>`;
  mid += `<rect x="${bx0 + 16}" y="${backTop + 12}" width="${bx1 - bx0 - 32}" height="18" rx="9" fill="${seatLite}" opacity="0.38"/>`;
  // vertical stitching
  for (let sx = bx0 + 130; sx < bx1 - 60; sx += 130) {
    mid += `<line x1="${sx}" y1="${backTop + 40}" x2="${sx}" y2="${cushTop - 6}" stroke="${seatDark}" stroke-width="2.5" opacity="0.55"/>`;
  }
  // metal grab bar along the top of the backrest
  mid += `<path d="M${bx0 + 40} ${backTop + 2} L${bx0 + 40} ${backTop - 16} L${bx1 - 40} ${backTop - 16} L${bx1 - 40} ${backTop + 2}" stroke="#b9c3cf" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  mid += `<path d="M${bx0 + 44} ${backTop - 18} L${bx1 - 44} ${backTop - 18}" stroke="#f1f5f9" stroke-width="2" opacity="0.7"/>`;
  // cushion (front face + top)
  mid += `<rect x="${bx0 - 16}" y="${cushTop}" width="${bx1 - bx0 + 32}" height="${F - 44 - cushTop}" rx="14" fill="#2c5240" stroke="${seatDark}" stroke-width="3.2"/>`;
  mid += `<rect x="${bx0 - 16}" y="${cushTop}" width="${bx1 - bx0 + 32}" height="16" rx="8" fill="${seatLite}" opacity="0.45"/>`;
  // AO under cushion
  mid += `<rect x="${bx0 - 10}" y="${F - 50}" width="${bx1 - bx0 + 20}" height="10" fill="#070a12" opacity="0.35"/>`;
  // legs
  mid += `<rect x="${bx0 + 30}" y="${F - 46}" width="18" height="46" fill="#242a33"/>`;
  mid += `<rect x="${bx1 - 48}" y="${F - 46}" width="18" height="46" fill="#242a33"/>`;

  // ---------- FORE: soft blurred foreground seat-back edge + window frost ----------
  let fore = "";
  fore += `<g filter="url(#dofBlur)" opacity="0.82">
    <path d="M-160 1640 Q-60 1560 120 1570 Q250 1580 270 1700 L290 2200 L-160 2200 Z" fill="#17301f"/>
    <path d="M1240 1640 Q1140 1560 960 1570 Q830 1580 810 1700 L790 2200 L1240 2200 Z" fill="#17301f"/>
    <path d="M-150 1646 Q-50 1572 116 1582" stroke="#3f6e55" stroke-width="8" fill="none" opacity="0.6"/>
  </g>`;
  return { far, mid, fore, particles: ambientParticles("motes", t), windows: { startX, nWin, ww, gap, winTop, winSill } };
}

// ---------- Dramatic Full-Frame Prop Insert Cutaway ----------
function buildPropInsert(propName, t, p) {
  let mid = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="url(#busFloorGrad)"/>`;
  // Ribbed bus floor planks with warm side light
  for (let i = 0; i < 14; i++) {
    mid += `<line x1="-240" y1="${200 + i * 130}" x2="${W + 240}" y2="${200 + i * 130}" stroke="#4e596b" stroke-width="4" opacity="0.32"/>`;
  }
  mid += `<circle cx="560" cy="960" r="560" fill="url(#winGlow)" opacity="0.48"/>`;
  if (propName === "sandwich_floor") {
    // Gus's weathered work boots on the right, Willa's dropped wax-paper sandwich sliding to a stop beside them!
    const slide = Math.min(1, p * 2.2);
    const sx = 320 + slide * 130;
    const rot = -18 + slide * 12;
    // Gus's boot (right)
    mid += `<g transform="translate(750 980) rotate(-5)">
      <ellipse cx="18" cy="108" rx="195" ry="46" fill="#090c14" opacity="0.56"/>
      <path d="M-130 -170 L62 -170 L94 18 Q166 26 172 86 L-136 86 Z" fill="#4d382b" stroke="#261a14" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-130 -170 L-62 -170 L-62 84 L-136 84 Z" fill="#36261d" opacity="0.45"/>
      <path d="M62 -162 L92 18 Q156 26 164 78" stroke="#ffd89c" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.55"/>
      <rect x="-140" y="76" width="314" height="28" rx="10" fill="#1e1815"/>
      <line x1="-130" y1="78" x2="164" y2="78" stroke="#c99a56" stroke-width="3.5" stroke-dasharray="10 8"/>
      <path d="M-12 -118 L48 -118 M-6 -76 L56 -76 M0 -34 L64 -34" stroke="#8a6d52" stroke-width="7" stroke-linecap="round"/>
      <circle cx="-12" cy="-118" r="5" fill="#d9b26f"/><circle cx="48" cy="-118" r="5" fill="#d9b26f"/>
      <circle cx="-6" cy="-76" r="5" fill="#d9b26f"/><circle cx="56" cy="-76" r="5" fill="#d9b26f"/>
      <circle cx="0" cy="-34" r="5" fill="#d9b26f"/><circle cx="64" cy="-34" r="5" fill="#d9b26f"/>
      <circle cx="115" cy="48" r="6" fill="#e8f3ff" opacity="0.72"/><circle cx="136" cy="60" r="4" fill="#e8f3ff" opacity="0.65"/><circle cx="88" cy="58" r="5" fill="#e8f3ff" opacity="0.55"/>
      <rect x="-136" y="-310" width="204" height="152" rx="6" fill="#343e4f" stroke="#202733" stroke-width="3.5"/>
      <rect x="-136" y="-202" width="204" height="28" fill="#f7f1c8" opacity="0.92"/>
    </g>`;
    // Dropped wrapped sandwich on the floor
    mid += `<g transform="translate(${sx.toFixed(1)} 1040) rotate(${rot.toFixed(1)})">
      <ellipse cx="0" cy="68" rx="150" ry="34" fill="#0c1018" opacity="0.46"/>
      <path d="M-135 -46 L135 -54 L150 56 L-125 64 Z" fill="#fcf7eb" stroke="#bfb296" stroke-width="4" stroke-linejoin="round"/>
      <path d="M-84 -10 L0 64 L86 -16 Z" fill="#e6b56c" stroke="#8f642c" stroke-width="4.5" stroke-linejoin="round"/>
      <path d="M-66 -4 L0 44 L66 -8" stroke="#5da852" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M-54 6 L0 36 L54 2" stroke="#d9534f" stroke-width="7" fill="none" stroke-linecap="round"/>
    </g>`;
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildSchoolHall(t, sc) {
  let mid = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#dce3d6"/>`;
  mid += `<rect x="-240" y="-240" width="${W + 480}" height="500" fill="#eef1eb"/>`;
  for (const lx of [200, 540, 880]) {
    mid += `<rect x="${lx - 110}" y="40" width="220" height="36" rx="8" fill="#ffffff"/>`;
    mid += `<path d="M${lx - 100} 76 L${lx + 100} 76 L${lx + 240} 1220 L${lx - 240} 1220 Z" fill="url(#volLamp)" opacity="0.22"/>`;
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 160 - 80;
    mid += `<rect x="${x}" y="420" width="150" height="800" fill="${i % 2 ? "#5487b0" : "#4979a1"}" stroke="#2f526e" stroke-width="3"/>`;
    mid += `<path d="M${x + 22} 472 L${x + 128} 472 M${x + 22} 498 L${x + 128} 498 M${x + 22} 524 L${x + 128} 524" stroke="#2c4f6b" stroke-width="4" stroke-linecap="round"/>`;
    mid += `<rect x="${x + 118}" y="800" width="12" height="38" rx="4" fill="#d9dee6"/>`;
  }
  mid += `<g transform="translate(540 640) rotate(-2)"><rect x="-200" y="-150" width="400" height="300" rx="10" fill="#fff4d6" stroke="#857456" stroke-width="4"/><path d="M-120 -40 L-90 -120 L-50 -60 L0 -140 L50 -60 L90 -120 L120 -40 Z" fill="#f2c230" stroke="#9e781f" stroke-width="3.5"/><text x="0" y="30" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="48" fill="#b5483a">TOWN HEROES</text><text x="0" y="98" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="48" fill="#2f5570">ASSEMBLY</text></g>`;
  mid += `<rect x="-240" y="1220" width="${W + 480}" height="820" fill="#c7b597"/>`;
  for (let i = 0; i < 8; i++) mid += `<line x1="-240" y1="${1270 + i * 90}" x2="${W + 240}" y2="${1270 + i * 90}" stroke="#a69577" stroke-width="2.5" opacity="0.6"/>`;
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildStreetSweep(tm, t, sc) {
  const dark = isDark(tm);
  const far = skyLayer(tm, t) + mountainHills(tm, 760) + pinesLayer(830, 9, 8, tm);
  let mid = "";
  mid += cozyHouse(-50, 1100, 270, 310, tm, "#5d506b") + cozyHouse(310, 1100, 240, 290, tm, "#685c78") + cozyHouse(800, 1100, 290, 330, tm, "#5e434f");
  mid += `<rect x="-240" y="1235" width="${W + 480}" height="820" fill="#4f5663"/>`;
  mid += `<path d="M-240 1420 L${W + 240} 1420" stroke="#e8e2d6" stroke-width="8" stroke-dasharray="70 50" opacity="0.78"/>`;
  mid += streetLamp(150, 1300, 360, dark || tm === "dawn") + streetLamp(940, 1300, 360, dark || tm === "dawn");
  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}

function buildGym(t, sc) {
  let mid = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="url(#xgym)"/>`;
  mid += `<rect x="-240" y="-100" width="${W + 480}" height="620" fill="#7d2528"/>`;
  for (let i = 0; i < 12; i++) mid += `<path d="M${i * 95} 0 Q${i * 95 + 45} 300 ${i * 95} 520" stroke="#5e191c" stroke-width="18" fill="none" opacity="0.55"/>`;
  mid += `<rect x="-240" y="500" width="${W + 480}" height="28" fill="#f0bf30"/>`;
  mid += `<rect x="190" y="120" width="700" height="130" rx="12" fill="#fff4d6" stroke="#7d6a4d" stroke-width="4"/><text x="540" y="210" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="64" fill="#b5483a">TOWN HEROES</text>`;
  mid += `<rect x="-240" y="1180" width="${W + 480}" height="820" fill="#b58a52"/>`;
  mid += `<path d="M540 -40 L200 1320 L880 1320 Z" fill="url(#volLamp)" opacity="0.45"/>`;
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

export function rain(t, strength = 1) {
  let s = "";
  const n = Math.round(70 * strength);
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i, 7) * (W + 200) - t * 240) % (W + 200) + (W + 200)) % (W + 200) - 100;
    const y = ((rnd(i, 13) * H + t * 1450) % (H + 200)) - 100;
    s += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 14).toFixed(1)}" y2="${(y + 42).toFixed(1)}" stroke="#b8d4f2" stroke-width="2.2" opacity="0.45" stroke-linecap="round"/>`;
  }
  return s;
}


// ---------- v2.5 proportion-locked town locations ----------
function snowGroundV(dark, y) {
  return `<rect x="-300" y="${y}" width="${W + 600}" height="${H - y + 300}" fill="url(#${dark ? "snowGroundNight" : "snowGround"})"/>`;
}
function doorShape(x, baseY, w, h, col, lit) {
  let s = `<rect x="${x}" y="${baseY - h}" width="${w}" height="${h}" rx="6" fill="${col}" stroke="#2a1d16" stroke-width="4"/>`;
  s += `<rect x="${x + w * 0.18}" y="${baseY - h + h * 0.08}" width="${w * 0.64}" height="${h * 0.36}" rx="4" fill="${lit ? "#ffd98a" : "#8fb3cc"}" stroke="#2a1d16" stroke-width="3"/>`;
  s += `<circle cx="${x + w * 0.82}" cy="${baseY - h * 0.46}" r="5" fill="#e6c465"/>`;
  s += `<rect x="${x - 8}" y="${baseY - 10}" width="${w + 16}" height="10" rx="3" fill="#6d7686"/>`;
  return s;
}

function buildBakeryExt(tm, t, sc) {
  const dark = isDark(tm);
  const F = 1330;
  const doorH = px(M.door);
  const far = skyLayer(tm, t) + mountainHills(tm, 720) + pinesLayer(800, 8, 5, tm);
  let mid = "";
  // neighboring houses, set back
  mid += cozyHouse(-80, 1060, 250, 250, tm, dark ? "#303a5c" : "#6f647d", "#33283d");
  mid += cozyHouse(900, 1060, 240, 260, tm, dark ? "#363354" : "#7c606b", "#3a2936");
  // Bakery facade: 2 storeys, ground floor ~3.4 m
  const bx = 120, bw = 840, top = F - px(3.7);
  const wall = dark ? "#6e4a3c" : "#b5654a";
  mid += `<rect x="${bx}" y="${top}" width="${bw}" height="${F - top}" fill="${wall}" stroke="#3a241c" stroke-width="4"/>`;
  // brick courses
  for (let y = top + 30; y < F - 10; y += 34) mid += `<line x1="${bx}" y1="${y}" x2="${bx + bw}" y2="${y}" stroke="#000" stroke-width="1.5" opacity="0.10"/>`;
  // snowy roof + cornice
  mid += `<path d="M${bx - 40} ${top + 10} L${bx + bw / 2} ${top - 150} L${bx + bw + 40} ${top + 10} Z" fill="${dark ? "#3a2c3a" : "#4a3440"}" stroke="#2a1d26" stroke-width="4" stroke-linejoin="round"/>`;
  mid += `<path d="M${bx - 40} ${top + 10} L${bx + bw / 2} ${top - 150} L${bx + bw + 40} ${top + 10} Q${bx + bw / 2} ${top - 20} ${bx - 40} ${top + 10} Z" fill="#eaf1fb" opacity="0.0"/>`;
  mid += `<path d="M${bx - 46} ${top + 16} Q${bx + bw / 2} ${top - 4} ${bx + bw + 46} ${top + 16} L${bx + bw + 46} ${top + 34} L${bx - 46} ${top + 34} Z" fill="#e9f0fa"/>`;
  // upper windows
  const upY = F - px(3.45);
  for (const ux of [bx + 110, bx + 330, bx + 550]) {
    mid += `<rect x="${ux}" y="${upY}" width="110" height="70" rx="8" fill="${dark || tm === "predayn" ? "#ffd27a" : "#9fc3dd"}" stroke="#f3e6cf" stroke-width="7"/>`;
    mid += `<line x1="${ux + 60}" y1="${upY}" x2="${ux + 60}" y2="${upY + 70}" stroke="#f3e6cf" stroke-width="5"/>`;
  }
  // shop sign board
  mid += `<rect x="${bx + 170}" y="${F - doorH - 120}" width="440" height="96" rx="12" fill="#2f4a3e" stroke="#e8c36a" stroke-width="6"/>`;
  mid += `<text x="${bx + 390}" y="${F - doorH - 58}" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="52" fill="#ffe3a0">JUNIPER BAKERY</text>`;
  // striped awning
  const awY = F - doorH - 40;
  for (let i = 0; i < 10; i++) mid += `<path d="M${bx + 40 + i * 70} ${awY} L${bx + 110 + i * 70} ${awY} L${bx + 120 + i * 70} ${awY + 70} Q${bx + 85 + i * 70} ${awY + 92} ${bx + 50 + i * 70} ${awY + 70} Z" fill="${i % 2 ? "#f6efe0" : "#c9483a"}" stroke="#6e2a22" stroke-width="2"/>`;
  // display window with warm glow + bread
  const winX = bx + 70, winW = 300, winTop = F - px(2.3), winBot = F - px(0.55);
  mid += `<rect x="${winX}" y="${winTop}" width="${winW}" height="${winBot - winTop}" rx="6" fill="#ffd98a" stroke="#f3e6cf" stroke-width="8"/>`;
  mid += `<rect x="${winX}" y="${winTop}" width="${winW}" height="${winBot - winTop}" fill="url(#winGlow)" opacity="0.5"/>`;
  for (let i = 0; i < 4; i++) mid += `<ellipse cx="${winX + 50 + i * 66}" cy="${winBot - 40}" rx="28" ry="17" fill="#c9853f" stroke="#7d4d1c" stroke-width="3"/>`;
  mid += `<circle cx="${winX + winW / 2}" cy="${(winTop + winBot) / 2}" rx="0" r="${winW * 0.7}" fill="url(#winGlow)" opacity="0.35"/>`;
  // door (1.18 adult heights)
  mid += doorShape(bx + 470, F, px(0.95), doorH, "#3f6b5a", true);
  // sidewalk
  mid += `<rect x="-300" y="${F - 6}" width="${W + 600}" height="70" fill="${dark ? "#4a5670" : "#8d97a8"}"/>`;
  mid += snowGroundV(dark, F + 64);
  mid += streetLamp(1010, F + 30, px(4.2), dark || tm === "dawn" || tm === "predayn");
  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}

function buildBakeryInt(tm, t, sc) {
  const F = 1340;
  const night = tm === "predayn";
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="${night ? "#5a4036" : "#e9cfa4"}"/>`;
  // ceiling with beams
  const ceilY = F - px(2.9);
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${ceilY + 300}" fill="${night ? "#3e2c26" : "#c9a77a"}"/>`;
  for (let i = 0; i < 5; i++) mid += `<rect x="${-100 + i * 300}" y="-300" width="46" height="${ceilY + 300}" fill="${night ? "#2e201b" : "#8a5e3a"}"/>`;
  mid += `<rect x="-300" y="${ceilY}" width="${W + 600}" height="14" fill="#5a3a26"/>`;
  // hanging lamps
  for (const lx of [260, 820]) {
    mid += `<line x1="${lx}" y1="${ceilY}" x2="${lx}" y2="${ceilY + 120}" stroke="#2a2a30" stroke-width="5"/>`;
    mid += `<path d="M${lx - 60} ${ceilY + 170} L${lx + 60} ${ceilY + 170} L${lx + 30} ${ceilY + 120} L${lx - 30} ${ceilY + 120} Z" fill="#2f6f6a" stroke="#1d3d3a" stroke-width="3"/>`;
    mid += `<ellipse cx="${lx}" cy="${ceilY + 172}" rx="52" ry="10" fill="#ffe6a8"/>`;
    mid += `<circle cx="${lx}" cy="${ceilY + 200}" r="240" fill="url(#winGlow)" opacity="${night ? 0.6 : 0.35}"/>`;
  }
  // back shelves with bread
  const shTop = F - px(2.2);
  mid += `<rect x="80" y="${shTop}" width="560" height="${px(1.3)}" rx="8" fill="#7a5234" stroke="#4a2f1c" stroke-width="4"/>`;
  for (let r = 0; r < 3; r++) {
    const sy = shTop + 30 + r * px(0.42);
    mid += `<rect x="90" y="${sy + 60}" width="540" height="10" fill="#5a3a22"/>`;
    for (let i = 0; i < 6; i++) mid += `<ellipse cx="${130 + i * 86}" cy="${sy + 42}" rx="32" ry="19" fill="${i % 2 ? "#d99141" : "#c27c36"}" stroke="#7d4d1c" stroke-width="2.5"/>`;
  }
  // window to snowy street
  mid += `<rect x="720" y="${F - px(2.35)}" width="280" height="${px(1.55)}" rx="8" fill="url(#xsky_${night ? "predayn" : "morning"})" stroke="#f3e6cf" stroke-width="9"/>`;
  mid += `<line x1="860" y1="${F - px(2.35)}" x2="860" y2="${F - px(0.8)}" stroke="#f3e6cf" stroke-width="6"/>`;
  // floorboards in perspective
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H - F + 300}" fill="#8a5a36"/>`;
  for (let i = -6; i <= 6; i++) mid += `<line x1="${540 + i * 70}" y1="${F}" x2="${540 + i * 230}" y2="${H + 200}" stroke="#6a4226" stroke-width="3" opacity="0.5"/>`;
  // counter: top at 0.54 adult H, placed behind actors' legs (actors stand at F)
  const cTop = F - px(M.counter) + 150; // counter sits in front plane, lower in frame
  let fore = "";
  fore += `<rect x="-40" y="${F + 150}" width="1160" height="34" rx="8" fill="#e9dcc4" stroke="#5a3a26" stroke-width="4"/>`;
  fore += `<rect x="-40" y="${F + 184}" width="1160" height="${H}" fill="#9c5a3c" stroke="#5a3a26" stroke-width="4"/>`;
  for (let i = 0; i < 7; i++) fore += `<rect x="${i * 160 + 10}" y="${F + 220}" width="130" height="260" rx="8" fill="none" stroke="#6e3a26" stroke-width="4" opacity="0.7"/>`;
  fore += `<g transform="translate(860 ${F + 146})"><ellipse rx="70" ry="14" fill="#f7f3ea"/><ellipse cx="-16" cy="-16" rx="30" ry="18" fill="#d99141" stroke="#7d4d1c" stroke-width="3"/></g>`;
  return { far: "", mid, fore, particles: ambientParticles("motes", t) };
}

function buildFlashbackOven(t, sc) {
  const F = 1360;
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#6b4632"/>`;
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#ff9a4a" opacity="0.12"/>`;
  // brick oven
  const ow = px(1.9), oh = px(2.2), ox = 120;
  mid += `<path d="M${ox} ${F} L${ox} ${F - oh + ow / 2} Q${ox + ow / 2} ${F - oh - ow * 0.25} ${ox + ow} ${F - oh + ow / 2} L${ox + ow} ${F} Z" fill="#8c4a32" stroke="#3e2218" stroke-width="5"/>`;
  mid += `<path d="M${ox + 70} ${F - px(0.3)} L${ox + 70} ${F - px(1.25)} Q${ox + ow / 2} ${F - px(1.75)} ${ox + ow - 70} ${F - px(1.25)} L${ox + ow - 70} ${F - px(0.3)} Z" fill="#2a120a"/>`;
  mid += `<path d="M${ox + 90} ${F - px(0.32)} Q${ox + ow / 2} ${F - px(1.2)} ${ox + ow - 90} ${F - px(0.32)} Z" fill="#ffb347"/>`;
  mid += `<circle cx="${ox + ow / 2}" cy="${F - px(0.7)}" r="260" fill="url(#winGlow)" opacity="0.55"/>`;
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H}" fill="#5a3a28"/>`;
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildPaper(t, p, sc) {
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#xwood)"/>`;
  for (let i = 0; i < 12; i++) mid += `<path d="M-300 ${i * 190} Q540 ${i * 190 + 30} 1400 ${i * 190}" stroke="#5e371c" stroke-width="4" opacity="0.35" fill="none"/>`;
  mid += `<ellipse cx="540" cy="860" rx="700" ry="800" fill="url(#winGlow)" opacity="0.35"/>`;
  const kind = sc.paper || "letter";
  if (kind === "news") {
    mid += `<g transform="translate(540 820) rotate(-2)"><rect x="-420" y="-560" width="840" height="1120" rx="6" fill="url(#xnews)" stroke="#8a7a5a" stroke-width="4"/>`;
    mid += `<text x="0" y="-470" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="62" fill="#23201c">RIVERBEND GAZETTE</text>`;
    mid += `<line x1="-380" y1="-440" x2="380" y2="-440" stroke="#23201c" stroke-width="5"/>`;
    mid += `<text x="0" y="-350" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="60" fill="#23201c">SWEEPER SAVES</text>`;
    mid += `<text x="0" y="-280" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="60" fill="#23201c">SCHOOL BUS</text>`;
    mid += `<rect x="-360" y="-230" width="720" height="380" fill="#b9c8b0" stroke="#5a5a4a" stroke-width="3"/>`;
    mid += `<g transform="translate(-345 60) scale(0.78)">${studioBus(0, 0, t, false, false)}</g>`;
    for (let i = 0; i < 6; i++) mid += `<rect x="-360" y="${200 + i * 52}" width="${i % 2 ? 520 : 720}" height="16" rx="4" fill="#6b655a" opacity="0.55"/>`;
    mid += `</g>`;
  } else {
    mid += `<g transform="translate(540 840) rotate(2)"><rect x="-400" y="-560" width="800" height="1120" rx="6" fill="url(#xpaper)" stroke="#b8a47c" stroke-width="4"/>`;
    if (kind === "deed") {
      mid += `<text x="0" y="-420" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="72" fill="#3a2c1c">PROPERTY DEED</text>`;
      mid += `<text x="0" y="-340" text-anchor="middle" font-family="'Courier New', monospace" font-size="38" fill="#333">Juniper Bakery, 12 Mill Lane</text>`;
      for (let i = 0; i < 7; i++) mid += `<rect x="-320" y="${-250 + i * 70}" width="${i % 3 === 2 ? 420 : 640}" height="14" rx="4" fill="#7a6a52" opacity="0.5"/>`;
      mid += `<circle cx="220" cy="360" r="70" fill="#a8322d" opacity="0.85"/><circle cx="220" cy="360" r="50" fill="none" stroke="#f3d9a0" stroke-width="4"/>`;
    } else {
      const lines = sc.paperLines || ["Nell,", "Thirty years ago, I was a", "hungry boy behind your", "mother's oven.", "— Fen"];
      const shown = Math.floor(p * (lines.length + 2));
      lines.forEach((l, i) => {
        if (i > shown) return;
        mid += `<text x="-340" y="${-440 + i * 100}" font-family="'Caveat', 'Patrick Hand', cursive" font-weight="600" font-size="${i === lines.length - 1 ? 84 : 66}" fill="#2d3a66">${String(l).replace(/&/g, "&amp;").replace(/'/g, "’")}</text>`;
      });
    }
    mid += `</g>`;
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildGusHome(tm, t, sc) {
  const F = 1340;
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#3a3448"/>`;
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${F - px(2.7) + 300}" fill="#262233"/>`;
  mid += `<rect x="-300" y="${F - px(2.7)}" width="${W + 600}" height="16" fill="#1b1824"/>`;
  // wallpaper stripes
  for (let x = -300; x < W + 300; x += 90) mid += `<rect x="${x}" y="-300" width="30" height="${F + 300}" fill="#443d54" opacity="0.6"/>`;
  // window with night snow
  mid += `<rect x="640" y="${F - px(2.3)}" width="330" height="${px(1.5)}" rx="6" fill="url(#xsky_night)" stroke="#6b543c" stroke-width="12"/>`;
  mid += `<line x1="805" y1="${F - px(2.3)}" x2="805" y2="${F - px(0.8)}" stroke="#6b543c" stroke-width="7"/>`;
  // framed photo
  mid += `<rect x="120" y="${F - px(2.1)}" width="180" height="220" fill="#d9c7a0" stroke="#5a3a22" stroke-width="10"/>`;
  mid += `<circle cx="210" cy="${F - px(2.1) + 90}" r="40" fill="#8a6a52"/>`;
  // floor
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H}" fill="#5a4336"/>`;
  // table lamp glow
  mid += `<circle cx="200" cy="${F - px(1.3)}" r="320" fill="url(#winGlow)" opacity="0.55"/>`;
  mid += `<rect x="120" y="${F - px(M.table)}" width="260" height="16" fill="#6b4a30"/>`;
  mid += `<rect x="170" y="${F - px(M.table) + 16}" width="18" height="${px(M.table) - 16}" fill="#4a3222"/>`;
  mid += `<path d="M150 ${F - px(M.table) - 70} L250 ${F - px(M.table) - 70} L280 ${F - px(M.table) - 10} L120 ${F - px(M.table) - 10} Z" fill="#e8b85a" opacity="0.95"/>`;
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function houseFront(x, baseY, w, wall, roof, lit, porchOn, label) {
  const doorH = px(M.door);
  let s = `<rect x="${x}" y="${baseY - px(4.6)}" width="${w}" height="${px(4.6)}" fill="${wall}" stroke="#241c28" stroke-width="4"/>`;
  s += `<path d="M${x - 36} ${baseY - px(4.6)} L${x + w / 2} ${baseY - px(6.4)} L${x + w + 36} ${baseY - px(4.6)} Z" fill="${roof}" stroke="#241c28" stroke-width="4" stroke-linejoin="round"/>`;
  s += `<path d="M${x - 40} ${baseY - px(4.6) + 4} Q${x + w / 2} ${baseY - px(6.4) + 30} ${x + w + 40} ${baseY - px(4.6) + 4} L${x + w + 40} ${baseY - px(4.6) + 22} Q${x + w / 2} ${baseY - px(6.4) + 52} ${x - 40} ${baseY - px(4.6) + 22} Z" fill="#e9f1fb" opacity="0.9"/>`;
  // upper windows
  for (const ux of [x + w * 0.14, x + w * 0.62]) {
    s += `<rect x="${ux}" y="${baseY - px(4.1)}" width="${w * 0.24}" height="${px(1.1)}" rx="5" fill="${lit ? "#ffd27a" : "#2c3a5a"}" stroke="#e8dcc4" stroke-width="6"/>`;
  }
  // porch roof
  s += `<path d="M${x + w * 0.22} ${baseY - doorH - 50} L${x + w * 0.78} ${baseY - doorH - 50} L${x + w * 0.86} ${baseY - doorH - 10} L${x + w * 0.14} ${baseY - doorH - 10} Z" fill="${roof}"/>`;
  s += doorShape(x + w * 0.36, baseY, w * 0.28, doorH, "#5a3a2a", porchOn);
  // porch lamp
  s += `<rect x="${x + w * 0.7}" y="${baseY - doorH + 20}" width="22" height="34" rx="5" fill="${porchOn ? "#fff0b0" : "#4a5268"}" stroke="#1c202b" stroke-width="3"/>`;
  if (porchOn) s += `<circle cx="${x + w * 0.7 + 11}" cy="${baseY - doorH + 37}" r="150" fill="url(#winGlow)" opacity="0.75"/>`;
  // steps
  s += `<rect x="${x + w * 0.3}" y="${baseY}" width="${w * 0.4}" height="14" fill="#7d8696"/>`;
  return s;
}

function buildNeighbors(tm, t, sc) {
  const dark = isDark(tm);
  const F = 1330;
  const far = skyLayer(tm, t) + mountainHills(tm, 700);
  let mid = "";
  mid += houseFront(-40, F, 540, dark ? "#3d3a5c" : "#6d6480", "#33283d", true, tm !== "night" ? true : false);
  mid += houseFront(580, F, 540, dark ? "#4a3a4a" : "#7c606b", "#3a2936", false, true);
  // hedge between houses
  mid += `<ellipse cx="540" cy="${F - 40}" rx="70" ry="60" fill="${dark ? "#1f3a34" : "#2f5a48"}"/>`;
  mid += `<ellipse cx="540" cy="${F - 70}" rx="60" ry="26" fill="#e9f1fb" opacity="0.85"/>`;
  mid += snowGroundV(dark, F);
  // path
  mid += `<path d="M420 ${F} L660 ${F} L820 ${H} L260 ${H} Z" fill="${dark ? "#5d6f90" : "#a9b9d0"}" opacity="0.55"/>`;
  let fore = `<g filter="url(#dofBlurSoft)" opacity="0.7"><ellipse cx="80" cy="1860" rx="260" ry="90" fill="#dfe9f6"/><ellipse cx="1010" cy="1880" rx="280" ry="90" fill="#dfe9f6"/></g>`;
  return { far, mid, fore, particles: ambientParticles("snow", t) };
}

function buildLivingRoom(tm, t, sc) {
  const F = 1360;
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#5a4652"/>`;
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${F - px(2.75) + 300}" fill="#3e2f3a"/>`;
  mid += `<rect x="-300" y="${F - px(2.75)}" width="${W + 600}" height="18" fill="#2a2028"/>`;
  for (let x = -300; x < W + 300; x += 110) mid += `<rect x="${x}" y="-300" width="40" height="${F + 300}" fill="#634e5a" opacity="0.55"/>`;
  // window with storm outside
  mid += `<rect x="640" y="${F - px(2.35)}" width="360" height="${px(1.55)}" rx="6" fill="url(#xsky_night)" stroke="#e8dcc4" stroke-width="12"/>`;
  mid += `<line x1="820" y1="${F - px(2.35)}" x2="820" y2="${F - px(0.8)}" stroke="#e8dcc4" stroke-width="7"/>`;
  mid += `<line x1="640" y1="${F - px(1.57)}" x2="1000" y2="${F - px(1.57)}" stroke="#e8dcc4" stroke-width="7"/>`;
  // picture frames
  mid += `<rect x="120" y="${F - px(2.2)}" width="200" height="160" fill="#c9a77a" stroke="#3e2a1e" stroke-width="10"/>`;
  mid += `<rect x="360" y="${F - px(2.05)}" width="140" height="180" fill="#b58a6a" stroke="#3e2a1e" stroke-width="10"/>`;
  // floor + rug
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H}" fill="#6b4a36"/>`;
  for (let i = 1; i < 7; i++) mid += `<line x1="-300" y1="${F + i * i * 18}" x2="${W + 300}" y2="${F + i * i * 18}" stroke="#543828" stroke-width="3" opacity="0.5"/>`;
  mid += `<ellipse cx="540" cy="${F + 120}" rx="520" ry="90" fill="#7a3f4a" opacity="0.8"/>`;
  // sofa behind actors: back top ~0.85 m
  const sTop = F - px(0.86), sSeat = F - px(0.42);
  mid += `<rect x="80" y="${sTop}" width="920" height="${F - 60 - sTop}" rx="34" fill="#3f6f78" stroke="#23424a" stroke-width="4"/>`;
  mid += `<rect x="110" y="${sSeat}" width="860" height="${F - 70 - sSeat}" rx="20" fill="#4f838c" stroke="#23424a" stroke-width="3"/>`;
  mid += `<rect x="60" y="${sTop + 60}" width="80" height="${F - 60 - sTop - 60}" rx="26" fill="#385f68" stroke="#23424a" stroke-width="4"/>`;
  mid += `<rect x="940" y="${sTop + 60}" width="80" height="${F - 60 - sTop - 60}" rx="26" fill="#385f68" stroke="#23424a" stroke-width="4"/>`;
  // floor lamp
  const lx = 1010;
  mid += `<rect x="${lx - 5}" y="${F - px(1.6)}" width="10" height="${px(1.6)}" fill="#3a2e26"/>`;
  mid += `<path d="M${lx - 70} ${F - px(1.6) + 80} L${lx + 70} ${F - px(1.6) + 80} L${lx + 46} ${F - px(1.6)} L${lx - 46} ${F - px(1.6)} Z" fill="#f2d59a" stroke="#6b543c" stroke-width="3"/>`;
  mid += `<circle cx="${lx}" cy="${F - px(1.4)}" r="300" fill="url(#winGlow)" opacity="0.5"/>`;
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildDoorStep(tm, t, sc) {
  const dark = isDark(tm);
  const F = 1370;
  const far = skyLayer(tm, t);
  let mid = "";
  const doorH = px(M.door);
  mid += `<rect x="-100" y="${F - px(4.8)}" width="1280" height="${px(4.8) + 20}" fill="${dark ? "#4a3a4a" : "#7c606b"}" stroke="#241c28" stroke-width="4"/>`;
  for (let x = -80; x < 1180; x += 70) mid += `<line x1="${x}" y1="${F - px(4.8)}" x2="${x}" y2="${F}" stroke="#000" stroke-width="2" opacity="0.08"/>`;
  // porch roof
  mid += `<path d="M40 ${F - doorH - 150} L1040 ${F - doorH - 150} L1120 ${F - doorH - 40} L-40 ${F - doorH - 40} Z" fill="#33283d"/>`;
  mid += `<rect x="-40" y="${F - doorH - 46}" width="1160" height="22" rx="6" fill="#e9f1fb"/>`;
  mid += doorShape(250, F - 30, px(1.0), doorH, "#5a3a2a", true);
  // porch lamp
  mid += `<rect x="560" y="${F - doorH + 10}" width="30" height="46" rx="6" fill="#fff0b0" stroke="#1c202b" stroke-width="3"/>`;
  mid += `<circle cx="575" cy="${F - doorH + 34}" r="220" fill="url(#winGlow)" opacity="0.7"/>`;
  // side window
  mid += `<rect x="700" y="${F - px(2.1)}" width="300" height="${px(1.2)}" rx="6" fill="#ffd27a" stroke="#e8dcc4" stroke-width="9"/>`;
  // porch deck + steps
  mid += `<rect x="-100" y="${F - 30}" width="1280" height="60" fill="#6b543c"/>`;
  mid += `<rect x="-100" y="${F + 30}" width="1280" height="40" fill="#5a4632"/>`;
  mid += snowGroundV(true, F + 70);
  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}

function buildTownStorm(tm, t, sc) {
  const far = skyLayer("storm", t) + mountainHills("storm", 720) + pinesLayer(820, 8, 3, "storm");
  let mid = "";
  mid += cozyHouse(-60, 1120, 300, 320, "storm", "#303a5c") + cozyHouse(330, 1120, 260, 300, "storm", "#363354") + cozyHouse(760, 1120, 320, 340, "storm", "#3a3450");
  mid += `<rect x="-300" y="1240" width="${W + 600}" height="${H}" fill="url(#snowGroundNight)"/>`;
  mid += streetLamp(540, 1300, px(4.2), true);
  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}

function buildRoadNight(tm, t, sc) {
  const far = skyLayer("rainnight", t) + mountainHills("rainnight", 760) + pinesLayer(860, 10, 6, "rainnight");
  let mid = `<rect x="-300" y="1180" width="${W + 600}" height="${H}" fill="#2a3140"/>`;
  mid += `<path d="M470 1180 L610 1180 L900 2100 L180 2100 Z" fill="#343c4c"/>`;
  for (let i = 0; i < 6; i++) {
    const k = i / 6;
    const y1 = 1200 + Math.pow(k, 1.8) * 800, y2 = y1 + 40 + k * 120;
    mid += `<line x1="540" y1="${y1}" x2="540" y2="${y2}" stroke="#e8e2d6" stroke-width="${4 + k * 10}" opacity="0.75"/>`;
  }
  mid += streetLamp(180, 1240, px(4.2), true);
  const tx = 540, ty = 1250;
  mid += `<ellipse cx="${tx}" cy="${ty + 8}" rx="230" ry="26" fill="#0a0f1c" opacity="0.45"/>`;
  mid += `<path d="M${tx - 210} ${ty} L${tx - 210} ${ty - 150} L${tx + 40} ${ty - 150} L${tx + 40} ${ty - 230} L${tx + 170} ${ty - 230} L${tx + 215} ${ty - 120} L${tx + 215} ${ty} Z" fill="#8a3b32" stroke="#2a1410" stroke-width="4" stroke-linejoin="round"/>`;
  mid += `<rect x="${tx + 60}" y="${ty - 214}" width="100" height="78" rx="6" fill="#ffd98a" opacity="0.9"/>`;
  for (const wx of [tx - 130, tx + 140]) { mid += `<circle cx="${wx}" cy="${ty}" r="42" fill="#15171d"/><circle cx="${wx}" cy="${ty}" r="18" fill="#8d97a8"/>`; }

  return { far, mid, fore: "", particles: ambientParticles("snow", t) };
}


// ---------- ep4 "The GPS Said I Was Already Home" sets (Dec 25, 2026) ----------
// All architecture sized from scale.js (px per meter, door = M.door, counter = M.counter).
const EP4_FLOOR = 1340;

function gpsScreen(x, y, w, h, text, sub, pulse) {
  const glow = 0.55 + 0.25 * Math.sin(pulse * 5);
  let s = `<g transform="translate(${x} ${y})">`;
  s += `<rect x="${-w / 2 - 14}" y="${-h / 2 - 14}" width="${w + 28}" height="${h + 28}" rx="26" fill="#151a26" stroke="#07090f" stroke-width="4"/>`;
  s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="16" fill="#0f2a3a"/>`;
  // map roads
  s += `<path d="M${-w / 2} ${h * 0.22} L${w / 2} ${-h * 0.05}" stroke="#2f5f78" stroke-width="16"/>`;
  s += `<path d="M${-w * 0.2} ${h / 2} L${w * 0.05} ${-h / 2}" stroke="#2f5f78" stroke-width="12"/>`;
  s += `<path d="M${-w * 0.32} ${h * 0.3} L${w * 0.3} ${-h * 0.02}" stroke="#5fd0ff" stroke-width="7" stroke-linecap="round" opacity="0.9"/>`;
  s += `<circle cx="${w * 0.3}" cy="${-h * 0.02}" r="${16 + glow * 8}" fill="#ff4b4b" opacity="0.35"/>`;
  s += `<path d="M${w * 0.3} ${-h * 0.02 + 22} L${w * 0.3 - 16} ${-h * 0.02 - 4} A18 18 0 1 1 ${w * 0.3 + 16} ${-h * 0.02 - 4} Z" fill="#ff4b4b" stroke="#7a1a1a" stroke-width="2"/>`;
  s += `<rect x="${-w / 2 + 10}" y="${-h / 2 + 10}" width="${w - 20}" height="${h * 0.26}" rx="12" fill="#f7fbff" opacity="0.96"/>`;
  s += `<text x="0" y="${-h / 2 + 10 + h * 0.18}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${Math.round(Math.min(h * 0.15, (w - 36) / (Math.max(1, text.length) * 0.66)))}" fill="#12324a">${text}</text>`;
  if (sub) s += `<text x="0" y="${h / 2 - 16}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${Math.round(h * 0.08)}" fill="#bfe6ff">${sub}</text>`;
  s += `</g>`;
  return s;
}

function buildCarNight(tm, t, sc) {
  const F = EP4_FLOOR;
  // windshield view: night sky, distant skyline, highway rushing toward camera
  let far = skyLayer("night", t);
  far += `<rect x="-300" y="640" width="${W + 600}" height="300" fill="#16213f"/>`;
  for (let i = 0; i < 14; i++) {
    const bx = -200 + i * 110, bh = 80 + rnd(i, 5) * 160;
    far += `<rect x="${bx}" y="${760 - bh}" width="80" height="${bh}" fill="#1d2b50"/>`;
    for (let k = 0; k < 3; k++) far += `<rect x="${bx + 14 + k * 22}" y="${780 - bh + 20}" width="10" height="14" fill="#ffd27a" opacity="0.7"/>`;
  }
  let mid = "";
  // road through windshield
  mid += `<rect x="-300" y="760" width="${W + 600}" height="${H}" fill="#232a3a"/>`;
  mid += `<path d="M470 760 L610 760 L1180 1700 L-100 1700 Z" fill="#2c3446"/>`;
  const scroll = (t * 0.9) % 1;
  for (let i = 0; i < 7; i++) {
    const k = ((i + scroll) / 7);
    const y1 = 770 + Math.pow(k, 2.0) * 900, y2 = y1 + 18 + k * 110;
    mid += `<line x1="540" y1="${y1.toFixed(1)}" x2="540" y2="${y2.toFixed(1)}" stroke="#f1ead8" stroke-width="${(3 + k * 14).toFixed(1)}" opacity="0.85"/>`;
  }
  // sodium street lamps streaking by
  for (let i = 0; i < 4; i++) {
    const k = ((i / 4 + t * 0.35) % 1);
    const lx = 540 - 120 - Math.pow(k, 1.7) * 620, ly = 760 + Math.pow(k, 1.7) * 520;
    const sc2 = 0.25 + k * 1.1;
    mid += `<g transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(${sc2.toFixed(2)})"><rect x="-5" y="-300" width="10" height="300" fill="#3a3f4c"/><path d="M-5 -300 Q-40 -320 -80 -300" stroke="#3a3f4c" stroke-width="9" fill="none"/><ellipse cx="-84" cy="-296" rx="22" ry="10" fill="#ffb454"/><circle cx="-84" cy="-290" r="70" fill="#ffb454" opacity="0.18"/></g>`;
    const rx = 540 + 120 + Math.pow(k, 1.7) * 620;
    mid += `<g transform="translate(${rx.toFixed(1)} ${ly.toFixed(1)}) scale(${sc2.toFixed(2)})"><rect x="-5" y="-300" width="10" height="300" fill="#3a3f4c"/><path d="M5 -300 Q40 -320 80 -300" stroke="#3a3f4c" stroke-width="9" fill="none"/><ellipse cx="84" cy="-296" rx="22" ry="10" fill="#ffb454"/><circle cx="84" cy="-290" r="70" fill="#ffb454" opacity="0.18"/></g>`;
  }
  // oncoming headlights
  const ok = (t * 0.5) % 1;
  mid += `<g opacity="${(0.3 + ok * 0.7).toFixed(2)}"><circle cx="${(760 + ok * 260).toFixed(1)}" cy="${(790 + ok * 160).toFixed(1)}" r="${(6 + ok * 16).toFixed(1)}" fill="#fff6d0"/><circle cx="${(790 + ok * 300).toFixed(1)}" cy="${(790 + ok * 160).toFixed(1)}" r="${(6 + ok * 16).toFixed(1)}" fill="#fff6d0"/></g>`;
  // windshield frame / A-pillars
  mid += `<path d="M-300 -300 L${W + 300} -300 L${W + 300} 120 L-300 120 Z" fill="#141824"/>`;
  mid += `<path d="M-300 -300 L120 -300 L-40 1500 L-300 1500 Z" fill="#171c29"/>`;
  mid += `<path d="M${W + 300} -300 L${W - 120} -300 L${W + 40} 1500 L${W + 300} 1500 Z" fill="#171c29"/>`;
  mid += `<path d="M120 -300 L${W - 120} -300" stroke="#2a3142" stroke-width="10"/>`;
  // dashboard
  const dashTop = F - px(1.02);
  mid += `<path d="M-300 ${dashTop} Q540 ${dashTop - 70} ${W + 300} ${dashTop} L${W + 300} ${H + 300} L-300 ${H + 300} Z" fill="#1d2230"/>`;
  mid += `<path d="M-300 ${dashTop} Q540 ${dashTop - 70} ${W + 300} ${dashTop}" stroke="#3a4358" stroke-width="8" fill="none"/>`;
  // steering wheel (left side, in front of driver)
  const wx = sc.wheelX ?? 300, wy = dashTop + 120;
  mid += `<circle cx="${wx}" cy="${wy}" r="120" fill="none" stroke="#0f1219" stroke-width="26"/>`;
  mid += `<circle cx="${wx}" cy="${wy}" r="34" fill="#1a1f2b" stroke="#0f1219" stroke-width="6"/>`;
  mid += `<path d="M${wx - 100} ${wy} L${wx + 100} ${wy} M${wx} ${wy + 20} L${wx} ${wy + 100}" stroke="#0f1219" stroke-width="18"/>`;
  // GPS unit mounted on dash
  const gx = sc.gpsX ?? 760, gy = dashTop - 40;
  mid += `<rect x="${gx - 8}" y="${gy + 120}" width="16" height="${dashTop + 30 - gy - 120}" fill="#0f1219"/>`;
  mid += gpsScreen(gx, gy, 330, 250, sc.gpsText || "YOU HAVE ARRIVED", sc.gpsSub || "", t);
  mid += `<circle cx="${gx}" cy="${gy}" r="300" fill="#5fd0ff" opacity="0.06"/>`;
  return { far, mid, fore: "", particles: "" };
}

function buildHighwayNight(tm, t, sc) {
  const far = skyLayer("night", t) + (() => {
    let s = "";
    for (let i = 0; i < 12; i++) {
      const bx = -200 + i * 120, bh = 90 + rnd(i, 9) * 200;
      s += `<rect x="${bx}" y="${900 - bh}" width="90" height="${bh}" fill="#172444"/>`;
      for (let k = 0; k < 3; k++) s += `<rect x="${bx + 16 + k * 24}" y="${920 - bh + 24}" width="10" height="14" fill="#ffd27a" opacity="0.65"/>`;
    }
    return s;
  })();
  let mid = `<rect x="-300" y="900" width="${W + 600}" height="${H}" fill="#232a38"/>`;
  mid += `<path d="M440 900 L640 900 L1300 2100 L-220 2100 Z" fill="#2e3646"/>`;
  const scroll = (t * (sc.dir === -1 ? -0.8 : 0.8)) % 1;
  for (let i = -1; i < 8; i++) {
    let k = ((i + scroll + 1) % 8) / 8;
    const y1 = 910 + Math.pow(k, 2.0) * 1100, y2 = y1 + 20 + k * 150;
    mid += `<line x1="540" y1="${y1.toFixed(1)}" x2="540" y2="${y2.toFixed(1)}" stroke="#f1ead8" stroke-width="${(3 + k * 16).toFixed(1)}" opacity="0.85"/>`;
  }
  for (let i = 0; i < 3; i++) {
    const k = ((i / 3 + t * 0.3) % 1);
    const ly = 900 + Math.pow(k, 1.7) * 600;
    for (const side of [-1, 1]) {
      const lx = 540 + side * (140 + Math.pow(k, 1.7) * 700);
      const s2 = 0.3 + k * 1.2;
      mid += `<g transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(${s2.toFixed(2)})"><rect x="-5" y="-380" width="10" height="380" fill="#3a3f4c"/><ellipse cx="${-side * 40}" cy="-376" rx="24" ry="10" fill="#ffb454"/><circle cx="${-side * 40}" cy="-370" r="80" fill="#ffb454" opacity="0.18"/></g>`;
    }
  }
  // Lena's car from behind, driving away (teal hatchback), slight bob
  if (sc.car !== false) {
    const bob = Math.sin(t * 9) * 3;
    const cx = sc.carX ?? 540, cy = 1290 + bob;
    mid += `<ellipse cx="${cx}" cy="${cy + 20}" rx="300" ry="34" fill="#07090f" opacity="0.5"/>`;
    mid += `<path d="M${cx - 250} ${cy} L${cx - 230} ${cy - 150} Q${cx - 200} ${cy - 300} ${cx - 120} ${cy - 320} L${cx + 120} ${cy - 320} Q${cx + 200} ${cy - 300} ${cx + 230} ${cy - 150} L${cx + 250} ${cy} Z" fill="#2b7f86" stroke="#143f44" stroke-width="5" stroke-linejoin="round"/>`;
    mid += `<path d="M${cx - 170} ${cy - 170} Q${cx - 150} ${cy - 290} ${cx - 100} ${cy - 300} L${cx + 100} ${cy - 300} Q${cx + 150} ${cy - 290} ${cx + 170} ${cy - 170} Z" fill="#1a2c48" stroke="#0f1a2c" stroke-width="4"/>`;
    // driver silhouette with ponytail
    mid += `<circle cx="${cx - 60}" cy="${cy - 235}" r="34" fill="#0c1220"/><path d="M${cx - 90} ${cy - 240} Q${cx - 110} ${cy - 200} ${cx - 100} ${cy - 180}" stroke="#0c1220" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    mid += `<rect x="${cx - 215}" y="${cy - 120}" width="70" height="34" rx="8" fill="#ff3b3b"/><rect x="${cx + 145}" y="${cy - 120}" width="70" height="34" rx="8" fill="#ff3b3b"/>`;
    mid += `<rect x="${cx - 60}" y="${cy - 70}" width="120" height="40" rx="6" fill="#f1ead8" stroke="#333" stroke-width="3"/>`;
    mid += `<rect x="${cx - 260}" y="${cy - 30}" width="70" height="60" rx="12" fill="#11141c"/><rect x="${cx + 190}" y="${cy - 30}" width="70" height="60" rx="12" fill="#11141c"/>`;
  }
  return { far, mid, fore: "", particles: "" };
}

function aptDoor(x, baseY, w, label, col, open, t) {
  const h = px(M.door);
  const top = baseY - h;
  let s = `<rect x="${x - 14}" y="${top - 14}" width="${w + 28}" height="${h + 14}" fill="#8a6a3a"/>`;
  if (open > 0) {
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="#2a1d14"/>`;
    s += `<rect x="${x}" y="${baseY - px(1.2)}" width="${w}" height="${px(1.2)}" fill="#ffd98a" opacity="0.25"/>`;
    const dw = w * (1 - open * 0.75);
    s += `<path d="M${x + w} ${top} L${x + w + dw * 0.35} ${top + 30} L${x + w + dw * 0.35} ${baseY - 30} L${x + w} ${baseY} Z" fill="${col}" stroke="#4a3418" stroke-width="4"/>`;
  } else {
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${col}" stroke="#4a3418" stroke-width="4"/>`;
    s += `<rect x="${x + 22}" y="${top + 30}" width="${w - 44}" height="${h * 0.36}" fill="none" stroke="#4a3418" stroke-width="4" opacity="0.6"/>`;
    s += `<rect x="${x + 22}" y="${top + h * 0.5}" width="${w - 44}" height="${h * 0.4}" fill="none" stroke="#4a3418" stroke-width="4" opacity="0.6"/>`;
    s += `<circle cx="${x + w - 26}" cy="${baseY - px(1.0)}" r="9" fill="#e0bc66" stroke="#6b5018" stroke-width="2"/>`;
  }
  s += `<rect x="${x + w / 2 - 30}" y="${top + 44}" width="60" height="40" rx="6" fill="#f4ead2" stroke="#6b5018" stroke-width="3"/>`;
  s += `<text x="${x + w / 2}" y="${top + 75}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#3a2a18">${label}</text>`;
  return s;
}

function buildAptHall(tm, t, sc) {
  const F = EP4_FLOOR;
  const ceil = F - px(2.7);
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#e2c36a"/>`;
  // ceiling
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${ceil + 300}" fill="#f1dfa2"/>`;
  // perspective: hallway receding to a vanishing point
  const vx = 540, vy = F - px(1.45);
  mid += `<path d="M-300 ${ceil} L${vx - 150} ${vy - px(1.25)} L${vx - 150} ${vy + px(1.45)} L-300 ${F} Z" fill="#d9b65a"/>`;
  mid += `<path d="M${W + 300} ${ceil} L${vx + 150} ${vy - px(1.25)} L${vx + 150} ${vy + px(1.45)} L${W + 300} ${F} Z" fill="#cfa94e"/>`;
  mid += `<rect x="${vx - 150}" y="${vy - px(1.25)}" width="300" height="${px(2.7)}" fill="#e8cc78"/>`;
  // end-of-hall window with night outside
  mid += `<rect x="${vx - 70}" y="${vy - px(1.0)}" width="140" height="${px(1.3)}" fill="url(#xsky_night)" stroke="#8a6a3a" stroke-width="8"/>`;
  // wainscot band
  mid += `<path d="M-300 ${F - px(0.95)} L${vx - 150} ${vy + px(0.5)} L${vx - 150} ${vy + px(1.45)} L-300 ${F} Z" fill="#b8893e" opacity="0.55"/>`;
  mid += `<path d="M${W + 300} ${F - px(0.95)} L${vx + 150} ${vy + px(0.5)} L${vx + 150} ${vy + px(1.45)} L${W + 300} ${F} Z" fill="#a87c36" opacity="0.55"/>`;
  // doors along the hall
  const openMain = sc.doorOpen ? Math.min(1, sc.doorOpen === true ? 1 : sc.doorOpen) : 0;
  mid += aptDoor(40, F - 20, 230, "3A", "#9c6a34", 0, t);
  mid += aptDoor(vx - 130, vy + px(1.45) - 10, 110, "3C", "#9c6a34", 0, t);
  mid += aptDoor(800, F - 20, 240, "3B", "#a8743a", sc.door3B === "crack" ? 0.25 : openMain, t);
  // Ruth's door 3A cracking open
  if (sc.door3A === "crack") {
    mid += `<rect x="60" y="${F - 20 - px(M.door) + 20}" width="60" height="${px(M.door) - 20}" fill="#3a2a1a"/>`;
  }
  // yellow ceiling lamps with glow cones (flicker slightly)
  const flick = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 3.1);
  for (const [lx, ly, s2] of [[540, ceil + 10, 1], [vx, vy - px(1.25) + 6, 0.5]]) {
    mid += `<rect x="${lx - 6}" y="${ly - 30}" width="12" height="30" fill="#5a4520"/>`;
    mid += `<path d="M${lx - 60 * s2} ${ly + 30 * s2} Q${lx} ${ly - 30 * s2} ${lx + 60 * s2} ${ly + 30 * s2} Z" fill="#fff1b8" stroke="#8a6a3a" stroke-width="3"/>`;
    mid += `<circle cx="${lx}" cy="${ly + 40}" r="${30 * s2}" fill="#fff4c0" opacity="${(0.9 * flick).toFixed(2)}"/>`;
    mid += `<path d="M${lx - 60 * s2} ${ly + 30 * s2} L${lx - 330 * s2} ${F + 60} L${lx + 330 * s2} ${F + 60} L${lx + 60 * s2} ${ly + 30 * s2} Z" fill="#ffe28a" opacity="${(0.16 * flick).toFixed(2)}"/>`;
    mid += `<circle cx="${lx}" cy="${ly + 60}" r="${420 * s2}" fill="url(#winGlow)" opacity="${(0.55 * flick).toFixed(2)}"/>`;
  }
  // floor
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H}" fill="#8d6a3c"/>`;
  mid += `<rect x="120" y="${F}" width="840" height="${H}" fill="#a33f3a" opacity="0.75"/>`;
  for (let i = 1; i < 6; i++) mid += `<line x1="${120 - i * 40}" y1="${F + i * i * 22}" x2="${960 + i * 40}" y2="${F + i * i * 22}" stroke="#7e2f2c" stroke-width="3" opacity="0.5"/>`;
  // blink-to-empty white flash
  if (sc.blinkFlash) {
    const k = Math.max(0, 1 - t / 0.45);
    if (k > 0) mid += `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#fffbe8" opacity="${k.toFixed(2)}"/>`;
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildKitchen(tm, t, sc) {
  const F = EP4_FLOOR;
  let mid = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#2f6f78"/>`;
  mid += `<rect x="-300" y="-300" width="${W + 600}" height="${F - px(2.6) + 300}" fill="#244f57"/>`;
  // night window
  mid += `<rect x="690" y="${F - px(2.25)}" width="330" height="${px(1.35)}" rx="6" fill="url(#xsky_night)" stroke="#d8efe9" stroke-width="12"/>`;
  mid += `<line x1="855" y1="${F - px(2.25)}" x2="855" y2="${F - px(0.9)}" stroke="#d8efe9" stroke-width="7"/>`;
  // upper cabinets
  mid += `<rect x="40" y="${F - px(2.35)}" width="560" height="${px(0.75)}" rx="6" fill="#e8f1ee" stroke="#1d4a52" stroke-width="5"/>`;
  mid += `<line x1="320" y1="${F - px(2.35)}" x2="320" y2="${F - px(1.6)}" stroke="#1d4a52" stroke-width="5"/>`;
  // fridge at left
  mid += `<rect x="-40" y="${F - px(1.8)}" width="${px(0.8)}" height="${px(1.8)}" rx="10" fill="#dfe9ea" stroke="#1d4a52" stroke-width="5"/>`;
  mid += `<rect x="${-40 + px(0.8) - 26}" y="${F - px(1.5)}" width="10" height="${px(0.5)}" rx="4" fill="#7d9298"/>`;
  // counter run (counter height from scale.js)
  const cTop = F - px(M.counter);
  mid += `<rect x="150" y="${cTop}" width="${W + 150}" height="${F - cTop}" fill="#c9d6d3" stroke="#1d4a52" stroke-width="4"/>`;
  mid += `<rect x="140" y="${cTop - 16}" width="${W + 170}" height="22" rx="4" fill="#f2f6f4" stroke="#1d4a52" stroke-width="4"/>`;
  for (const dx of [420, 760]) mid += `<rect x="${dx}" y="${cTop + 40}" width="280" height="${F - cTop - 60}" fill="none" stroke="#9fb3b0" stroke-width="4"/>`;
  // pendant lamp
  mid += `<rect x="536" y="-300" width="8" height="${F - px(2.1) + 300}" fill="#1d2a30"/>`;
  mid += `<path d="M470 ${F - px(2.1) + 70} L610 ${F - px(2.1) + 70} L580 ${F - px(2.1)} L500 ${F - px(2.1)} Z" fill="#f2d59a" stroke="#6b543c" stroke-width="3"/>`;
  mid += `<circle cx="540" cy="${F - px(1.8)}" r="380" fill="url(#winGlow)" opacity="0.35"/>`;
  // floor
  mid += `<rect x="-300" y="${F}" width="${W + 600}" height="${H}" fill="#d8cfc0"/>`;
  for (let x = -300; x < W + 300; x += 120) mid += `<line x1="${x}" y1="${F}" x2="${x - 160}" y2="${H}" stroke="#bfb4a2" stroke-width="3" opacity="0.7"/>`;
  // foreground table (table height from scale.js) with lease + pen
  const tTop = F - px(M.table) + 150;
  if (sc.table !== false) {
    mid += `<rect x="60" y="${tTop}" width="960" height="34" rx="8" fill="#b98a5a" stroke="#5e3e22" stroke-width="4"/>`;
    mid += `<rect x="120" y="${tTop + 34}" width="26" height="${H}" fill="#8a6238"/><rect x="930" y="${tTop + 34}" width="26" height="${H}" fill="#8a6238"/>`;
    if (sc.lease !== false) {
      mid += `<g transform="translate(470 ${tTop - 4}) rotate(-4)"><rect x="-150" y="-110" width="300" height="112" rx="4" fill="#fbf7ec" stroke="#9a8c70" stroke-width="3"/><text x="0" y="-76" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="26" fill="#2b3a4a">LEASE AGREEMENT</text><path d="M-120 -50 L120 -50 M-120 -30 L90 -30" stroke="#9aa6b2" stroke-width="4"/><path d="M-110 -8 L40 -8" stroke="#2b3a4a" stroke-width="3"/><text x="-104" y="-14" font-family="'Archivo Black', sans-serif" font-size="16" fill="#6b7684">SIGN HERE</text></g>`;
    }
    if (sc.pen === "down" || sc.pen === true) {
      const drop = sc.pen === "down" ? Math.min(1, t / 0.8) : 0;
      mid += `<g transform="translate(${640 + drop * 10} ${tTop - 22 - (1 - drop) * 60}) rotate(${-8 + drop * 4})"><rect x="-70" y="-7" width="130" height="14" rx="7" fill="#243a63" stroke="#101a30" stroke-width="2"/><path d="M60 -7 L80 0 L60 7 Z" fill="#d9dde6" stroke="#101a30" stroke-width="1.5"/></g>`;
    }
  }
  // key on the counter
  if (sc.counterKey) {
    const kx = 800, ky = cTop - 40;
    mid += keyWithTag(kx, ky, 0.5, -12, sc.keyDate || "DEC 26", t);
  }
  // phone on the table lighting up with alert
  if (sc.phoneAlert) {
    const pop = Math.min(1, Math.max(0, (t - 0.3) / 0.4));
    mid += `<g transform="translate(250 ${tTop - 10})"><rect x="-70" y="-16" width="140" height="18" rx="6" fill="#1b1f2a"/></g>`;
    mid += `<g transform="translate(300 ${tTop - 250}) scale(${(0.6 + 0.4 * pop).toFixed(3)})" opacity="${pop.toFixed(2)}"><rect x="-190" y="-90" width="380" height="180" rx="26" fill="#f7fbff" stroke="#1b1f2a" stroke-width="5"/><circle cx="-140" cy="-46" r="18" fill="#3d7fd6"/><text x="-110" y="-38" font-family="'Archivo Black', sans-serif" font-size="24" fill="#3d5a78">CALENDAR · ALERT</text><text x="0" y="30" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#1b2a3a">SIGN THE LEASE</text><text x="0" y="70" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#1b2a3a">TONIGHT.</text></g>`;
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function keyWithTag(x, y, s, rot, dateText, t) {
  const glint = (Math.sin(t * 3) + 1) / 2;
  let g = `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">`;
  g += `<ellipse cx="20" cy="40" rx="230" ry="30" fill="#05070c" opacity="0.35"/>`;
  g += `<circle cx="-150" cy="0" r="62" fill="none" stroke="#e0bc66" stroke-width="26"/>`;
  g += `<circle cx="-150" cy="0" r="62" fill="none" stroke="#8a6a24" stroke-width="3"/>`;
  g += `<rect x="-90" y="-16" width="300" height="32" rx="8" fill="#e6c472" stroke="#8a6a24" stroke-width="4"/>`;
  g += `<rect x="120" y="16" width="26" height="40" fill="#e6c472" stroke="#8a6a24" stroke-width="4"/>`;
  g += `<rect x="170" y="16" width="26" height="28" fill="#e6c472" stroke="#8a6a24" stroke-width="4"/>`;
  // red tape with tomorrow's date
  g += `<g transform="translate(30 0) rotate(-6)"><rect x="-80" y="-70" width="170" height="140" rx="8" fill="#f4ead2" stroke="#b5483a" stroke-width="6"/><rect x="-80" y="-70" width="170" height="34" fill="#d9483b"/><text x="5" y="-45" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="22" fill="#fff4e6">TOMORROW</text><text x="5" y="30" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="44" fill="#c8322a">${dateText}</text></g>`;
  g += `<path d="M-170 -40 L-150 -60" stroke="#fff8dc" stroke-width="6" stroke-linecap="round" opacity="${(0.3 + 0.7 * glint).toFixed(2)}"/>`;
  g += `</g>`;
  return g;
}

function buildEp4Prop(name, t, p, sc) {
  let mid = "";
  if (name === "map_pin") {
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#0f2a3a"/>`;
    // city blocks
    for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++) {
      mid += `<rect x="${-60 + i * 210}" y="${-40 + j * 210}" width="160" height="160" rx="10" fill="#16384c"/>`;
    }
    // highway diagonal
    mid += `<path d="M-100 1900 L1200 200" stroke="#3b6f8c" stroke-width="70" fill="none"/>`;
    mid += `<path d="M-100 1900 L1200 200" stroke="#f1ead8" stroke-width="6" stroke-dasharray="40 40" fill="none" opacity="0.7"/>`;
    // route back
    const k = Math.min(1, p * 1.4);
    mid += `<path d="M860 520 L300 1300" stroke="#5fd0ff" stroke-width="16" stroke-linecap="round" stroke-dasharray="1200" stroke-dashoffset="${(1200 * (1 - k)).toFixed(1)}"/>`;
    // car marker on highway
    mid += `<g transform="translate(860 520) rotate(-40)"><rect x="-60" y="-32" width="120" height="64" rx="18" fill="#2b7f86" stroke="#0f2a2e" stroke-width="5"/><rect x="-20" y="-24" width="40" height="48" rx="8" fill="#bfe6ff"/></g>`;
    // childhood apartment pin, pulsing
    const pulse = 1 + 0.18 * Math.sin(t * 6);
    mid += `<circle cx="300" cy="1300" r="${(70 * pulse).toFixed(1)}" fill="#ff4b4b" opacity="0.28"/>`;
    mid += `<path d="M300 1330 L262 1270 A44 44 0 1 1 338 1270 Z" fill="#ff4b4b" stroke="#7a1a1a" stroke-width="5"/>`;
    mid += `<circle cx="300" cy="1252" r="18" fill="#fff4e6"/>`;
    mid += `<g transform="translate(540 1120)"><rect x="-250" y="-50" width="500" height="80" rx="18" fill="#f7fbff" stroke="#1b1f2a" stroke-width="4"/><text x="0" y="4" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#1b2a3a">CHILDHOOD APARTMENT</text></g>`;
    mid += `<g transform="translate(600 930) rotate(-38)"><rect x="-120" y="-34" width="240" height="60" rx="14" fill="#ffd644" stroke="#1b1f2a" stroke-width="4"/><text x="0" y="8" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#1b1f2a">12 MILES</text></g>`;
    return { far: "", mid, fore: "", particles: "" };
  }
  if (name === "gps_reroute") {
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#0b1622"/>`;
    mid += `<circle cx="540" cy="900" r="620" fill="#5fd0ff" opacity="0.07"/>`;
    mid += gpsScreen(540, 860, 820, 640, "REROUTING…", "", t);
    // route line snapping to current apartment
    const k = Math.min(1, Math.max(0, (p - 0.3) / 0.5));
    mid += `<path d="M300 1080 Q540 1000 800 1060" stroke="#ffd644" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="700" stroke-dashoffset="${(700 * (1 - k)).toFixed(1)}"/>`;
    mid += `<g transform="translate(800 1060)" opacity="${k.toFixed(2)}"><path d="M0 40 L-34 -14 A40 40 0 1 1 34 -14 Z" fill="#3ddc84" stroke="#155c34" stroke-width="5"/><circle cx="0" cy="-30" r="15" fill="#fff4e6"/></g>`;
    mid += `<g transform="translate(800 1210)" opacity="${k.toFixed(2)}"><rect x="-210" y="-40" width="420" height="76" rx="18" fill="#f7fbff" stroke="#1b1f2a" stroke-width="4"/><text x="0" y="10" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#1b2a3a">YOUR APARTMENT</text></g>`;
    return { far: "", mid, fore: "", particles: "" };
  }
  if (name === "key_date" || name === "counter_key") {
    const counter = name === "counter_key";
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="${counter ? "#e9efed" : "#d8b25e"}"/>`;
    if (counter) {
      for (let i = 0; i < 8; i++) mid += `<path d="M-240 ${i * 260} Q300 ${i * 260 + 60} ${W + 240} ${i * 260 - 20}" stroke="#cfdad7" stroke-width="6" fill="none"/>`;
    } else {
      for (let i = 0; i < 12; i++) mid += `<line x1="-240" y1="${i * 180}" x2="${W + 240}" y2="${i * 180 - 80}" stroke="#c49c4a" stroke-width="5" opacity="0.5"/>`;
    }
    mid += `<circle cx="540" cy="900" r="560" fill="url(#winGlow)" opacity="0.45"/>`;
    const rise = Math.min(1, p * 2);
    mid += keyWithTag(540, 880 - (1 - rise) * 40, 1.9, -18 + Math.sin(t * 1.5) * 2, sc.keyDate || "DEC 26", t);
    return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
  }
  if (name === "phone_alert") {
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#b98a5a"/>`;
    for (let i = 0; i < 10; i++) mid += `<path d="M-240 ${i * 220} Q400 ${i * 220 + 40} ${W + 240} ${i * 220 - 30}" stroke="#a3764a" stroke-width="5" fill="none" opacity="0.6"/>`;
    const pop = Math.min(1, p * 3);
    mid += `<g transform="translate(540 880) scale(${(0.85 + 0.15 * pop).toFixed(3)})">`;
    mid += `<rect x="-250" y="-500" width="500" height="1000" rx="70" fill="#141824" stroke="#05070c" stroke-width="8"/>`;
    mid += `<rect x="-222" y="-470" width="444" height="940" rx="50" fill="#1d3550"/>`;
    mid += `<text x="0" y="-360" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="70" fill="#e8f1ff">11:48</text>`;
    mid += `<g opacity="${pop.toFixed(2)}" transform="translate(0 ${(-40 - (1 - pop) * 80).toFixed(1)})"><rect x="-200" y="-150" width="400" height="330" rx="34" fill="#f7fbff"/><circle cx="-140" cy="-90" r="26" fill="#3d7fd6"/><text x="-100" y="-80" font-family="'Archivo Black', sans-serif" font-size="30" fill="#3d5a78">CALENDAR</text><text x="0" y="10" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="50" fill="#1b2a3a">SIGN THE LEASE</text><text x="0" y="80" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="50" fill="#1b2a3a">TONIGHT.</text><text x="0" y="145" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="26" fill="#7a8696">You never wrote this.</text></g>`;
    mid += `</g>`;
    return { far: "", mid, fore: "", particles: "" };
  }
  return buildPropInsert("sandwich_floor", t, p);
}

export const XBG = new Set(["bakery_ext", "bakery_int", "flashback_oven", "paper", "bus_stop", "street_sweep", "bus_int", "school_hall", "gus_home", "gym", "neighbors", "town_storm", "living_room", "door_step", "road_night", "prop_insert", "car_night", "highway_night", "apt_hall", "kitchen"]);


// ---------- Set pack 5: bright weekday-morning apartment
// All heights come from scale.js (px() = meters * 224 px/m). Floor = FLOOR.interior.
const E5_F = FLOOR.interior;
const E5 = { cream: "#f6ecd9", creamWall: "#f3e6cc", sky: "#bfe0f5", wood: "#d9b98a", woodDark: "#a8845a" };

function e5MorningWindow(x, y, w, h, t) {
  let s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#xsky_morning)" stroke="#fffaf0" stroke-width="12"/>';
  s += '<line x1="' + (x + w / 2) + '" y1="' + y + '" x2="' + (x + w / 2) + '" y2="' + (y + h) + '" stroke="#fffaf0" stroke-width="7"/>';
  s += '<line x1="' + x + '" y1="' + (y + h / 2) + '" x2="' + (x + w) + '" y2="' + (y + h / 2) + '" stroke="#fffaf0" stroke-width="7"/>';
  const sx = x + w * 0.26 + Math.sin(t * 0.4) * 4;
  s += '<circle cx="' + sx + '" cy="' + (y + h * 0.26) + '" r="' + h * 0.13 + '" fill="#fff3b0" opacity="0.95"/>';
  return s;
}

function e5Floor(col, line) {
  let s = '<rect x="-300" y="' + E5_F + '" width="' + (W + 600) + '" height="' + H + '" fill="' + col + '"/>';
  for (let i = 1; i < 7; i++) s += '<line x1="-300" y1="' + (E5_F + i * i * 18) + '" x2="' + (W + 300) + '" y2="' + (E5_F + i * i * 18) + '" stroke="' + line + '" stroke-width="3" opacity="0.45"/>';
  return s;
}

function e5Door(x, baseY, w, col, open, label) {
  const h = px(M.door), top = baseY - h;
  let s = '<rect x="' + (x - 14) + '" y="' + (top - 14) + '" width="' + (w + 28) + '" height="' + (h + 14) + '" fill="#fdf8ee" stroke="#d8c8a8" stroke-width="3"/>';
  if (open > 0) {
    s += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="#9fd0ee"/>';
    const dw = w * (1 - open * 0.72);
    s += '<path d="M' + (x + w) + ' ' + top + ' L' + (x + w + dw * 0.35) + ' ' + (top + 30) + ' L' + (x + w + dw * 0.35) + ' ' + (baseY - 30) + ' L' + (x + w) + ' ' + baseY + ' Z" fill="' + col + '" stroke="#8a6a3a" stroke-width="4"/>';
  } else {
    s += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" fill="' + col + '" stroke="#8a6a3a" stroke-width="4"/>';
    s += '<rect x="' + (x + 22) + '" y="' + (top + 30) + '" width="' + (w - 44) + '" height="' + (h * 0.36) + '" fill="none" stroke="#8a6a3a" stroke-width="4" opacity="0.55"/>';
    s += '<rect x="' + (x + 22) + '" y="' + (top + h * 0.5) + '" width="' + (w - 44) + '" height="' + (h * 0.4) + '" fill="none" stroke="#8a6a3a" stroke-width="4" opacity="0.55"/>';
  }
  s += '<circle cx="' + (x + w - 26) + '" cy="' + (baseY - px(1.0)) + '" r="9" fill="#e0bc66" stroke="#6b5018" stroke-width="2"/>';
  if (label) s += '<text x="' + (x + w / 2) + '" y="' + (top + 70) + '" text-anchor="middle" font-family="\'Archivo Black\', sans-serif" font-size="26" fill="#6b5436">' + label + '</text>';
  return s;
}

function e5WallClock(cx, cy, r, t, timeText) {
  let s = '<circle cx="' + cx + '" cy="' + (cy + 6) + '" r="' + r + '" fill="#000" opacity="0.12"/>';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fffdf6" stroke="#3b5b7a" stroke-width="' + (r * 0.09) + '"/>';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    s += '<line x1="' + (cx + Math.sin(a) * r * 0.8) + '" y1="' + (cy - Math.cos(a) * r * 0.8) + '" x2="' + (cx + Math.sin(a) * r * 0.9) + '" y2="' + (cy - Math.cos(a) * r * 0.9) + '" stroke="#3b5b7a" stroke-width="' + (r * 0.04) + '"/>';
  }
  const late = timeText === "7:59";
  const mAng = late ? 59 * 6 : 12 * 6, hAng = late ? 7 * 30 + 29.5 : 7 * 30 + 6;
  const tick = Math.floor(t * 2) % 2 === 0 ? 0 : 6;
  s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.sin(hAng * Math.PI / 180) * r * 0.45) + '" y2="' + (cy - Math.cos(hAng * Math.PI / 180) * r * 0.45) + '" stroke="#23364a" stroke-width="' + (r * 0.07) + '" stroke-linecap="round"/>';
  s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.sin((mAng + tick * 0.2) * Math.PI / 180) * r * 0.7) + '" y2="' + (cy - Math.cos((mAng + tick * 0.2) * Math.PI / 180) * r * 0.7) + '" stroke="' + (late ? "#d7263d" : "#23364a") + '" stroke-width="' + (r * 0.05) + '" stroke-linecap="round"/>';
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.06) + '" fill="#d7263d"/>';
  return s;
}

function buildMorningHall(tm, t, sc) {
  const F = E5_F;
  let mid = '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (H + 600) + '" fill="' + E5.creamWall + '"/>';
  mid += '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (F - px(2.7) + 300) + '" fill="#fbf4e6"/>';
  mid += '<rect x="-300" y="' + (F - px(0.9)) + '" width="' + (W + 600) + '" height="' + px(0.9) + '" fill="#e6f1f8"/>';
  mid += '<rect x="-300" y="' + (F - px(0.9) - 8) + '" width="' + (W + 600) + '" height="10" fill="#ffffff"/>';
  // morning window at the end of the hall
  mid += e5MorningWindow(470, F - px(2.35), 250, px(1.25), t);
  // wall clock (shows the scene time)
  mid += e5WallClock(190, F - px(2.05), 78, t, sc.clock || "7:59");
  // coat hooks with a navy coat and a mustard jacket? keep simple: hooks + bags
  mid += '<rect x="800" y="' + (F - px(1.75)) + '" width="220" height="14" rx="6" fill="' + E5.woodDark + '"/>';
  for (const hx of [830, 910, 990]) mid += '<path d="M' + hx + ' ' + (F - px(1.75) + 14) + ' q0 22 14 22" stroke="#6b5436" stroke-width="6" fill="none"/>';
  if (sc.coatsOnHooks !== false) {
    mid += '<path d="M905 ' + (F - px(1.5)) + ' L960 ' + (F - px(1.5)) + ' L975 ' + (F - px(0.55)) + ' L890 ' + (F - px(0.55)) + ' Z" fill="#24345c" stroke="#121a33" stroke-width="3"/>';
  }
  // doors
  const open = sc.frontDoor === "open" ? Math.min(1, t / 0.6) : 0;
  mid += e5Door(-20, F, 250, "#d8b27a", 0, "");
  mid += e5Door(760, F, 270, "#c9a066", open, "");
  if (sc.frontDoor === "open") {
    // outside: driveway with the family car, empty
    mid += '<rect x="760" y="' + (F - px(0.55)) + '" width="270" height="' + px(0.55) + '" fill="#cfd6dc"/>';
  }
  // shoe pile
  mid += '<ellipse cx="330" cy="' + (F + 40) + '" rx="90" ry="20" fill="#b5543c" opacity="0.0"/>';
  mid += e5Floor("#e2c79c", "#c4a678");
  mid += '<ellipse cx="540" cy="' + (F + 110) + '" rx="420" ry="70" fill="#8fb8d6" opacity="0.55"/>';
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildMorningBath(tm, t, sc) {
  const F = E5_F;
  let mid = '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (H + 600) + '" fill="#dff0f7"/>';
  // tile grid
  for (let y = -300; y < F; y += 90) mid += '<line x1="-300" y1="' + y + '" x2="' + (W + 300) + '" y2="' + y + '" stroke="#c4e0ec" stroke-width="3"/>';
  for (let x = -300; x < W + 300; x += 90) mid += '<line x1="' + x + '" y1="-300" x2="' + x + '" y2="' + F + '" stroke="#c4e0ec" stroke-width="3"/>';
  // mirror
  mid += '<rect x="640" y="' + (F - px(2.15)) + '" width="330" height="' + px(1.05) + '" rx="18" fill="#eef8fd" stroke="#ffffff" stroke-width="14"/>';
  mid += '<path d="M680 ' + (F - px(2.0)) + ' L800 ' + (F - px(1.25)) + '" stroke="#ffffff" stroke-width="12" opacity="0.8"/>';
  // sink vanity (counter height)
  const cTop = F - px(M.counter);
  mid += '<rect x="620" y="' + cTop + '" width="380" height="' + (F - cTop) + '" fill="#f7f1e6" stroke="#b9c9d2" stroke-width="4"/>';
  mid += '<rect x="600" y="' + (cTop - 18) + '" width="420" height="24" rx="6" fill="#ffffff" stroke="#b9c9d2" stroke-width="4"/>';
  mid += '<ellipse cx="800" cy="' + (cTop - 8) + '" rx="110" ry="16" fill="#d7ecf6" stroke="#9fb8c6" stroke-width="3"/>';
  mid += '<rect x="792" y="' + (cTop - 80) + '" width="16" height="64" rx="6" fill="#b8c2cc"/>';
  // glitter glue tube standing on the sink
  mid += '<g transform="translate(690 ' + (cTop - 20) + ')"><rect x="-14" y="-70" width="28" height="70" rx="7" fill="#f58ac4" stroke="#8a2f62" stroke-width="2.5"/><rect x="-15" y="-44" width="30" height="18" fill="#fff4fb"/><circle cx="0" cy="-34" r="2.5" fill="#ffd84a"/></g>';
  // bathroom door on the left (knock target)
  const knock = sc.knock ? Math.sin(t * 22) * Math.max(0, 1 - t / 1.2) * 3 : 0;
  mid += '<g transform="translate(' + knock.toFixed(2) + ' 0)">' + e5Door(-40, F, 250, "#f3e2c0", 0, "") + '</g>';
  mid += e5Floor("#f4efe6", "#d9d0c2");
  // glitter sparkles floating
  if (sc.sparkle) {
    for (let i = 0; i < 16; i++) {
      const x = 260 + rnd(i, 3) * 620, y = 640 + rnd(i, 5) * 520 - ((t * 40 + i * 30) % 160);
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 5 + i));
      mid += '<path d="M' + x + ' ' + (y - 12) + ' L' + (x + 4) + ' ' + (y - 4) + ' L' + (x + 12) + ' ' + y + ' L' + (x + 4) + ' ' + (y + 4) + ' L' + x + ' ' + (y + 12) + ' L' + (x - 4) + ' ' + (y + 4) + ' L' + (x - 12) + ' ' + y + ' L' + (x - 4) + ' ' + (y - 4) + ' Z" fill="' + ["#ff7fc4", "#ffd84a", "#b48cff", "#7fe0ff"][i % 4] + '" opacity="' + tw.toFixed(2) + '"/>';
    }
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function e5Peas(x, y, s) {
  let o = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
  o += '<rect x="-90" y="-60" width="180" height="120" rx="14" fill="#4f9a4a" stroke="#275a26" stroke-width="4"/>';
  o += '<rect x="-70" y="-40" width="140" height="50" rx="8" fill="#e8f6d8"/>';
  o += '<text x="0" y="-4" text-anchor="middle" font-family="\'Archivo Black\', sans-serif" font-size="30" fill="#2f6b2c">PEAS</text>';
  for (let i = 0; i < 6; i++) o += '<circle cx="' + (-55 + i * 22) + '" cy="34" r="9" fill="#7cc46a" stroke="#2f6b2c" stroke-width="2"/>';
  return o + '</g>';
}

function e5Sock(x, y, s, rot) {
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')">' +
    '<path d="M-30 -80 L30 -80 L30 10 Q30 40 60 40 L84 40 Q100 40 100 58 Q100 76 80 76 L-6 76 Q-30 76 -30 50 Z" fill="#f6f3ec" stroke="#6a6258" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-30 -60 L30 -60 M-30 -40 L30 -40 M-30 -20 L30 -20" stroke="#3d6fd6" stroke-width="9"/>' +
    '<path d="M-30 -80 L30 -80 L30 -70 L-30 -70 Z" fill="#d9d3c6"/></g>';
}

function buildMorningKitchen(tm, t, sc) {
  const F = E5_F;
  let mid = '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (H + 600) + '" fill="' + E5.cream + '"/>';
  mid += e5MorningWindow(700, F - px(2.3), 320, px(1.2), t);
  // upper cabinets
  mid += '<rect x="40" y="' + (F - px(2.4)) + '" width="560" height="' + px(0.72) + '" rx="6" fill="#fdf8ee" stroke="#c9b48e" stroke-width="5"/>';
  mid += '<line x1="320" y1="' + (F - px(2.4)) + '" x2="320" y2="' + (F - px(1.68)) + '" stroke="#c9b48e" stroke-width="5"/>';
  // fridge / freezer on the left
  const frTop = F - px(1.8), frW = px(0.8);
  mid += '<rect x="-60" y="' + frTop + '" width="' + frW + '" height="' + px(1.8) + '" rx="12" fill="#e9eef1" stroke="#8fa3ad" stroke-width="5"/>';
  mid += '<line x1="-60" y1="' + (frTop + px(0.62)) + '" x2="' + (-60 + frW) + '" y2="' + (frTop + px(0.62)) + '" stroke="#8fa3ad" stroke-width="5"/>';
  if (sc.freezer === "open") {
    const k = Math.min(1, t / 0.5);
    // open freezer compartment: cold blue interior, peas and the missing sock
    mid += '<rect x="-60" y="' + frTop + '" width="' + frW + '" height="' + px(0.62) + '" fill="#cfeeff" stroke="#8fa3ad" stroke-width="4"/>';
    mid += e5Peas(-60 + frW * 0.36, frTop + px(0.36), 0.55);
    mid += e5Sock(-60 + frW * 0.72, frTop + px(0.34), 0.5, 70);
    const dw = frW * (1 - k * 0.2);
    mid += '<path d="M-60 ' + frTop + ' L' + (-60 - 70 * k) + ' ' + (frTop + 26) + ' L' + (-60 - 70 * k) + ' ' + (frTop + px(0.62) - 20) + ' L-60 ' + (frTop + px(0.62)) + ' Z" fill="#dfe6ea" stroke="#8fa3ad" stroke-width="4"/>';
    for (let i = 0; i < 5; i++) {
      const yy = frTop + 20 + i * 22 - ((t * 30) % 40);
      mid += '<circle cx="' + (-20 + i * 30) + '" cy="' + yy + '" r="7" fill="#ffffff" opacity="0.55"/>';
    }
  } else {
    mid += '<rect x="' + (-60 + frW - 28) + '" y="' + (frTop + px(0.12)) + '" width="10" height="' + px(0.36) + '" rx="4" fill="#7d9298"/>';
  }
  mid += '<rect x="' + (-60 + frW - 28) + '" y="' + (frTop + px(0.75)) + '" width="10" height="' + px(0.6) + '" rx="4" fill="#7d9298"/>';
  // counter
  const cTop = F - px(M.counter);
  mid += '<rect x="200" y="' + cTop + '" width="' + (W + 100) + '" height="' + (F - cTop) + '" fill="#efe2c8" stroke="#b89a6c" stroke-width="4"/>';
  mid += '<rect x="190" y="' + (cTop - 16) + '" width="' + (W + 120) + '" height="22" rx="4" fill="#fffaf0" stroke="#b89a6c" stroke-width="4"/>';
  // cereal box + mug
  mid += '<rect x="760" y="' + (cTop - 16 - 120) + '" width="90" height="120" rx="4" fill="#f2b23a" stroke="#8a5a12" stroke-width="3"/>';
  mid += '<rect x="900" y="' + (cTop - 16 - 60) + '" width="60" height="60" rx="8" fill="#d7263d" stroke="#7a1422" stroke-width="3"/>';
  mid += e5Floor("#e8d3ad", "#cdb285");
  if (sc.steam) {
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.8 + i * 0.17) % 1;
      const x = (sc.steamX || 560) + Math.sin(t * 3 + i) * 18 + i * 8;
      const y = (sc.steamY || 980) - ph * 260;
      mid += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (16 + ph * 26) + '" ry="' + (22 + ph * 30) + '" fill="#ffffff" opacity="' + ((1 - ph) * 0.55).toFixed(2) + '"/>';
    }
  }
  return { far: "", mid, fore: "", particles: ambientParticles("motes", t) };
}

function buildMorningLiving(tm, t, sc) {
  const F = E5_F;
  let mid = '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (H + 600) + '" fill="#f7ecd6"/>';
  mid += e5MorningWindow(60, F - px(2.35), 300, px(1.3), t);
  // picture frames
  mid += '<rect x="440" y="' + (F - px(2.3)) + '" width="170" height="130" fill="#bfe0f5" stroke="#c9a066" stroke-width="10"/>';
  mid += '<circle cx="525" cy="' + (F - px(2.3) + 70) + '" r="30" fill="#ffd84a"/>';
  // TV on a stand, cartoons glowing
  const tvX = 720, tvTop = F - px(1.75), tvW = 330, tvH = px(0.62);
  mid += '<rect x="' + (tvX - 14) + '" y="' + (tvTop - 14) + '" width="' + (tvW + 28) + '" height="' + (tvH + 28) + '" rx="12" fill="#23262f"/>';
  mid += '<rect x="' + tvX + '" y="' + tvTop + '" width="' + tvW + '" height="' + tvH + '" fill="#7fd3ff"/>';
  // cartoon: bouncing blob character + sun
  const bx = tvX + 70 + ((t * 60) % (tvW - 140));
  const by = tvTop + tvH * 0.62 - Math.abs(Math.sin(t * 5)) * 40;
  mid += '<circle cx="' + (tvX + tvW - 50) + '" cy="' + (tvTop + 40) + '" r="24" fill="#ffe36b"/>';
  mid += '<rect x="' + tvX + '" y="' + (tvTop + tvH * 0.78) + '" width="' + tvW + '" height="' + (tvH * 0.22) + '" fill="#7cc46a"/>';
  mid += '<ellipse cx="' + bx + '" cy="' + by + '" rx="34" ry="' + (30 + Math.abs(Math.sin(t * 5)) * 6) + '" fill="#f27fb8" stroke="#8a2f62" stroke-width="3"/>';
  mid += '<circle cx="' + (bx - 10) + '" cy="' + (by - 6) + '" r="4" fill="#222"/><circle cx="' + (bx + 10) + '" cy="' + (by - 6) + '" r="4" fill="#222"/>';
  mid += '<rect x="' + (tvX + tvW / 2 - 30) + '" y="' + (tvTop + tvH + 14) + '" width="60" height="' + (F - px(0.5) - tvTop - tvH - 14) + '" fill="#3a3d48"/>';
  mid += '<rect x="' + (tvX + 30) + '" y="' + (F - px(0.5)) + '" width="' + (tvW - 60) + '" height="' + px(0.5) + '" fill="#c9a066" stroke="#8a6a3a" stroke-width="4"/>';
  mid += e5Floor("#e2c79c", "#c4a678");
  mid += '<ellipse cx="520" cy="' + (F + 130) + '" rx="520" ry="90" fill="#f2c9d6" opacity="0.8"/>';
  // sofa behind the seated actor: back top ~0.86 m, cushion at scale.js seat cushion height
  const sTop = F - px(0.86), sSeat = F - px(M.seatCushion);
  mid += '<rect x="60" y="' + sTop + '" width="900" height="' + (F - 50 - sTop) + '" rx="36" fill="#6fa8cc" stroke="#345f7d" stroke-width="4"/>';
  mid += '<rect x="100" y="' + sSeat + '" width="820" height="' + (F - 70 - sSeat) + '" rx="20" fill="#86badb" stroke="#345f7d" stroke-width="3"/>';
  mid += '<rect x="40" y="' + (sTop + 60) + '" width="84" height="' + (F - 50 - sTop - 60) + '" rx="26" fill="#5f97bb" stroke="#345f7d" stroke-width="4"/>';
  mid += '<rect x="896" y="' + (sTop + 60) + '" width="84" height="' + (F - 50 - sTop - 60) + '" rx="26" fill="#5f97bb" stroke="#345f7d" stroke-width="4"/>';
  mid += '<rect x="150" y="' + (sTop + 30) + '" width="110" height="80" rx="16" fill="#f2c230" transform="rotate(-8 205 ' + (sTop + 70) + ')"/>';
  // Foreground couch base: covers a seated adult's shins so the pose reads as sitting ON the couch.
  let fore = '<rect x="70" y="' + (F - px(0.30)) + '" width="880" height="' + (F + 70 - (F - px(0.30))) + '" rx="22" fill="#5f97bb" stroke="#345f7d" stroke-width="4"/>';
  fore += '<line x1="380" y1="' + (F - px(0.30) + 8) + '" x2="380" y2="' + (F + 60) + '" stroke="#345f7d" stroke-width="3" opacity="0.6"/>';
  fore += '<line x1="640" y1="' + (F - px(0.30) + 8) + '" x2="640" y2="' + (F + 60) + '" stroke="#345f7d" stroke-width="3" opacity="0.6"/>';
  fore += '<rect x="110" y="' + (F + 66) + '" width="22" height="40" fill="#6b4a2a"/><rect x="888" y="' + (F + 66) + '" width="22" height="40" fill="#6b4a2a"/>';
  return { far: "", mid, fore, particles: ambientParticles("motes", t) };
}

function buildMorningDrive(tm, t, sc) {
  const F = E5_F + 40;
  let far = '<rect x="-300" y="-300" width="' + (W + 600) + '" height="' + (H + 600) + '" fill="url(#xsky_morning)"/>';
  far += '<circle cx="860" cy="300" r="90" fill="#fff3b0"/>';
  let mid = '<rect x="-300" y="' + (F - px(1.2)) + '" width="' + (W + 600) + '" height="' + px(1.2) + '" fill="#cfe3c4"/>';
  // apartment block behind
  mid += '<rect x="-60" y="' + (F - px(4.2)) + '" width="520" height="' + px(3.0) + '" fill="#f1dcc0" stroke="#b89a6c" stroke-width="5"/>';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) mid += '<rect x="' + (0 + c * 160) + '" y="' + (F - px(3.9) + r * 200) + '" width="100" height="130" fill="#bfe0f5" stroke="#ffffff" stroke-width="8"/>';
  mid += '<rect x="-300" y="' + F + '" width="' + (W + 600) + '" height="' + H + '" fill="#bfc5cb"/>';
  // empty car, side view; roof ~1.5 m, wheels on ground
  const cx = 540, wheelR = px(0.33), ground = F + 60;
  const bodyTop = ground - px(0.75), roofTop = ground - px(1.55);
  mid += '<ellipse cx="' + cx + '" cy="' + (ground + 10) + '" rx="470" ry="26" fill="#000" opacity="0.18"/>';
  mid += '<path d="M' + (cx - 440) + ' ' + ground + ' L' + (cx - 440) + ' ' + (bodyTop + 30) + ' Q' + (cx - 430) + ' ' + bodyTop + ' ' + (cx - 360) + ' ' + bodyTop + ' L' + (cx - 250) + ' ' + (roofTop + 20) + ' Q' + (cx - 230) + ' ' + roofTop + ' ' + (cx - 180) + ' ' + roofTop + ' L' + (cx + 170) + ' ' + roofTop + ' Q' + (cx + 230) + ' ' + roofTop + ' ' + (cx + 260) + ' ' + (roofTop + 30) + ' L' + (cx + 350) + ' ' + bodyTop + ' Q' + (cx + 430) + ' ' + bodyTop + ' ' + (cx + 440) + ' ' + (bodyTop + 40) + ' L' + (cx + 440) + ' ' + ground + ' Z" fill="#d7263d" stroke="#6e1220" stroke-width="5" stroke-linejoin="round"/>';
  // windows: empty seats visible
  mid += '<path d="M' + (cx - 330) + ' ' + (bodyTop - 6) + ' L' + (cx - 230) + ' ' + (roofTop + 30) + ' L' + (cx - 10) + ' ' + (roofTop + 30) + ' L' + (cx - 10) + ' ' + (bodyTop - 6) + ' Z" fill="#d8f0fb" stroke="#6e1220" stroke-width="4"/>';
  mid += '<path d="M' + (cx + 10) + ' ' + (bodyTop - 6) + ' L' + (cx + 10) + ' ' + (roofTop + 30) + ' L' + (cx + 160) + ' ' + (roofTop + 30) + ' L' + (cx + 240) + ' ' + (bodyTop - 6) + ' Z" fill="#d8f0fb" stroke="#6e1220" stroke-width="4"/>';
  // empty seat headrests
  for (const hx of [cx - 170, cx + 110]) mid += '<rect x="' + (hx - 26) + '" y="' + (bodyTop - 70) + '" width="52" height="60" rx="14" fill="#5a4a55" opacity="0.85"/>';
  mid += '<line x1="' + cx + '" y1="' + (bodyTop - 6) + '" x2="' + cx + '" y2="' + ground + '" stroke="#6e1220" stroke-width="4"/>';
  for (const wx of [cx - 280, cx + 280]) {
    mid += '<circle cx="' + wx + '" cy="' + (ground - wheelR + 10) + '" r="' + wheelR + '" fill="#1e2028"/>';
    mid += '<circle cx="' + wx + '" cy="' + (ground - wheelR + 10) + '" r="' + (wheelR * 0.45) + '" fill="#c9ced8"/>';
  }
  mid += '<circle cx="' + (cx + 420) + '" cy="' + (bodyTop + 60) + '" r="16" fill="#fff3b0" stroke="#6e1220" stroke-width="3"/>';
  return { far, mid, fore: "", particles: ambientParticles("motes", t) };
}

function e5InsertBg(top, bot) {
  return '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="' + top + '"/><rect x="-240" y="1100" width="' + (W + 480) + '" height="1100" fill="' + bot + '"/>';
}

function buildEp5Prop(name, t, p, sc) {
  let mid = "";
  if (name === "clock_jump") {
    mid += e5InsertBg("#f6ecd9", "#ead9b8");
    mid += '<rect x="-240" y="1080" width="' + (W + 480) + '" height="24" fill="#d8c39c"/>';
    // clock flips from 7:12 to 7:59
    const flip = Math.min(1, Math.max(0, (p - 0.35) / 0.25));
    const cx = 540, cy = 820, r = 330;
    mid += e5WallClock(cx, cy, r, t, flip < 0.5 ? "7:12" : "7:59");
    const label = flip < 0.5 ? "7:12" : "7:59";
    const sy = Math.abs(Math.cos(flip * Math.PI));
    mid += '<g transform="translate(' + cx + ' ' + (cy + r + 110) + ') scale(1 ' + Math.max(0.08, flip > 0 && flip < 1 ? sy : 1).toFixed(3) + ')">';
    mid += '<rect x="-250" y="-80" width="500" height="160" rx="26" fill="#1f2a3a" stroke="#ffd644" stroke-width="6"/>';
    mid += '<text x="0" y="42" text-anchor="middle" font-family="\'Archivo Black\', sans-serif" font-size="120" fill="' + (label === "7:59" ? "#ff6b6b" : "#fcfaf5") + '">' + label + '</text></g>';
  } else if (name === "freezer_sock") {
    mid += e5InsertBg("#e3e9ee", "#cfd8df");
    const k = Math.min(1, p * 2.2);
    // freezer cavity
    mid += '<rect x="90" y="420" width="900" height="760" rx="30" fill="#bfe6fa" stroke="#8fa3ad" stroke-width="14"/>';
    mid += '<rect x="130" y="460" width="820" height="680" rx="20" fill="#d8f2ff"/>';
    for (let i = 0; i < 14; i++) {
      const x = 150 + rnd(i, 2) * 780, y = 480 + rnd(i, 4) * 620;
      mid += '<circle cx="' + x + '" cy="' + y + '" r="' + (4 + rnd(i, 6) * 6) + '" fill="#ffffff" opacity="0.7"/>';
    }
    // shelf
    mid += '<rect x="130" y="980" width="820" height="18" fill="#a9d4ea"/>';
    mid += e5Peas(380, 880, 1.7);
    const pop = 1 + Math.sin(Math.min(1, p * 1.5) * Math.PI) * 0.06;
    mid += '<g transform="translate(720 860) scale(' + pop.toFixed(3) + ')">' + e5Sock(0, 0, 2.2, 18) + '</g>';
    // frost puffs
    for (let i = 0; i < 6; i++) {
      const ph = (t * 0.5 + i * 0.16) % 1;
      mid += '<ellipse cx="' + (200 + i * 130) + '" cy="' + (1180 - ph * 200) + '" rx="' + (30 + ph * 40) + '" ry="' + (18 + ph * 20) + '" fill="#ffffff" opacity="' + ((1 - ph) * 0.5).toFixed(2) + '"/>';
    }
    // open freezer door at the bottom edge
    mid += '<path d="M40 ' + (1240) + ' L1040 1240 L1100 1500 L-20 1500 Z" fill="#e9eef1" stroke="#8fa3ad" stroke-width="10"/>';
    mid += '<rect x="440" y="1300" width="200" height="26" rx="12" fill="#7d9298"/>';
  } else if (name === "glitter_glue") {
    mid += e5InsertBg("#dff0f7", "#f4efe6");
    mid += '<rect x="-240" y="1180" width="' + (W + 480) + '" height="20" fill="#ffffff"/>';
    // big glitter glue stick used as a toothbrush, sparkles
    const wig = Math.sin(t * 10) * 4;
    mid += '<g transform="translate(540 860) rotate(' + (-18 + wig).toFixed(2) + ') scale(3.2)">';
    mid += '<rect x="-22" y="-20" width="44" height="150" rx="14" fill="#f58ac4" stroke="#8a2f62" stroke-width="3"/>';
    mid += '<path d="M-12 -20 L-8 -70 L8 -70 L12 -20 Z" fill="#f7b7dc" stroke="#8a2f62" stroke-width="2.5"/>';
    mid += '<rect x="-23" y="30" width="46" height="40" fill="#fff4fb"/>';
    mid += '<text x="0" y="58" text-anchor="middle" font-family="\'Archivo Black\', sans-serif" font-size="13" fill="#8a2f62">GLITTER</text>';
    mid += '<circle cx="0" cy="-80" r="9" fill="#ffd1ec" stroke="#8a2f62" stroke-width="2"/>';
    mid += '</g>';
    for (let i = 0; i < 22; i++) {
      const x = 120 + rnd(i, 3) * 840, y = 420 + rnd(i, 5) * 760;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 4 + i));
      const rr = 10 + rnd(i, 8) * 12;
      mid += '<path d="M' + x + ' ' + (y - rr) + ' L' + (x + rr * 0.3) + ' ' + (y - rr * 0.3) + ' L' + (x + rr) + ' ' + y + ' L' + (x + rr * 0.3) + ' ' + (y + rr * 0.3) + ' L' + x + ' ' + (y + rr) + ' L' + (x - rr * 0.3) + ' ' + (y + rr * 0.3) + ' L' + (x - rr) + ' ' + y + ' L' + (x - rr * 0.3) + ' ' + (y - rr * 0.3) + ' Z" fill="' + ["#ff7fc4", "#ffd84a", "#b48cff", "#7fe0ff"][i % 4] + '" opacity="' + tw.toFixed(2) + '"/>';
    }
  }
  return { far: "", mid, fore: "", particles: "" };
}

// ---------- Set pack 6: brick row-house street sets & Prop Inserts (Studio v2.5)
function alderBrickPattern(x, y, w, h, dark) {
  let s = "";
  const strokeCol = dark ? "#2a1622" : "#7e2d24";
  const rows = Math.max(4, Math.floor(h / 28));
  for (let r = 1; r < rows; r++) {
    const ry = y + r * 28;
    s += `<line x1="${x}" y1="${ry}" x2="${x + w}" y2="${ry}" stroke="${strokeCol}" stroke-width="1.6" opacity="0.28"/>`;
  }
  return s;
}

function alderDoorbell(x, y, hasCamera, t, dark) {
  if (!hasCamera) {
    // Blank plastic doorbell — no camera, no light
    return `<g transform="translate(${x} ${y})">
      <rect x="-8" y="-16" width="16" height="32" rx="3" fill="${dark ? "#4b5163" : "#d8d3c8"}" stroke="#262a34" stroke-width="2"/>
      <circle cx="0" cy="0" r="4.5" fill="${dark ? "#353a48" : "#b8b1a3"}" stroke="#262a34" stroke-width="1.4"/>
    </g>`;
  }
  // Doorbell camera with blinking green LED
  const blink = Math.sin(t * 7.2) > -0.25;
  let s = `<g transform="translate(${x} ${y})">
    <rect x="-10" y="-22" width="20" height="44" rx="5" fill="#1b2230" stroke="#0d111a" stroke-width="2.2"/>
    <circle cx="0" cy="-9" r="5.5" fill="#0c1018" stroke="#4f6488" stroke-width="1.8"/>
    <circle cx="-1.5" cy="-10.5" r="1.6" fill="#89b8ff" opacity="0.8"/>
    <circle cx="0" cy="9" r="4.5" fill="#2c3548" stroke="#4a5872" stroke-width="1.4"/>`;
  if (blink) {
    s += `<circle cx="5" cy="-16" r="${dark ? 16 : 9}" fill="#2cff72" opacity="${dark ? 0.38 : 0.24}"/>
    <circle cx="5" cy="-16" r="3.4" fill="#2cff72"/>`;
  } else {
    s += `<circle cx="5" cy="-16" r="2.8" fill="#165e30"/>`;
  }
  return s + `</g>`;
}

function alderMailbox(x, baseY, num, dark) {
  const blue = dark ? "#1f4172" : "#2d62a3";
  const blueHi = dark ? "#2a548f" : "#3f7bc4";
  return `<g>
    <rect x="${x - 5}" y="${baseY - 120}" width="10" height="120" fill="${dark ? "#383d4a" : "#6a5a4a"}" stroke="#1c1f28" stroke-width="2"/>
    <path d="M${x - 24} ${baseY - 118} L${x - 24} ${baseY - 146} Q${x - 24} ${baseY - 164} ${x} ${baseY - 164} Q${x + 24} ${baseY - 164} ${x + 24} ${baseY - 146} L${x + 24} ${baseY - 118} Z" fill="${blue}" stroke="#162844" stroke-width="2.6"/>
    <rect x="${x - 20}" y="${baseY - 146}" width="40" height="10" rx="3" fill="${blueHi}" opacity="0.55"/>
    <rect x="${x + 18}" y="${baseY - 154}" width="14" height="6" rx="2" fill="#e04338"/>
    <text x="${x}" y="${baseY - 126}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="18" fill="#f7f4ec">${num}</text>
  </g>`;
}

function alderParcelStack(x, baseY, count, dark) {
  if (!count) return "";
  const cols = dark ? ["#7a5a38", "#876542", "#6e5030"] : ["#d19a5e", "#dda86d", "#c38b50"];
  let s = "";
  const dims = [[92, 54], [80, 48], [68, 42]];
  let curY = baseY;
  for (let i = 0; i < Math.min(3, count); i++) {
    const [bw, bh] = dims[i];
    const bx = x - bw / 2 + (i === 1 ? 5 : i === 2 ? -4 : 0);
    curY -= bh;
    s += `<rect x="${bx}" y="${curY}" width="${bw}" height="${bh}" rx="4" fill="${cols[i]}" stroke="#4a3018" stroke-width="2.6"/>`;
    s += `<rect x="${bx + bw * 0.43}" y="${curY}" width="${bw * 0.14}" height="${bh}" fill="${dark ? "#9c8564" : "#edd2a4"}" opacity="0.88"/>`;
    s += `<rect x="${bx + 10}" y="${curY + 10}" width="28" height="16" rx="2" fill="${dark ? "#b7b3a8" : "#faf7ef"}" stroke="#7e7262" stroke-width="1.2"/>`;
    s += `<line x1="${bx + 14}" y1="${curY + 16}" x2="${bx + 34}" y2="${curY + 16}" stroke="#3e3933" stroke-width="1.8"/>`;
    s += `<line x1="${bx + 14}" y1="${curY + 21}" x2="${bx + 28}" y2="${curY + 21}" stroke="#3e3933" stroke-width="1.5"/>`;
  }
  return s;
}

function alderHouseUnit(x, baseY, w, num, opts, t, dark) {
  const doorH = px(M.houseDoor);
  const wallH = px(3.6);
  const brick = dark ? opts.darkBrick : opts.brick;
  const roof = dark ? "#1a2038" : "#3a3240";
  const doorW = w * 0.34;
  const doorX = x + (w - doorW) / 2;
  let s = `<rect x="${x}" y="${baseY - wallH}" width="${w}" height="${wallH}" fill="${brick}" stroke="#241a24" stroke-width="3.5"/>`;
  s += alderBrickPattern(x + 4, baseY - wallH + 4, w - 8, wallH - 8, dark);
  // Roof
  s += `<path d="M${x - 16} ${baseY - wallH} L${x + w / 2} ${baseY - wallH - px(1.05)} L${x + w + 16} ${baseY - wallH} Z" fill="${roof}" stroke="#1c1824" stroke-width="3.5" stroke-linejoin="round"/>`;
  // Porch awning
  s += `<path d="M${x + 14} ${baseY - doorH - 36} L${x + w - 14} ${baseY - doorH - 36} L${x + w - 4} ${baseY - doorH - 6} L${x + 4} ${baseY - doorH - 6} Z" fill="${dark ? "#222b48" : "#49546b"}" stroke="#1c202c" stroke-width="2.5"/>`;
  // Porch columns
  s += `<rect x="${x + 18}" y="${baseY - doorH - 6}" width="12" height="${doorH + 6}" fill="${dark ? "#7d8699" : "#f2ece1"}" stroke="#2a2d36" stroke-width="2"/>`;
  s += `<rect x="${x + w - 30}" y="${baseY - doorH - 6}" width="12" height="${doorH + 6}" fill="${dark ? "#7d8699" : "#f2ece1"}" stroke="#2a2d36" stroke-width="2"/>`;
  // Door (sized from M.houseDoor)
  s += doorShape(doorX, baseY, doorW, doorH, dark ? "#3a2722" : opts.doorCol, opts.porchLit && dark);
  // House number plaque above door
  s += `<rect x="${x + w / 2 - 26}" y="${baseY - doorH - 30}" width="52" height="24" rx="5" fill="#1e2432" stroke="#e8dfc8" stroke-width="2"/>`;
  s += `<text x="${x + w / 2}" y="${baseY - doorH - 12}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="17" fill="#faf6ec">${num}</text>`;
  // Doorbell on right of door
  s += alderDoorbell(doorX + doorW + 18, baseY - px(1.22), opts.hasCamera, t, dark);
  // Porch light
  const lampOn = dark && opts.porchLit;
  s += `<rect x="${doorX - 24}" y="${baseY - doorH + 34}" width="16" height="26" rx="4" fill="${lampOn ? "#ffe89a" : (dark ? "#353d52" : "#6c7488")}" stroke="#1c202c" stroke-width="2"/>`;
  if (lampOn) s += `<circle cx="${doorX - 16}" cy="${baseY - doorH + 47}" r="145" fill="url(#winGlow)" opacity="0.65"/>`;
  // Concrete steps
  s += `<rect x="${x + 12}" y="${baseY}" width="${w - 24}" height="18" rx="3" fill="${dark ? "#4c546b" : "#b9bec8"}" stroke="#282d38" stroke-width="2"/>`;
  s += `<rect x="${x + 2}" y="${baseY + 18}" width="${w - 4}" height="18" rx="3" fill="${dark ? "#3f475c" : "#a6acb8"}" stroke="#282d38" stroke-width="2"/>`;
  return s;
}

function alderSky(tm, t) {
  if (tm === "night") {
    let s = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#0d142c"/>`;
    s += `<rect x="-240" y="300" width="${W + 480}" height="1100" fill="#182248" opacity="0.55"/>`;
    s += stars(t);
    s += `<circle cx="880" cy="280" r="46" fill="#eef2ff" opacity="0.92"/><circle cx="898" cy="268" r="42" fill="#0d142c"/>`;
    return s;
  }
  if (tm === "morning") {
    return `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#8fc4eb"/>
      <rect x="-240" y="540" width="${W + 480}" height="900" fill="#f7deb8" opacity="0.48"/>
      <circle cx="190" cy="290" r="68" fill="#fff1b8" opacity="0.85"/>`;
  }
  // crisp daytime sky
  return `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#7db7e8"/>
    <ellipse cx="220" cy="260" rx="140" ry="38" fill="#ffffff" opacity="0.72"/>
    <ellipse cx="820" cy="310" rx="160" ry="42" fill="#ffffff" opacity="0.68"/>`;
}

function buildAlderStreet(tm, t, sc) {
  const dark = tm === "night";
  const F = FLOOR.exterior;
  const far = alderSky(tm, t);
  let mid = "";
  // Street sign
  mid += `<rect x="34" y="${F - 410}" width="10" height="410" fill="${dark ? "#3b4256" : "#6c7484"}"/>
    <rect x="12" y="${F - 424}" width="164" height="36" rx="6" fill="${dark ? "#1b4a36" : "#226b49"}" stroke="#f3efe6" stroke-width="2.5"/>
    <text x="94" y="${F - 400}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="18" fill="#faf7ef">ALDER ST</text>`;
  // Three brick porches in a row (#10 Cole, #12 Inez, #14 Neighbor)
  mid += alderHouseUnit(10, F, 330, "10", { brick: "#b5493a", darkBrick: "#492431", doorCol: "#5a3a2a", hasCamera: false, porchLit: false }, t, dark);
  mid += alderHouseUnit(375, F, 330, "12", { brick: "#a33f32", darkBrick: "#412130", doorCol: "#2e5246", hasCamera: true, porchLit: true }, t, dark);
  mid += alderHouseUnit(740, F, 330, "14", { brick: "#bf5242", darkBrick: "#4d2734", doorCol: "#4a382c", hasCamera: false, porchLit: false }, t, dark);
  // Green hedges between houses
  for (const hx of [356, 722]) {
    mid += `<ellipse cx="${hx}" cy="${F - 36}" rx="34" ry="44" fill="${dark ? "#16302a" : "#346e48"}" stroke="#192820" stroke-width="2"/>`;
  }
  // Lawn + sidewalk + curb
  mid += `<rect x="-240" y="${F + 36}" width="${W + 480}" height="150" fill="${dark ? "#18332b" : "#5e9453"}"/>`;
  mid += `<rect x="-240" y="${F + 135}" width="${W + 480}" height="185" fill="${dark ? "#3b4358" : "#c6cbd4"}" stroke="${dark ? "#262c3c" : "#969da8"}" stroke-width="3"/>`;
  mid += `<rect x="-240" y="${F + 320}" width="${W + 480}" height="400" fill="${dark ? "#1d2233" : "#555d6b"}"/>`;
  // Three blue mailboxes along the sidewalk
  mid += alderMailbox(90, F + 152, "10", dark);
  mid += alderMailbox(460, F + 152, "12", dark);
  mid += alderMailbox(830, F + 152, "14", dark);
  // Optional parcel stack on #12 Inez's porch
  if (sc.boxesOnInez) mid += alderParcelStack(596, F, sc.boxesOnInez, dark);
  let fore = "";
  return { far, mid, fore, particles: "" };
}

function buildAlderPorch(tm, t, sc, isInez) {
  const dark = tm === "night";
  const F = FLOOR.exterior;
  const far = alderSky(tm, t);
  const doorH = px(M.houseDoor);
  const brick = dark ? (isInez ? "#412130" : "#492431") : (isInez ? "#a84134" : "#b5493a");
  let mid = "";
  // Full porch brick facade
  mid += `<rect x="-120" y="${F - px(4.2)}" width="${W + 240}" height="${px(4.2)}" fill="${brick}" stroke="#241a24" stroke-width="4"/>`;
  mid += alderBrickPattern(-120, F - px(4.2), W + 240, px(4.2), dark);
  // Porch roof trim
  mid += `<rect x="-140" y="${F - doorH - 74}" width="${W + 280}" height="44" fill="${dark ? "#1f2842" : "#48536a"}" stroke="#1a1e2a" stroke-width="3"/>`;
  // Front door (exact M.houseDoor scale)
  const doorW = 240, doorX = 420;
  mid += doorShape(doorX, F, doorW, doorH, dark ? "#322422" : (isInez ? "#2f5a4b" : "#5e3d2b"), dark && isInez);
  // House number plaque
  const num = isInez ? "12" : "10";
  mid += `<rect x="492" y="${F - doorH - 64}" width="96" height="40" rx="8" fill="#1b2230" stroke="#f0e7d4" stroke-width="3"/>`;
  mid += `<text x="540" y="${F - doorH - 36}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#faf6ec">${num}</text>`;
  // Window on left (sized from M.windowSill to M.windowTop)
  const winTop = yAt(F, M.windowTop), winBot = yAt(F, M.windowSill);
  mid += `<rect x="110" y="${winTop}" width="210" height="${winBot - winTop}" rx="8" fill="${dark ? (isInez ? "#384664" : "#1c2338") : "#9bc5e8"}" stroke="#f3ede0" stroke-width="10"/>`;
  mid += `<line x1="215" y1="${winTop}" x2="215" y2="${winBot}" stroke="#f3ede0" stroke-width="6"/>`;
  mid += `<line x1="110" y1="${(winTop + winBot) / 2}" x2="320" y2="${(winTop + winBot) / 2}" stroke="#f3ede0" stroke-width="6"/>`;
  // Doorbell on right of door
  mid += alderDoorbell(doorX + doorW + 44, F - px(1.24), isInez, t, dark);
  // Porch light
  const lampOn = dark && isInez;
  mid += `<rect x="${doorX - 54}" y="${F - doorH + 54}" width="26" height="40" rx="5" fill="${lampOn ? "#ffe89a" : (dark ? "#353d52" : "#6c7488")}" stroke="#1c202c" stroke-width="2.5"/>`;
  if (lampOn) mid += `<circle cx="${doorX - 41}" cy="${F - doorH + 74}" r="220" fill="url(#winGlow)" opacity="0.62"/>`;
  // Porch floor + steps + yard
  mid += `<rect x="-140" y="${F}" width="${W + 280}" height="46" fill="${dark ? "#4c546b" : "#bec3cd"}" stroke="#282d38" stroke-width="3"/>`;
  mid += `<rect x="-140" y="${F + 46}" width="${W + 280}" height="44" fill="${dark ? "#3d4559" : "#a9afb9"}" stroke="#282d38" stroke-width="3"/>`;
  mid += `<rect x="-140" y="${F + 90}" width="${W + 280}" height="520" fill="${dark ? "#172e28" : "#5a9150"}"/>`;
  // Blue mailbox on right foreground
  mid += alderMailbox(910, F + 150, num, dark);
  // Parcels on Inez's porch
  if (isInez && sc.boxesOnInez) mid += alderParcelStack(730, F, sc.boxesOnInez, dark);
  return { far, mid, fore: "", particles: "" };
}

function buildEp6Prop(name, t, p, sc) {
  let mid = "";
  if (name === "parcel_wrong_porch") {
    // Brick red backdrop + concrete steps + stack of 3 boxes labeled "COLE - #10" sitting under "#12" plaque & blue mailbox
    mid += e5InsertBg("#a84134", "#b8bec8");
    mid += alderBrickPattern(-240, -240, W + 480, 1340, false);
    // House #12 plaque upper right
    mid += `<rect x="690" y="520" width="220" height="106" rx="16" fill="#1b2230" stroke="#f5efe2" stroke-width="7"/>`;
    mid += `<text x="800" y="596" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="68" fill="#faf6ec">12</text>`;
    // Blue mailbox corner on right
    mid += alderMailbox(900, 1260, "12", false);
    // Big crisp stack of 3 parcels on center-left steps
    const drop = Math.min(1, p / 0.25);
    const dy = (1 - drop) * -80;
    mid += `<g transform="translate(0 ${dy.toFixed(1)})">`;
    // Bottom box
    mid += `<rect x="210" y="1020" width="440" height="230" rx="12" fill="#c99156" stroke="#4a3018" stroke-width="7"/>`;
    mid += `<rect x="400" y="1020" width="60" height="230" fill="#ebd09e" opacity="0.9"/>`;
    // Middle box
    mid += `<rect x="245" y="810" width="380" height="210" rx="12" fill="#d9a266" stroke="#4a3018" stroke-width="7"/>`;
    mid += `<rect x="408" y="810" width="54" height="210" fill="#ebd09e" opacity="0.9"/>`;
    // Top box with clear shipping label "COLE / 10 ALDER ST"
    mid += `<rect x="280" y="620" width="320" height="190" rx="12" fill="#cf985c" stroke="#4a3018" stroke-width="7"/>`;
    mid += `<rect x="415" y="620" width="48" height="190" fill="#ebd09e" opacity="0.9"/>`;
    mid += `<rect x="304" y="665" width="230" height="110" rx="8" fill="#fbf8f0" stroke="#6c5f4e" stroke-width="4"/>`;
    mid += `<text x="322" y="706" font-family="'Archivo Black', sans-serif" font-size="30" fill="#1e222c">COLE</text>`;
    mid += `<text x="322" y="746" font-family="'Archivo Black', sans-serif" font-size="26" fill="#c9362b">10 ALDER ST</text>`;
    mid += `</g>`;
  } else if (name === "doorbell_compare") {
    // Split comparison: Left #10 blank doorbell vs Right #12 blinking green camera doorbell
    mid += `<rect x="-240" y="-240" width="780" height="${H + 480}" fill="#9c3c30"/>`;
    mid += `<rect x="540" y="-240" width="780" height="${H + 480}" fill="#1a2644"/>`;
    mid += `<line x1="540" y1="-240" x2="540" y2="${H + 240}" stroke="#f5efe2" stroke-width="10"/>`;
    // Left header #10 COLE
    mid += `<rect x="110" y="470" width="320" height="74" rx="14" fill="#1e2432" stroke="#f5efe2" stroke-width="5"/>`;
    mid += `<text x="270" y="519" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#faf6ec">#10 COLE</text>`;
    // Blank plastic doorbell (large)
    mid += `<rect x="195" y="680" width="150" height="310" rx="18" fill="#d9d4c7" stroke="#2a2d36" stroke-width="8"/>`;
    mid += `<circle cx="270" cy="835" r="38" fill="#b4ad9e" stroke="#2a2d36" stroke-width="6"/>`;
    mid += `<text x="270" y="1095" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#ffd6c8">NO CAMERA</text>`;
    // Right header #12 INEZ
    mid += `<rect x="650" y="470" width="320" height="74" rx="14" fill="#1e2432" stroke="#2cff72" stroke-width="5"/>`;
    mid += `<text x="810" y="519" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#2cff72">#12 INEZ</text>`;
    // Doorbell camera with blinking green LED (large)
    const blink = Math.sin(t * 7.5) > -0.25;
    mid += `<rect x="720" y="660" width="180" height="350" rx="28" fill="#18202e" stroke="#4f6488" stroke-width="8"/>`;
    mid += `<circle cx="810" cy="765" r="52" fill="#0b0f18" stroke="#5b749e" stroke-width="7"/>`;
    mid += `<circle cx="810" cy="765" r="24" fill="#1e3658"/>`;
    mid += `<circle cx="798" cy="752" r="9" fill="#9ac5ff" opacity="0.85"/>`;
    mid += `<circle cx="810" cy="915" r="36" fill="#2c374c" stroke="#5a6b8a" stroke-width="5"/>`;
    if (blink) {
      mid += `<circle cx="858" cy="706" r="56" fill="#2cff72" opacity="0.32"/>`;
      mid += `<circle cx="858" cy="706" r="28" fill="#2cff72" opacity="0.55"/>`;
      mid += `<circle cx="858" cy="706" r="14" fill="#2cff72"/>`;
    } else {
      mid += `<circle cx="858" cy="706" r="12" fill="#175c30"/>`;
    }
    mid += `<text x="810" y="1095" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#2cff72">WATCHING</text>`;
  } else if (name === "camera_blink_night") {
    // Dramatic night indigo close-up of the blinking green doorbell camera
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#0d142c"/>`;
    mid += alderBrickPattern(-240, -240, W + 480, H + 480, true);
    const pulse = 0.5 + 0.5 * Math.sin(t * 10);
    // Camera housing centered
    mid += `<rect x="370" y="540" width="340" height="660" rx="52" fill="#151c2b" stroke="#394b6e" stroke-width="10"/>`;
    mid += `<circle cx="540" cy="740" r="102" fill="#090d16" stroke="#4f6894" stroke-width="10"/>`;
    mid += `<circle cx="540" cy="740" r="50" fill="#152642"/>`;
    mid += `<circle cx="516" cy="716" r="16" fill="#89b8ff" opacity="0.8"/>`;
    mid += `<circle cx="540" cy="1025" r="64" fill="#222d42" stroke="#485a7a" stroke-width="8"/>`;
    // Bright blinking green LED halo
    mid += `<circle cx="634" cy="620" r="${(80 + 70 * pulse).toFixed(1)}" fill="#2cff72" opacity="${(0.18 + 0.28 * pulse).toFixed(2)}"/>`;
    mid += `<circle cx="634" cy="620" r="36" fill="#2cff72" opacity="0.65"/>`;
    mid += `<circle cx="634" cy="620" r="18" fill="#a8ffc4"/>`;
    // Subtle REC badge
    mid += `<rect x="424" y="420" width="232" height="66" rx="14" fill="#0f1829" stroke="#2cff72" stroke-width="5"/>`;
    mid += `<circle cx="468" cy="453" r="12" fill="#2cff72" opacity="${(0.4 + 0.6 * pulse).toFixed(2)}"/>`;
    mid += `<text x="560" y="466" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#2cff72">REC</text>`;
  } else if (name === "doorbell_green_payoff") {
    // Morning close-up of #12 doorbell camera with glowing green ring & crisp brick
    mid += e5InsertBg("#a84134", "#8e3428");
    mid += alderBrickPattern(-240, -240, W + 480, H + 480, false);
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    mid += `<rect x="420" y="410" width="240" height="86" rx="16" fill="#1b2230" stroke="#f5efe2" stroke-width="6"/>`;
    mid += `<text x="540" y="472" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="52" fill="#faf6ec">#12</text>`;
    mid += `<rect x="385" y="545" width="310" height="600" rx="48" fill="#18202e" stroke="#e9e2d2" stroke-width="8"/>`;
    mid += `<circle cx="540" cy="730" r="94" fill="#0b0f18" stroke="#5b749e" stroke-width="9"/>`;
    mid += `<circle cx="540" cy="730" r="44" fill="#1e385c"/>`;
    mid += `<circle cx="518" cy="708" r="15" fill="#a8d0ff" opacity="0.85"/>`;
    mid += `<circle cx="540" cy="995" r="58" fill="#2a354a" stroke="#586a8a" stroke-width="7"/>`;
    // Green LED + radar ring
    mid += `<circle cx="624" cy="618" r="${(64 + 44 * pulse).toFixed(1)}" fill="none" stroke="#2cff72" stroke-width="6" opacity="${(0.75 - 0.55 * pulse).toFixed(2)}"/>`;
    mid += `<circle cx="624" cy="618" r="32" fill="#2cff72" opacity="0.45"/>`;
    mid += `<circle cx="624" cy="618" r="15" fill="#2cff72"/>`;
  }
  return { far: "", mid, fore: "", particles: "" };
}


// ======================= Studio Engine v2.6 — Atmospheric Lighting, Texture & Reflections =======================
// Inspired by @aipractically's code-only lighting Reel (Dec 25, 2026).
// BACKWARDS COMPATIBILITY: every v2.6 effect is OPT-IN. A scene (or the timeline root) must set
//   "v26: true            -> bloom + procedural textures + jagged pines + mist + reflections + tufts
//   "timeShift: true|[a,b]|{from,to}  -> implies v26 and smoothly shifts golden hour (0) -> starry night (1)
//   "mist: false / "fireflies: true|false / "bloom: 0..2  -> optional per-scene tuning
// Existing episodes set none of these, so they render pixel-identical to v2.5.
let TL26 = null;
export function setAtmosphereTimeline(tl) { TL26 = tl || null; }

const clamp26 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp26 = (a, b, k) => a + (b - a) * k;
const ease26 = (k) => { k = clamp26(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hex2rgb = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgb2hex = (c) => "#" + c.map(v => Math.round(clamp26(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const mixHex = (a, b, k) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp26(v, B[i], k))); };
const mixStops = (A, B, k) => A.map((c, i) => mixHex(c, B[i] ?? B[B.length - 1], k));

export function v26Enabled(sc) {
  if (!sc) return false;
  if (sc.v26 === false) return false;
  if (sc.v26 === true || sc.timeShift !== undefined) return true;
  return !!(TL26 && TL26.v26 === true);
}

// 0 = golden hour, 1 = starry night. Returns null when the scene has no timeShift.
export function resolveTimeOfDay(sc, p) {
  if (!sc || sc.timeShift === undefined || sc.timeShift === false) return null;
  const ts = sc.timeShift;
  let a = 0, b = 1;
  if (Array.isArray(ts)) { a = ts[0] ?? 0; b = ts[1] ?? 1; }
  else if (typeof ts === "number") return clamp26(ts);
  else if (typeof ts === "object") { a = ts.from ?? 0; b = ts.to ?? 1; }
  return clamp26(lerp26(a, b, ease26(p)));
}

export function v26Defs() {
  return `
    <filter id="v26-bloom-warm" x="-120%" y="-120%" width="340%" height="340%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="core"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="mid"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="46" result="wide"/>
      <feMerge><feMergeNode in="wide"/><feMergeNode in="mid"/><feMergeNode in="core"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="v26-bloom-soft" x="-80%" y="-80%" width="260%" height="260%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="9"/>
    </filter>
    <filter id="v26-mist-blur" x="-20%" y="-60%" width="140%" height="220%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="14 9"/>
    </filter>
    <filter id="v26-reflect-blur" x="-20%" y="-10%" width="140%" height="120%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="1.6 5"/>
    </filter>
    <filter id="v26-firefly-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3.2"/></filter>
    <filter id="v26-tex-stone" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.055 0.09" numOctaves="4" seed="11" stitchTiles="stitch" result="n"/>
      <feDiffuseLighting in="n" surfaceScale="2.2" diffuseConstant="1.05" lighting-color="#ffffff" result="l"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
      <feColorMatrix in="l" type="saturate" values="0"/>
    </filter>
    <filter id="v26-tex-wood" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.22" numOctaves="3" seed="5" stitchTiles="stitch" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0" result="g"/>
      <feComponentTransfer in="g"><feFuncR type="linear" slope="1.6" intercept="-0.3"/><feFuncG type="linear" slope="1.6" intercept="-0.3"/><feFuncB type="linear" slope="1.6" intercept="-0.3"/></feComponentTransfer>
    </filter>
    <filter id="v26-tex-snow" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="23" stitchTiles="stitch" result="n"/>
      <feDiffuseLighting in="n" surfaceScale="3.4" diffuseConstant="1.0" lighting-color="#ffffff" result="l"><feDistantLight azimuth="200" elevation="38"/></feDiffuseLighting>
      <feColorMatrix in="l" type="saturate" values="0"/>
    </filter>
    <radialGradient id="v26-refl-fade" cx="50%" cy="0%" r="100%"><stop offset="0%" stop-color="#fff" stop-opacity="1"/><stop offset="70%" stop-color="#fff" stop-opacity="0.45"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="v26-refl-fade-lin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0.95"/><stop offset="55%" stop-color="#fff" stop-opacity="0.5"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
  `;
}

// --- 1. Emissive multi-layer bloom: wide atmospheric glow + mid warm spill + bright core ---
export function renderBloomLight(x, y, w, h, color = "#ffc46a", intensity = 1) {
  if (intensity <= 0.01) return "";
  const cx = x + w / 2, cy = y + h / 2;
  const r = Math.max(w, h) / 2;
  const I = Math.min(1.6, intensity);
  const ex = Math.max(w / 2, r * 0.6), ey = Math.max(h / 2, r * 0.6);
  let s = `<g class="v26-bloom" style="mix-blend-mode:screen" pointer-events="none">`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${(ex * 4.2).toFixed(1)}" ry="${(ey * 4.2).toFixed(1)}" fill="${color}" opacity="${(0.13 * I).toFixed(3)}" filter="url(#v26-bloom-soft)"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${(ex * 2.1).toFixed(1)}" ry="${(ey * 2.1).toFixed(1)}" fill="${color}" opacity="${(0.30 * I).toFixed(3)}" filter="url(#v26-bloom-soft)"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${(ex * 1.05).toFixed(1)}" ry="${(ey * 1.05).toFixed(1)}" fill="#fff1c4" opacity="${(0.42 * I).toFixed(3)}" filter="url(#v26-bloom-soft)"/>`;
  s += `</g>`;
  return s;
}

// --- 2. Layered translucent drifting volumetric mist bands ---
export function renderVolumetricMist(t, tint = "#cfdcf2", opacity = 0.3, bands = null) {
  const B = bands || [
    { y: 640, h: 150, sp: 7, op: 0.55, seed: 3 },
    { y: 760, h: 170, sp: -5, op: 0.85, seed: 8 },
    { y: 880, h: 150, sp: 6, op: 0.5, seed: 14 },
  ];
  let defs = "", s = '<g class="v26-mist">';
  B.forEach((b, i) => {
    const id = "v26mist" + i + "_" + Math.round(b.y);
    defs += '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + tint + '" stop-opacity="0"/><stop offset="50%" stop-color="' + tint + '" stop-opacity="' + (opacity * b.op).toFixed(3) + '"/><stop offset="100%" stop-color="' + tint + '" stop-opacity="0"/></linearGradient>';
    const drift = Math.sin(t * 0.17 + i * 1.7) * 50 + t * b.sp * 0.6;
    let d = "M-300 " + (b.y + b.h).toFixed(1) + " L-300 " + b.y.toFixed(1);
    for (let k = 0; k <= 8; k++) {
      const xx = -300 + k * 210;
      const yy = b.y + Math.sin(k * 1.3 + b.seed + t * 0.25) * 22;
      d += " Q" + (xx + 105).toFixed(1) + " " + (yy - 18).toFixed(1) + " " + (xx + 210).toFixed(1) + " " + yy.toFixed(1);
    }
    d += " L1380 " + (b.y + b.h).toFixed(1) + " Z";
    s += '<g transform="translate(' + drift.toFixed(1) + ' 0)" filter="url(#v26-mist-blur)"><path d="' + d + '" fill="url(#' + id + ')"/></g>';
  });
  s += '</g>';
  return '<defs>' + defs + '</defs>' + s;
}

export function renderFireflies(t, amount = 1, y0 = 760, y1 = 1380) {
  if (amount <= 0.01) return "";
  let s = `<g class="v26-fireflies">`;
  const n = 22;
  for (let i = 0; i < n; i++) {
    const x = rnd(i, 41) * W + Math.sin(t * (0.35 + rnd(i, 42) * 0.4) + i) * 46;
    const y = y0 + rnd(i, 43) * (y1 - y0) + Math.cos(t * (0.3 + rnd(i, 44) * 0.3) + i * 1.3) * 30;
    const pulse = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(t * (0.9 + rnd(i, 45) * 1.2) + i * 2.1)), 2);
    const r = 2.6 + rnd(i, 46) * 2.6;
    const op = (pulse * amount).toFixed(3);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 4.2).toFixed(1)}" fill="#ffd36a" opacity="${(pulse * amount * 0.28).toFixed(3)}" filter="url(#v26-firefly-glow)"/>`;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fff3b0" opacity="${op}"/>`;
  }
  s += `</g>`;
  return s;
}

// --- 3. Procedural textures + jagged pine boughs + foreground tufts ---
function v26Texture(kind, x, y, w, h, opacity, blend = "overlay") {
  return `<rect class="v26-tex-${kind}" x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#v26-tex-${kind})" opacity="${opacity}" style="mix-blend-mode:${blend}" pointer-events="none"/>`;
}

function jaggedPineV26(x, y, h, col, snowCol, shadeCol) {
  const w = h * 0.44;
  let s = `<rect x="${(x - w * 0.07).toFixed(1)}" y="${(y - h * 0.12).toFixed(1)}" width="${(w * 0.14).toFixed(1)}" height="${(h * 0.13).toFixed(1)}" fill="#3a2a24"/>`;
  const tiers = 4;
  for (let tier = 0; tier < tiers; tier++) {
    const baseY = y - h * (0.06 + tier * 0.2);       // bottom of this bough
    const tipY = baseY - h * (0.40 - tier * 0.035);  // tip of this bough
    const tw = w * (1 - tier * 0.2);
    const needles = 5;
    // Build outline: tip -> right edge zigzag down -> bottom fringe -> left edge zigzag up
    let right = [], left = [];
    for (let i = 1; i <= needles; i++) {
      const k = i / needles;
      const ex = tw * (0.18 + 0.82 * k);
      const ey = tipY + (baseY - tipY) * k;
      right.push([x + ex, ey + h * 0.012]);                 // needle tip (down-out)
      right.push([x + ex * 0.70, ey - h * 0.028]);           // notch back in
      left.push([x - ex, ey + h * 0.012]);
      left.push([x - ex * 0.70, ey - h * 0.028]);
    }
    let d = `M${x.toFixed(1)} ${tipY.toFixed(1)}`;
    for (const [px_, py_] of right) d += ` L${px_.toFixed(1)} ${py_.toFixed(1)}`;
    // bottom fringe (drooping needle tips)
    const fr = 6;
    for (let i = 0; i <= fr; i++) {
      const fx = x + tw - (2 * tw) * (i / fr);
      const fy = baseY + ((i % 2 === 0) ? h * 0.035 : -h * 0.012);
      d += ` L${fx.toFixed(1)} ${fy.toFixed(1)}`;
    }
    for (let i = left.length - 1; i >= 0; i--) d += ` L${left[i][0].toFixed(1)} ${left[i][1].toFixed(1)}`;
    d += " Z";
    s += `<path d="${d}" fill="${col}" stroke-linejoin="round"/>`;
    // inner shadow on the lower half of each bough for depth
    if (shadeCol) s += `<path d="M${(x - tw * 0.92).toFixed(1)} ${(baseY - h * 0.03).toFixed(1)} Q${x} ${(baseY + h * 0.05).toFixed(1)} ${(x + tw * 0.92).toFixed(1)} ${(baseY - h * 0.03).toFixed(1)} L${(x + tw * 0.8).toFixed(1)} ${(baseY - h * 0.07).toFixed(1)} Q${x} ${(baseY - h * 0.005).toFixed(1)} ${(x - tw * 0.8).toFixed(1)} ${(baseY - h * 0.07).toFixed(1)} Z" fill="${shadeCol}" opacity="0.55"/>`;
    // snow-dusted tips
    if (snowCol) {
      let sd = `M${x.toFixed(1)} ${(tipY - 1).toFixed(1)}`;
      const sn = 3;
      for (let i = 1; i <= sn; i++) {
        const k = i / (sn + 1.2);
        sd += ` L${(x + tw * 0.9 * k).toFixed(1)} ${(tipY + (baseY - tipY) * k + h * 0.012).toFixed(1)} L${(x + tw * 0.62 * k).toFixed(1)} ${(tipY + (baseY - tipY) * k - h * 0.02).toFixed(1)}`;
      }
      sd += ` L${(x + tw * 0.30).toFixed(1)} ${(tipY + (baseY - tipY) * 0.62).toFixed(1)} Q${x} ${(tipY + (baseY - tipY) * 0.50).toFixed(1)} ${(x - tw * 0.30).toFixed(1)} ${(tipY + (baseY - tipY) * 0.62).toFixed(1)}`;
      for (let i = sn; i >= 1; i--) {
        const k = i / (sn + 1.2);
        sd += ` L${(x - tw * 0.62 * k).toFixed(1)} ${(tipY + (baseY - tipY) * k - h * 0.02).toFixed(1)} L${(x - tw * 0.9 * k).toFixed(1)} ${(tipY + (baseY - tipY) * k + h * 0.012).toFixed(1)}`;
      }
      sd += " Z";
      s += `<path d="${sd}" fill="${snowCol}" opacity="0.9"/>`;
    }
  }
  return s;
}

function jaggedPinesLayerV26(y, n, seed, dark, tod) {
  let col = dark ? "#16293d" : "#254a42";
  let snowCol = dark ? "#9fb8dc" : "#e8f1fa";
  let shade = dark ? "#0c1726" : "#17332d";
  if (tod != null) {
    col = mixHex("#2b3f4a", "#142538", tod);
    snowCol = mixHex("#e9dccf", "#9fb8dc", tod);
    shade = mixHex("#1b2c33", "#0b1524", tod);
  }
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = rnd(i, seed) * (W + 260) - 130;
    const py = y + rnd(i, seed + 1) * 55;
    const h = 170 + rnd(i, seed + 2) * 110;
    s += jaggedPineV26(x, py, h, col, snowCol, shade);
  }
  return s;
}

function foregroundTuftsV26(t, dark, snowy = true) {
  let s = `<g class="v26-tufts">`;
  const spots = [[-10, 1870, 1.25], [120, 1905, 1.0], [250, 1862, 0.8], [840, 1866, 0.85], [960, 1908, 1.05], [1085, 1872, 1.3], [420, 1918, 0.55], [660, 1922, 0.5]];
  spots.forEach(([x, y, k], i) => {
    const sway = Math.sin(t * 0.8 + i) * 2.5;
    const blade = dark ? "#1b2c3a" : "#2d4a3a";
    const snowC = dark ? "#a9c0e0" : "#f1f6fd";
    // bush mound
    s += `<ellipse cx="${x}" cy="${y + 20 * k}" rx="${78 * k}" ry="${34 * k}" fill="${snowy ? snowC : blade}" opacity="0.95"/>`;
    for (let b = 0; b < 7; b++) {
      const bx = x + (b - 3) * 17 * k;
      const bh = (46 + rnd(b, i + 3) * 40) * k;
      const lean = (b - 3) * 7 * k + sway;
      s += `<path d="M${bx.toFixed(1)} ${(y + 18 * k).toFixed(1)} Q${(bx + lean * 0.4).toFixed(1)} ${(y - bh * 0.5).toFixed(1)} ${(bx + lean).toFixed(1)} ${(y - bh).toFixed(1)} Q${(bx + lean * 0.5 + 5 * k).toFixed(1)} ${(y - bh * 0.45).toFixed(1)} ${(bx + 6 * k).toFixed(1)} ${(y + 18 * k).toFixed(1)} Z" fill="${blade}"/>`;
      if (snowy) s += `<path d="M${(bx + lean).toFixed(1)} ${(y - bh).toFixed(1)} Q${(bx + lean * 0.7).toFixed(1)} ${(y - bh * 0.72).toFixed(1)} ${(bx + lean * 0.55 - 4 * k).toFixed(1)} ${(y - bh * 0.62).toFixed(1)} L${(bx + lean * 0.6 + 4 * k).toFixed(1)} ${(y - bh * 0.66).toFixed(1)} Z" fill="${snowC}"/>`;
    }
  });
  s += `</g>`;
  return s;
}

// --- 4. Shimmering wet-street / puddle / water reflections ---
// lights: [{ x, color, w (half-width), strength }]
export function renderReflectionPool(x, y, w, h, colors, t, lights = null) {
  const cols = colors && colors.length ? colors : ["#ffd27a"];
  const L = lights || cols.map((c, i) => ({ x: x + w * ((i + 0.5) / cols.length), color: c, w: w / cols.length * 0.22, strength: 1 }));
  const uid = "v26r" + Math.round(x) + "_" + Math.round(y);
  let defs = '<linearGradient id="' + uid + 'fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0.95"/><stop offset="50%" stop-color="#fff" stop-opacity="0.5"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  defs += '<mask id="' + uid + 'mask" maskUnits="userSpaceOnUse" x="' + (x - 300) + '" y="' + (y - 20) + '" width="' + (w + 600) + '" height="' + (h + 60) + '"><rect x="' + (x - 300) + '" y="' + (y - 20) + '" width="' + (w + 600) + '" height="' + (h + 60) + '" fill="url(#' + uid + 'fade)"/></mask>';
  let s = '<g class="v26-reflection"><defs>' + defs + '</defs><g mask="url(#' + uid + 'mask)">';
  // broken, vertically stretched shimmer slices (soft blur) — screen blend adds light on wet ground
  s += '<g filter="url(#v26-reflect-blur)" style="mix-blend-mode:screen">';
  L.forEach((li, i) => {
    const st = li.strength ?? 1;
    const hw = li.w ?? 40;
    const rows = 22;
    for (let k = 0; k < rows; k++) {
      const kk = k / rows;
      const yy = y + kk * h;
      const wob = Math.sin(t * 1.9 + k * 1.3 + i * 1.1) * (4 + kk * 14);
      const ww = hw * (0.85 + kk * 1.5) * (0.55 + 0.45 * rnd(k, i + 3)) * (0.85 + 0.15 * Math.sin(t * 2.7 + k * 0.8 + i));
      const rh = (h / rows) * (0.42 + 0.3 * rnd(k, i + 7));
      const gap = rnd(k, i + 11) > 0.82 ? 0.25 : 1; // occasional broken gaps = rippled water
      s += '<rect x="' + (li.x + wob - ww).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (ww * 2).toFixed(1) + '" height="' + rh.toFixed(1) + '" rx="' + (rh / 2).toFixed(1) + '" fill="' + li.color + '" opacity="' + Math.min(0.95, 1.0 * st * gap * (1 - kk * 0.5)).toFixed(3) + '"/>';
    }
  });
  s += '</g>';
  // crisp shimmering highlights riding on the ripples
  L.forEach((li, i) => {
    const st = li.strength ?? 1;
    for (let k = 0; k < 11; k++) {
      const kk = k / 11;
      const yy = y + 6 + kk * h * 0.85;
      const wob = Math.sin(t * 2.4 + k * 1.9 + i) * (3 + kk * 12);
      const ww = (li.w ?? 40) * (0.18 + kk * 0.3) * (0.6 + 0.4 * Math.abs(Math.sin(t * 3.3 + k * 1.3)));
      s += '<rect x="' + (li.x + wob - ww).toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + (ww * 2).toFixed(1) + '" height="3.2" rx="1.6" fill="#fff6d8" opacity="' + Math.min(0.95, 0.9 * st * (1 - kk * 0.75)).toFixed(3) + '"/>';
    }
  });
  s += '</g></g>';
  return s;
}

// ---------- Per-set v2.6 composition ----------
const V26_SETS = new Set(["neighbors", "bus_stop", "bakery_ext", "street_sweep", "town_storm", "road_night", "alder_street"]);

function v26SkyOverride(tod, t) {
  // golden hour -> dusk -> starry night
  const GOLD = ["#3d4f8f", "#b9707f", "#f2a15f", "#ffd28a"];
  const DUSK = ["#1f2454", "#6e4678", "#d4736c", "#f5b06e"];
  const NIGHT = ["#050b1f", "#0c1838", "#172a55", "#263c6b"];
  const stops = tod < 0.5 ? mixStops(GOLD, DUSK, tod / 0.5) : mixStops(DUSK, NIGHT, (tod - 0.5) / 0.5);
  let s = `<linearGradient id="v26sky" x1="0" y1="0" x2="0" y2="1">${stops.map((c, i) => `<stop offset="${(i / 3 * 100).toFixed(1)}%" stop-color="${c}"/>`).join("")}</linearGradient>`;
  s += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="url(#v26sky)"/>`;
  // low golden sun fading as night falls
  const sunOp = clamp26(1 - tod * 1.6);
  if (sunOp > 0) {
    s += `<circle cx="540" cy="${(860 + tod * 160).toFixed(1)}" r="560" fill="url(#horizonGlow)" opacity="${sunOp.toFixed(3)}"/>`;
    s += `<circle cx="540" cy="${(900 + tod * 150).toFixed(1)}" r="92" fill="#fff3cf" opacity="${(0.9 * sunOp).toFixed(3)}"/>`;
  }
  const starOp = clamp26((tod - 0.35) / 0.5);
  if (starOp > 0) s += `<g opacity="${starOp.toFixed(3)}">${stars(t)}</g>`;
  const moonOp = clamp26((tod - 0.55) / 0.4);
  if (moonOp > 0) {
    s += `<g opacity="${moonOp.toFixed(3)}"><circle cx="840" cy="270" r="170" fill="#a8c9ff" opacity="0.12"/><circle cx="840" cy="270" r="54" fill="#f5f1de"/><circle cx="822" cy="258" r="11" fill="#dcd6be" opacity="0.7"/><circle cx="858" cy="284" r="7" fill="#dcd6be" opacity="0.6"/></g>`;
  }
  return s;
}

function applyV26(res, sc, t, p) {
  const bg = sc.bg;
  if (!V26_SETS.has(bg)) return res;
  const tm = sc.time || "dawn";
  const tod = resolveTimeOfDay(sc, p);
  const dark = tod != null ? tod > 0.55 : isDark(tm);
  // night factor drives bloom strength: golden hour subtle, night full
  const nightK = tod != null ? tod : (dark ? 1 : (tm === "dusk" || tm === "evening" || tm === "dawn" || tm === "predayn" ? 0.7 : 0.35));
  const bloomMul = (sc.bloom ?? 1) * lerp26(0.55, 1.0, nightK);
  const B = (x, y, w, h, c, k = 1) => renderBloomLight(x, y, w, h, c, bloomMul * k);

  let far = res.far, mid = res.mid, fore = res.fore || "", particles = res.particles || "";

  // time-of-day sky: swap the sky rect fill (first url(#xsky_*)) for the interpolated gradient
  if (tod != null && far.includes("url(#xsky_")) {
    far = far.replace(/<rect x="-240" y="-240" width="\d+" height="\d+" fill="url\(#xsky_[a-z]+\)"\/>/, "");
    far = v26SkyOverride(tod, t) + far.replace(stars(t), "");
  }

  // jagged pines: rebuild far pine layer when this set uses pinesLayer
  const pineCfg = { bus_stop: [830, 10, 5], street_sweep: [830, 9, 8], bakery_ext: [800, 8, 5], town_storm: [820, 8, 3], road_night: [860, 10, 6] }[bg];
  if (pineCfg) {
    const ptm = bg === "town_storm" ? "storm" : bg === "road_night" ? "rainnight" : tm;
    far = far.replace(pinesLayer(pineCfg[0], pineCfg[1], pineCfg[2], ptm), jaggedPinesLayerV26(pineCfg[0], pineCfg[1], pineCfg[2], tod != null ? tod > 0.55 : isDark(ptm), tod));
  }
  // neighbors has no pines: add jagged snow pines behind the houses
  if (bg === "neighbors") far += jaggedPinesLayerV26(760, 7, 12, dark, tod);

  // volumetric mist over distant hills / horizon
  if (sc.mist !== false) {
    const tint = tod != null ? mixHex("#ffd2a6", "#7f97c8", tod) : (dark ? "#7f97c8" : "#f3dcc8");
    far += renderVolumetricMist(t, tint, dark ? 0.26 : 0.30);
  }

  // procedural surface textures
  if (bg === "bakery_ext" || bg === "alder_street") mid += v26Texture("stone", -300, 560, W + 600, 800, 0.42);
  if (bg === "neighbors" || bg === "street_sweep" || bg === "town_storm") mid += v26Texture("stone", -300, 600, W + 600, 740, 0.30);
  if (bg === "neighbors" || bg === "alder_street") mid += v26Texture("wood", -300, 560, W + 600, 780, 0.16);
  const snowy = bg !== "alder_street";
  if (snowy) mid += v26Texture("snow", -300, bg === "road_night" || bg === "street_sweep" ? 1180 : 1240, W + 600, 1000, 0.55);
  else mid += v26Texture("stone", -300, 1340, W + 600, 900, 0.38);

  // emissive bloom per set (positions taken from each builder's window / lamp geometry)
  const F = 1330;
  if (bg === "neighbors") {
    const dh = px(M.door);
    for (const [hx, lit, porch] of [[-40, true, tm !== "night"], [580, false, true]]) {
      const w = 540;
      if (lit) for (const ux of [hx + w * 0.14, hx + w * 0.62]) mid += B(ux, F - px(4.1), w * 0.24, px(1.1), "#ffc25a", 0.9);
      if (porch) mid += B(hx + w * 0.7, F - dh + 20, 22, 34, "#ffd27a", 1.15);
      mid += B(hx + w * 0.36, F - dh, w * 0.28, dh * 0.44, "#ffd27a", porch ? 0.6 : 0.3);
    }
  } else if (bg === "bus_stop") {
    const lit = dark || tm === "dawn" || tod != null;
    if (lit) {
      for (const [hx, hw] of [[-50, 270], [860, 270]]) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) mid += B(hx + hw * (0.26 + c * 0.48) - 24, 1100 - (hx < 0 ? 310 : 330) + 46 + r * 96, 48, 62, "#ffc25a", 0.75);
      mid += B(130 - 20, 1265 - 360 - 44, 40, 46, "#ffd98a", 1.2);
    }
    const bx = sc.busX ?? -30;
    mid += B(bx + 880, 1295 - 168, 26, 34, "#fff1b8", dark ? 1.25 : 0.7);
  } else if (bg === "bakery_ext") {
    const lit = dark || tm === "predayn" || tod != null;
    const upY = F - px(3.45);
    for (const ux of [190 + 110 - 70, 450, 670]) mid += B(ux, upY, 110, 70, "#ffc25a", lit ? 0.85 : 0.25);
    mid += B(190, F - px(2.3), 300, px(1.75), "#ffd27a", 0.9);
    mid += B(590, F - px(M.door), px(0.95), px(M.door) * 0.44, "#ffd27a", 0.6);
    if (dark || tm === "dawn" || tm === "predayn" || tod != null) mid += B(1010 - 20, F + 30 - px(4.2) - 44, 40, 46, "#ffd98a", 1.2);
  } else if (bg === "street_sweep") {
    const lit = dark || tm === "dawn" || tod != null;
    for (const [hx, hw, hh] of [[-50, 270, 310], [310, 240, 290], [800, 290, 330]]) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) mid += B(hx + hw * (0.26 + c * 0.48) - 24, 1100 - hh + 46 + r * 96, 48, 62, "#ffc25a", lit ? 0.7 : 0.2);
    if (lit) { mid += B(150 - 20, 1300 - 360 - 44, 40, 46, "#ffd98a", 1.2); mid += B(940 - 20, 1300 - 360 - 44, 40, 46, "#ffd98a", 1.2); }
  } else if (bg === "town_storm") {
    for (const [hx, hw, hh] of [[-60, 300, 320], [330, 260, 300], [760, 320, 340]]) for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) mid += B(hx + hw * (0.26 + c * 0.48) - 24, 1120 - hh + 46 + r * 96, 48, 62, "#ffc25a", 0.75);
    mid += B(540 - 20, 1300 - px(4.2) - 44, 40, 46, "#ffd98a", 1.2);
  } else if (bg === "road_night") {
    mid += B(180 - 20, 1240 - px(4.2) - 44, 40, 46, "#ffd98a", 1.25);
    mid += B(600, 1250 - 214, 100, 78, "#ffd98a", 0.8);
  } else if (bg === "alder_street") {
    if (tm === "night" || tod != null) {
      const Fe = FLOOR.exterior;
      const dh = px(M.houseDoor);
      const doorX = 375 + (330 - 330 * 0.34) / 2;
      mid += B(doorX - 24, Fe - dh + 34, 16, 26, "#ffd98a", 1.25);
      mid += B(doorX, Fe - dh, 330 * 0.34, dh * 0.44, "#ffd27a", 0.55);
    }
  }

  // shimmering reflections on wet ground / puddles
  const wet = 0.55 + 0.45 * nightK;
  if (bg === "neighbors") {
    mid += renderReflectionPool(250, 1360, 600, 520, null, t, [
      { x: 150, color: "#ffc25a", w: 46, strength: 0.8 * wet },
      { x: 338, color: "#ffc25a", w: 46, strength: 0.8 * wet },
      { x: 969, color: "#ffd27a", w: 34, strength: 1.0 * wet },
    ]);
  } else if (bg === "town_storm") {
    mid += renderReflectionPool(300, 1330, 520, 520, null, t, [
      { x: 540, color: "#ffd98a", w: 40, strength: 1.0 * wet },
      { x: 380, color: "#ffc25a", w: 36, strength: 0.6 * wet },
      { x: 720, color: "#ffc25a", w: 36, strength: 0.6 * wet },
    ]);
  } else if (bg === "road_night") {
    mid += renderReflectionPool(120, 1290, 760, 600, null, t, [
      { x: 180, color: "#ffd98a", w: 38, strength: 1.0 * wet },
      { x: 650, color: "#ffd98a", w: 44, strength: 0.7 * wet },
    ]);
  } else if (bg === "bus_stop") {
    const bx = sc.busX ?? -30;
    mid += renderReflectionPool(40, 1330, 1000, 520, null, t, [
      { x: 130, color: "#ffd98a", w: 36, strength: 0.95 * wet },
      { x: bx + 893, color: "#fff1b8", w: 30, strength: 0.8 * wet },
    ]);
  }

  // foreground grass / snowy bush tufts
  if (sc.tufts !== false) fore += foregroundTuftsV26(t, dark, snowy);

  // fireflies / warm light motes (night, or fading in during a dusk->night shift)
  const ffDefault = tod != null ? clamp26((tod - 0.4) / 0.45) : (dark ? 1 : 0);
  const ff = sc.fireflies === false ? 0 : sc.fireflies === true ? 1 : ffDefault;
  if (ff > 0) particles += renderFireflies(t, ff);

  return { ...res, far, mid, fore, particles };
}


// ---------- Set pack 7: bright fluorescent grocery store
const E7_F = FLOOR.interior;

function e7MilkCarton(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-22 36 L-22 -20 L0 -36 L22 -20 L22 36 Z" fill="#2b7cd3" stroke="#143a66" stroke-width="3.2" stroke-linejoin="round"/>
    <polygon points="-22,-20 0,-36 22,-20" fill="#5da4ef" stroke="#143a66" stroke-width="2.6" stroke-linejoin="round"/>
    <rect x="-16" y="-8" width="32" height="30" rx="4" fill="#f7fbff"/>
    <rect x="-12" y="1" width="24" height="9" rx="2" fill="#2b7cd3"/>
  </g>`;
}

function buildSelfCheckout(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const counterY = yAt(E7_F, M.counter); // ~1128
  // Far: bright fluorescent grocery store back wall + ceiling lights + intercom
  let far = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#dceee8"/>`;
  // Ceiling band
  far += `<rect x="-240" y="-240" width="${W + 480}" height="640" fill="#eef6f3"/>`;
  far += `<line x1="-240" y1="400" x2="${W + 240}" y2="400" stroke="#b5cfc6" stroke-width="6"/>`;
  // Overhead fluorescent light tubes
  for (const lx of [120, 460, 800]) {
    far += `<rect x="${lx}" y="352" width="200" height="24" rx="10" fill="#ffffff" stroke="#a6c2b9" stroke-width="3"/>`;
    if (v26) far += renderBloomLight(lx, 348, 200, 28, "#e6fff7", 0.42);
  }
  // Subtle cool mint wall tile grid
  for (let gx = -120; gx <= W + 120; gx += 120) {
    far += `<line x1="${gx}" y1="400" x2="${gx}" y2="${E7_F}" stroke="#c4ddd5" stroke-width="2" opacity="0.65"/>`;
  }
  for (let gy = 520; gy <= E7_F; gy += 120) {
    far += `<line x1="-240" y1="${gy}" x2="${W + 240}" y2="${gy}" stroke="#c4ddd5" stroke-width="2" opacity="0.65"/>`;
  }
  // Grocery aisle hanging sign
  far += `<rect x="115" y="455" width="315" height="72" rx="12" fill="#1d2d4a" stroke="#f4f8f7" stroke-width="4"/>`;
  far += `<text x="272" y="502" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#eef7f4">SELF-CHECKOUT</text>`;
  // Overhead PA Intercom Speaker (upper left)
  far += `<g transform="translate(150 585)">
    <rect x="-54" y="-32" width="108" height="64" rx="10" fill="#cfd8df" stroke="#364254" stroke-width="4"/>
    <line x1="-34" y1="-14" x2="34" y2="-14" stroke="#536175" stroke-width="4"/>
    <line x1="-34" y1="0" x2="34" y2="0" stroke="#536175" stroke-width="4"/>
    <line x1="-34" y1="14" x2="34" y2="14" stroke="#536175" stroke-width="4"/>
  </g>`;
  if (sc.intercom) {
    const pulse = (t * 3.5) % 1;
    for (let k = 0; k < 3; k++) {
      const r = 48 + ((pulse + k * 0.33) % 1) * 95;
      const op = Math.max(0, 1 - (r - 48) / 95) * 0.85;
      far += `<path d="M${150 + r * 0.55} ${585 - r * 0.45} A${r} ${r} 0 0 1 ${150 + r * 0.55} ${585 + r * 0.65}" fill="none" stroke="#ff5e3a" stroke-width="6" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`;
    }
  }

  // Mid: Customer-service navy glass booth behind Lane 4 + floor + Lane 4 kiosk
  let mid = "";
  // Navy customer-service glass booth (back right)
  mid += `<rect x="700" y="700" width="420" height="${E7_F - 700}" fill="#1a2942"/>`;
  mid += `<rect x="724" y="740" width="372" height="330" rx="8" fill="#233a5c" stroke="#121d30" stroke-width="6"/>`;
  // Tiny glowing monitor & Tessa silhouette inside the booth
  mid += `<rect x="860" y="965" width="90" height="60" rx="6" fill="#264b68" stroke="#0f1826" stroke-width="3"/>`;
  mid += `<rect x="868" y="973" width="74" height="44" rx="3" fill="#4ce0c6" opacity="0.75"/>`;
  mid += `<circle cx="815" cy="915" r="24" fill="#2d3448"/><path d="M785 1068 Q815 950 845 1068 Z" fill="#2d3448"/>`;
  // Glass sheen over booth window
  mid += `<rect x="724" y="740" width="372" height="330" rx="8" fill="#b7e2f2" opacity="0.18"/>`;
  mid += `<polygon points="750,740 815,740 765,1070 724,1070" fill="#ffffff" opacity="0.16"/>`;
  mid += `<rect x="735" y="712" width="230" height="24" rx="5" fill="#0f192b"/><text x="850" y="730" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="16" fill="#a8d8ff">SERVICE / IT</text>`;

  // Grocery floor
  mid += `<rect x="-240" y="${E7_F}" width="${W + 480}" height="${H - E7_F + 240}" fill="#c6d8d2"/>`;
  mid += `<line x1="-240" y1="${E7_F}" x2="${W + 240}" y2="${E7_F}" stroke="#7f9c94" stroke-width="6"/>`;
  for (let fx = -120; fx <= W + 240; fx += 180) {
    mid += `<line x1="${fx}" y1="${E7_F}" x2="${fx - 120}" y2="${H + 200}" stroke="#aec4bd" stroke-width="3" opacity="0.6"/>`;
  }
  if (v26) mid += v26Texture("stone", -240, E7_F, W + 480, H - E7_F + 240, 0.14);

  // Lane 4 Self-Checkout Kiosk Unit (centered x=420..695)
  // Tall beacon pole
  mid += `<rect x="646" y="655" width="18" height="${counterY - 655}" fill="#7f8c9b" stroke="#2c3645" stroke-width="4"/>`;
  mid += `<rect x="606" y="725" width="98" height="50" rx="10" fill="#1d2d4a" stroke="#eef6f3" stroke-width="4"/>`;
  mid += `<text x="655" y="759" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="24" fill="#ffffff">LANE 4</text>`;
  // Beacon dome on top of pole
  const bMode = sc.beacon || "off";
  const bSpeed = bMode === "fast_red" ? 14 : bMode === "red" ? 7 : 4;
  const bPulse = 0.65 + 0.35 * Math.sin(t * bSpeed);
  const bCol = bMode === "amber" ? "#f5a623" : (bMode === "red" || bMode === "fast_red") ? "#ff3344" : "#8d9aa8";
  mid += `<rect x="633" y="646" width="44" height="16" rx="4" fill="#3a4454"/>`;
  mid += `<path d="M636 646 Q655 604 674 646 Z" fill="${bCol}" stroke="#232a36" stroke-width="3.5"/>`;
  if (bMode !== "off" && v26) {
    mid += renderBloomLight(632, 610, 46, 40, bCol, (bMode === "fast_red" ? 1.15 : 0.85) * bPulse);
  }

  // Kiosk base cabinet
  mid += `<rect x="400" y="${counterY}" width="295" height="${E7_F - counterY}" rx="12" fill="#e5ecea" stroke="#31404f" stroke-width="5"/>`;
  mid += `<rect x="400" y="${counterY}" width="295" height="32" rx="6" fill="#233754"/>`;
  // Bagging scale platform (left side of kiosk)
  mid += `<rect x="408" y="${counterY - 12}" width="118" height="16" rx="5" fill="#9fb0bd" stroke="#31404f" stroke-width="3.5"/>`;
  if (sc.milkOnScale) {
    // Shopping bag + blue milk carton sitting squarely on scale
    mid += `<path d="M430 ${counterY - 12} L424 ${counterY - 78} L508 ${counterY - 78} L502 ${counterY - 12} Z" fill="#f7f5ee" stroke="#7a8490" stroke-width="3" opacity="0.88"/>`;
    mid += e7MilkCarton(466, counterY - 48, 0.86);
  }
  // Scanner glass pad (center)
  mid += `<rect x="536" y="${counterY - 8}" width="84" height="10" rx="3" fill="#263345"/>`;
  if (sc.scanBeam) {
    const beamOp = 0.5 + 0.35 * Math.sin(t * 16);
    mid += `<polygon points="578,${counterY - 8} 510,${counterY - 135} 646,${counterY - 135}" fill="#ff3b4e" opacity="${(beamOp * 0.42).toFixed(2)}"/>`;
    mid += `<line x1="540" y1="${counterY - 45}" x2="616" y2="${counterY - 45}" stroke="#ff2e44" stroke-width="5" opacity="${beamOp.toFixed(2)}"/>`;
  }
  // Touchscreen monitor stand & housing
  mid += `<rect x="582" y="${counterY - 74}" width="26" height="74" fill="#3b4859"/>`;
  mid += `<rect x="524" y="${counterY - 196}" width="144" height="126" rx="12" fill="#1d2636" stroke="#0e141f" stroke-width="5"/>`;
  const sm = sc.screenMode || "idle";
  const scrCol = sm === "amber_place" ? "#f5a623" : (sm === "red_unexpected" || sm === "crimson_override" || sm === "attitude") ? "#e82c3e" : sm === "cyan_freeze" ? "#26d6ff" : "#22bfa0";
  mid += `<rect x="534" y="${counterY - 186}" width="124" height="106" rx="7" fill="${scrCol}"/>`;
  if (sm === "smiley") {
    mid += `<circle cx="578" cy="${counterY - 144}" r="7" fill="#0f2b26"/><circle cx="614" cy="${counterY - 144}" r="7" fill="#0f2b26"/>`;
    mid += `<path d="M570 ${counterY - 118} Q596 ${counterY - 96} 622 ${counterY - 118}" fill="none" stroke="#0f2b26" stroke-width="6" stroke-linecap="round"/>`;
  } else {
    mid += `<rect x="548" y="${counterY - 166}" width="96" height="14" rx="4" fill="#ffffff" opacity="0.9"/>`;
    mid += `<rect x="556" y="${counterY - 140}" width="80" height="12" rx="4" fill="#ffffff" opacity="0.82"/>`;
    mid += `<rect x="566" y="${counterY - 116}" width="60" height="12" rx="4" fill="#fff2a6" opacity="0.9"/>`;
  }
  if (v26) mid += renderBloomLight(534, counterY - 186, 124, 106, scrCol, 0.35);

  // Receipt printer slot + optional animated 6-foot curling receipt ribbon
  mid += `<rect x="634" y="${counterY - 26}" width="42" height="12" rx="3" fill="#1b2230"/>`;
  let fore = "";
  if (sc.receiptRibbon) {
    const wave = Math.sin(t * 7) * 14;
    const grow = Math.min(1, t / 1.4);
    fore += `<path d="M655 ${counterY - 18} C${695 + wave} ${counterY + 45} ${615 - wave} ${counterY + 120} ${665 + wave * 0.7} ${counterY + 195 * grow} C${720 - wave} ${E7_F - 10} ${590 + wave} ${E7_F + 38} ${470 + wave * 0.5} ${E7_F + 26}" fill="none" stroke="#fcfbf7" stroke-width="26" stroke-linecap="round"/>`;
    fore += `<path d="M655 ${counterY - 18} C${695 + wave} ${counterY + 45} ${615 - wave} ${counterY + 120} ${665 + wave * 0.7} ${counterY + 195 * grow} C${720 - wave} ${E7_F - 10} ${590 + wave} ${E7_F + 38} ${470 + wave * 0.5} ${E7_F + 26}" fill="none" stroke="#7d8a99" stroke-width="3" stroke-dasharray="8 10"/>`;
  }
  return { far, mid, fore, particles: "" };
}

function buildServiceBooth(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const deskY = yAt(E7_F, M.counter);
  let far = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#17243b"/>`;
  // Tech booth back wall + server rack LEDs
  far += `<rect x="80" y="420" width="240" height="720" rx="10" fill="#101a2c" stroke="#283c5e" stroke-width="5"/>`;
  for (let i = 0; i < 6; i++) {
    const col = i % 2 === 0 ? "#4ce0c6" : "#9be53c";
    const blink = 0.55 + 0.45 * Math.sin(t * 5 + i * 1.4);
    far += `<circle cx="130" cy="${500 + i * 70}" r="7" fill="${col}" opacity="${blink.toFixed(2)}"/>`;
    far += `<rect x="155" y="${494 + i * 70}" width="120" height="12" rx="4" fill="#233756"/>`;
  }
  // Desk + glowing IT monitor
  let mid = `<rect x="-240" y="${deskY}" width="${W + 480}" height="${H - deskY + 240}" fill="#23324a"/>`;
  mid += `<rect x="-240" y="${deskY}" width="${W + 480}" height="24" fill="#3b4f6e"/>`;
  mid += `<rect x="140" y="${deskY - 190}" width="240" height="160" rx="12" fill="#0f1724" stroke="#455b7a" stroke-width="5"/>`;
  mid += `<rect x="154" y="${deskY - 176}" width="212" height="132" rx="6" fill="#143b4a"/>`;
  mid += `<text x="172" y="${deskY - 134}" font-family="'Archivo Black', sans-serif" font-size="22" fill="#9be53c">LANE_4.SH</text>`;
  mid += `<text x="172" y="${deskY - 100}" font-family="'Archivo Black', sans-serif" font-size="18" fill="#63f0d8">&gt; OVERRIDE OK</text>`;
  if (v26) mid += renderBloomLight(154, deskY - 176, 212, 132, "#4ce0c6", 0.42);
  // Foreground glass frame & subtle reflection streaks (Tessa sits cleanly behind the glass!)
  let fore = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#a8ddf2" opacity="0.08"/>`;
  fore += `<polygon points="120,-240 240,-240 60,${H + 240} -60,${H + 240}" fill="#ffffff" opacity="0.09"/>`;
  fore += `<polygon points="840,-240 900,-240 720,${H + 240} 660,${H + 240}" fill="#ffffff" opacity="0.07"/>`;
  fore += `<rect x="-240" y="310" width="${W + 480}" height="34" fill="#121e33"/>`;
  fore += `<rect x="40" y="310" width="32" height="${H}" fill="#121e33"/>`;
  fore += `<rect x="1008" y="310" width="32" height="${H}" fill="#121e33"/>`;
  return { far, mid, fore, particles: "" };
}

function buildGroceryExit(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const doorTop = yAt(E7_F, M.door); // ~877
  // Warm golden morning sun outside through wide open sliding glass doors
  let far = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#ffe8b0"/>`;
  far += `<rect x="-240" y="-240" width="${W + 480}" height="760" fill="#ffd68a"/>`;
  far += `<circle cx="840" cy="560" r="110" fill="#fff7d6"/>`;
  if (v26) far += renderBloomLight(740, 460, 200, 200, "#ffe494", 0.95);
  // Outdoor sunlit sidewalk
  far += `<rect x="-240" y="${E7_F}" width="${W + 480}" height="${H - E7_F + 240}" fill="#ead8b4"/>`;

  // Mid: Grocery indoor wall framing the wide open glass exit doors
  let mid = `<rect x="-240" y="-240" width="440" height="${E7_F + 240}" fill="#dceee8"/>`;
  mid += `<rect x="880" y="-240" width="440" height="${E7_F + 240}" fill="#dceee8"/>`;
  mid += `<rect x="200" y="-240" width="680" height="${doorTop + 240}" fill="#dceee8"/>`;
  // Sliding glass door frames
  mid += `<rect x="192" y="${doorTop}" width="696" height="${E7_F - doorTop}" fill="none" stroke="#24354f" stroke-width="14"/>`;
  mid += `<rect x="440" y="${doorTop - 92}" width="200" height="58" rx="10" fill="#1d8f5a" stroke="#ffffff" stroke-width="4"/>`;
  mid += `<text x="540" y="${doorTop - 52}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#ffffff">EXIT</text>`;
  // Indoor mint tile floor transitioning at doorway
  mid += `<rect x="-240" y="${E7_F}" width="${W + 480}" height="${H - E7_F + 240}" fill="#c6d8d2"/>`;
  // Warm golden sunbeam spilled onto floor
  mid += `<polygon points="200,${E7_F} 880,${E7_F} 1020,${H + 120} 80,${H + 120}" fill="#ffe79e" opacity="0.38"/>`;
  mid += `<line x1="-240" y1="${E7_F}" x2="${W + 240}" y2="${E7_F}" stroke="#7f9c94" stroke-width="6"/>`;
  return { far, mid, fore: "", particles: "" };
}

function buildEp7Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "kiosk_attitude") {
    // 0:00 Peak-Shot Hook: Glowing Self-Checkout Monitor "UNEXPECTED ITEM: YOUR ATTITUDE"
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#141e30"/>`;
    // Red beacon halo top right
    const pulse = 0.72 + 0.28 * Math.sin(t * 10);
    if (v26) mid += renderBloomLight(760, 260, 160, 160, "#ff3344", 1.15 * pulse);
    mid += `<circle cx="840" cy="340" r="46" fill="#ff3344" stroke="#ffffff" stroke-width="6"/>`;
    // Monitor bezel
    mid += `<rect x="76" y="450" width="928" height="720" rx="34" fill="#1e2a40" stroke="#475b7a" stroke-width="10"/>`;
    mid += `<rect x="112" y="486" width="856" height="648" rx="20" fill="#d92338"/>`;
    // Top bar
    mid += `<rect x="112" y="486" width="856" height="96" rx="16" fill="#9c1425"/>`;
    mid += `<text x="540" y="548" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="38" fill="#ffd966">LANE 4  •  ALERT</text>`;
    // Big crisp message
    mid += `<text x="540" y="725" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="58" fill="#ffffff">UNEXPECTED ITEM:</text>`;
    mid += `<rect x="174" y="782" width="732" height="128" rx="18" fill="#161b26"/>`;
    mid += `<text x="540" y="868" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="68" fill="#ffd644">YOUR ATTITUDE</text>`;
    // Sweeping coral-red scanner laser across bottom
    const lx = 180 + (0.5 + 0.5 * Math.sin(t * 7)) * 720;
    mid += `<line x1="140" y1="1030" x2="940" y2="1030" stroke="#ff7a8a" stroke-width="6" opacity="0.5"/>`;
    mid += `<circle cx="${lx.toFixed(1)}" cy="1030" r="14" fill="#ffffff"/>`;
    if (v26) mid += renderBloomLight(lx - 40, 1000, 80, 60, "#ff4d5e", 0.9);
  } else if (name === "kiosk_override") {
    // Freezes bright cyan then flashes crimson: "MANAGER OVERRIDE — CALLING CORPORATE."
    const isCrimson = p >= 0.28;
    const bgScr = isCrimson ? "#d92338" : "#1cd4f5";
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#141e30"/>`;
    mid += `<rect x="76" y="450" width="928" height="720" rx="34" fill="#1e2a40" stroke="#475b7a" stroke-width="10"/>`;
    mid += `<rect x="112" y="486" width="856" height="648" rx="20" fill="${bgScr}"/>`;
    if (isCrimson) {
      const flash = 0.75 + 0.25 * Math.sin(t * 14);
      mid += `<polygon points="540,545 612,670 468,670" fill="#ffd644" stroke="#181c28" stroke-width="8" stroke-linejoin="round" opacity="${flash.toFixed(2)}"/>`;
      mid += `<text x="540" y="652" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="64" fill="#181c28">!</text>`;
      mid += `<text x="540" y="790" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="62" fill="#ffffff">MANAGER OVERRIDE</text>`;
      mid += `<rect x="180" y="845" width="720" height="114" rx="16" fill="#181c28"/>`;
      mid += `<text x="540" y="922" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="52" fill="#ffd644">CALLING CORPORATE.</text>`;
      if (v26) mid += renderBloomLight(480, 540, 120, 120, "#ffd644", 0.75 * flash);
    } else {
      mid += `<text x="540" y="820" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="66" fill="#0d2536">SYSTEM FREEZE...</text>`;
    }
  } else if (name === "giant_receipt") {
    // Crisp close-up of looping 6-foot receipt: 1x FREE MILK (MANAGER APOLOGY)
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#c6d8d2"/>`;
    for (let gx = -120; gx <= W + 120; gx += 180) {
      mid += `<line x1="${gx}" y1="-240" x2="${gx}" y2="${H + 240}" stroke="#aec4bd" stroke-width="4" opacity="0.65"/>`;
    }
    const swayX = Math.sin(t * 3.5) * 10;
    mid += `<g transform="translate(${swayX.toFixed(1)} 0)">
      <path d="M210 290 L870 290 L870 1230 L835 1200 L800 1230 L765 1200 L730 1230 L695 1200 L660 1230 L625 1200 L590 1230 L555 1200 L520 1230 L485 1200 L450 1230 L415 1200 L380 1230 L345 1200 L310 1230 L275 1200 L240 1230 L210 1200 Z" fill="#fcfbf7" stroke="#5c6875" stroke-width="7" stroke-linejoin="round"/>
      <text x="540" y="425" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="44" fill="#1e2636">FRESH MART • LANE 4</text>
      <text x="540" y="480" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#6b778a">07:05 AM  •  OVERRIDE #001</text>
      <line x1="270" y1="530" x2="810" y2="530" stroke="#7d8a99" stroke-width="5" stroke-dasharray="14 12"/>
      <text x="540" y="680" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="68" fill="#141a24">1x FREE MILK</text>
      <rect x="255" y="730" width="570" height="86" rx="14" fill="#ffe89e" stroke="#c9931a" stroke-width="4"/>
      <text x="540" y="788" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#231f16">(MANAGER APOLOGY)</text>
      <line x1="270" y1="885" x2="810" y2="885" stroke="#7d8a99" stroke-width="5" stroke-dasharray="14 12"/>
      <text x="300" y="990" font-family="'Archivo Black', sans-serif" font-size="46" fill="#1e2636">TOTAL</text>
      <text x="780" y="990" text-anchor="end" font-family="'Archivo Black', sans-serif" font-size="56" fill="#1b8f5a">$0.00</text>
      <text x="540" y="1105" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#6b778a">THANK YOU, NIGHT SHIFT.</text>
    </g>`;
  } else if (name === "kiosk_smiley") {
    // Final payoff screen: glowing teal kiosk smiley + "HAVE A NICE SHIFT, DEVON."
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#141e30"/>`;
    mid += `<rect x="76" y="450" width="928" height="720" rx="34" fill="#1e2a40" stroke="#475b7a" stroke-width="10"/>`;
    mid += `<rect x="112" y="486" width="856" height="648" rx="20" fill="#1db89a"/>`;
    if (v26) mid += renderBloomLight(360, 560, 360, 260, "#8affea", 0.55);
    // Cheerful smiley face (with gentle wink!)
    const wink = p > 0.55 && p < 0.78;
    mid += `<circle cx="440" cy="675" r="24" fill="#0f2b26"/>`;
    if (wink) {
      mid += `<path d="M610 675 Q640 652 670 675" fill="none" stroke="#0f2b26" stroke-width="14" stroke-linecap="round"/>`;
    } else {
      mid += `<circle cx="640" cy="675" r="24" fill="#0f2b26"/>`;
    }
    mid += `<path d="M405 745 Q540 865 675 745" fill="none" stroke="#0f2b26" stroke-width="20" stroke-linecap="round"/>`;
    // Crisp text
    mid += `<text x="540" y="955" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="56" fill="#ffffff">HAVE A NICE SHIFT,</text>`;
    mid += `<text x="540" y="1045" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="74" fill="#ffd644">DEVON.</text>`;
  }
  return { far: "", mid, fore: "", particles: "" };
}


// ---------- Set pack 8: corporate office & sunny patio
const E8_F = FLOOR.interior;

function e8Cactus(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <polygon points="-24,38 24,38 30,2 -30,2" fill="#c96843" stroke="#6e321d" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="-34" y="-8" width="68" height="12" rx="4" fill="#d97750" stroke="#6e321d" stroke-width="3"/>
    <rect x="-15" y="-56" width="30" height="48" rx="15" fill="#4f9b58" stroke="#24522a" stroke-width="3.2"/>
    <path d="M-15 -26 C-32 -26 -32 -42 -24 -42" fill="none" stroke="#4f9b58" stroke-width="10" stroke-linecap="round"/>
    <path d="M-15 -26 C-32 -26 -32 -42 -24 -42" fill="none" stroke="#24522a" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M15 -20 C31 -20 31 -36 23 -36" fill="none" stroke="#4f9b58" stroke-width="9.5" stroke-linecap="round"/>
    <path d="M15 -20 C31 -20 31 -36 23 -36" fill="none" stroke="#24522a" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="0" cy="-60" r="7" fill="#ffd84d" stroke="#8a6510" stroke-width="2"/>
  </g>`;
}

function e8TimeBadge(label) {
  if (!label) return "";
  return `<g>
    <rect x="240" y="218" width="600" height="72" rx="36" fill="#141a26" fill-opacity="0.92" stroke="#ffd84d" stroke-width="4"/>
    <text x="540" y="267" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#ffd84d" letter-spacing="2">${label}</text>
  </g>`;
}

function buildCorporateOffice(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const mode = sc.dashMode || "normal"; // normal | frozen | crimson
  const pulse = 0.65 + 0.35 * Math.sin(t * 7.5);
  const deskY = yAt(E8_F, M.table); // ~1190

  // Far: cool steel-gray corporate office wall + panoramic glass window showing bright city skyline
  let far = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#cad4e0"/>`;
  // Ceiling & recessed linear corporate lights
  far += `<rect x="-240" y="-240" width="${W + 480}" height="560" fill="#dfe6ef"/>`;
  far += `<line x1="-240" y1="320" x2="${W + 240}" y2="320" stroke="#9aa8ba" stroke-width="6"/>`;
  for (const lx of [140, 480, 820]) {
    far += `<rect x="${lx}" y="270" width="200" height="22" rx="8" fill="#ffffff" stroke="#a6b4c6" stroke-width="3"/>`;
  }
  // Panoramic glass window on right side (x = 760..1120)
  far += `<rect x="750" y="360" width="370" height="680" rx="8" fill="#9fd2f0" stroke="#536478" stroke-width="10"/>`;
  // Distant skyline buildings through window
  far += `<rect x="775" y="640" width="76" height="390" fill="#7aa1be"/><rect x="865" y="540" width="92" height="490" fill="#6b93b2"/><rect x="970" y="610" width="110" height="420" fill="#7aa1be"/>`;
  // Window Sam strolling past outside with potted cactus (Beat 1 Peak-Shot Hook!)
  if (sc.windowSam) {
    const sx = 790 + Math.min(200, t * 38);
    const bob = Math.abs(Math.sin(t * 7)) * 6;
    far += `<g transform="translate(${sx.toFixed(1)} ${(915 - bob).toFixed(1)}) scale(0.55)">
      <circle cx="0" cy="-90" r="24" fill="#e8bc98" stroke="#2c3545" stroke-width="4"/>
      <rect x="-26" y="-66" width="52" height="72" rx="14" fill="#6b7380" stroke="#2c3545" stroke-width="4"/>
      <rect x="-14" y="-96" width="12" height="8" rx="2" fill="#1e2430"/><rect x="2" y="-96" width="12" height="8" rx="2" fill="#1e2430"/>
      ${e8Cactus(46, -24, 0.7)}
    </g>`;
  }
  // Window glass mullion & subtle reflection
  far += `<line x1="935" y1="360" x2="935" y2="1040" stroke="#536478" stroke-width="8"/>`;
  far += `<polygon points="760,370 840,370 760,570" fill="#ffffff" opacity="0.22"/>`;

  // Burgundy corporate accent wall stripe
  far += `<rect x="-240" y="1020" width="${W + 480}" height="24" fill="#7c1d34"/>`;

  // Mid: massive wall dashboard centered high (y = 370..640, well above heads!)
  let mid = "";
  const dbBg = mode === "crimson" ? "#c91e32" : mode === "frozen" ? "#1d6ed8" : "#1a2538";
  const dbBorder = mode === "crimson" ? "#ff5c6c" : mode === "frozen" ? "#7ac0ff" : "#445878";
  mid += `<rect x="110" y="370" width="600" height="260" rx="20" fill="#131a26" stroke="#3c4c64" stroke-width="10"/>`;
  mid += `<rect x="128" y="388" width="564" height="224" rx="12" fill="${dbBg}" stroke="${dbBorder}" stroke-width="4"/>`;
  if (mode === "crimson") {
    if (v26) mid += renderBloomLight(128, 388, 564, 224, "#ff3b4f", 0.55 * pulse);
    mid += `<text x="410" y="482" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="48" fill="#ffffff">SYSTEM LOCKED</text>`;
    mid += `<rect x="275" y="512" width="270" height="66" rx="12" fill="#4f0912" stroke="#ff8a96" stroke-width="3"/>`;
    mid += `<text x="410" y="560" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#ffd84d">00:09</text>`;
  } else if (mode === "frozen") {
    if (v26) mid += renderBloomLight(128, 388, 564, 224, "#66b8ff", 0.40);
    mid += `<text x="410" y="480" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#ffffff">TERMINALS FROZEN</text>`;
    mid += `<text x="410" y="548" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#d9eeff">ENTER ACTIVE EMPLOYEE ID</text>`;
  } else {
    // Sleek green/teal status bars
    mid += `<text x="160" y="438" font-family="'Archivo Black', sans-serif" font-size="26" fill="#9bc2e8">BILLING BRIDGE · LIVE</text>`;
    for (let i = 0; i < 6; i++) {
      const bh = 42 + ((i * 23) % 75);
      mid += `<rect x="${165 + i * 82}" y="${580 - bh}" width="52" height="${bh}" rx="6" fill="${i === 4 ? "#4ee0b8" : "#3a8ee6"}"/>`;
    }
  }

  // Polished slate corporate floor
  mid += `<rect x="-240" y="${E8_F}" width="${W + 480}" height="${H - E8_F + 260}" fill="#8e9bad"/>`;
  mid += `<line x1="-240" y1="${E8_F}" x2="${W + 240}" y2="${E8_F}" stroke="#5b687a" stroke-width="6"/>`;
  for (let fx = -120; fx < W + 240; fx += 180) {
    mid += `<line x1="${fx}" y1="${E8_F}" x2="${fx - 90}" y2="${H + 100}" stroke="#7b889b" stroke-width="3" opacity="0.5"/>`;
  }
  if (v26) mid += v26Texture("stone", -240, E8_F, W + 480, H - E8_F + 240, 0.22);
  if (v26 && mode === "crimson") {
    mid += `<ellipse cx="420" cy="${E8_F + 85}" rx="310" ry="44" fill="#ff2a40" opacity="${(0.18 * pulse).toFixed(3)}"/>`;
  }

  // Side frozen blue office monitors when monitorsFrozen
  if (sc.monitorsFrozen) {
    for (const [mx, my] of [[68, 1085], [885, 1085]]) {
      mid += `<rect x="${mx}" y="${my}" width="128" height="86" rx="8" fill="#182233" stroke="#475973" stroke-width="5"/>`;
      mid += `<rect x="${mx + 8}" y="${my + 8}" width="112" height="70" rx="4" fill="#237be8"/>`;
      mid += `<rect x="${mx + 22}" y="${my + 26}" width="84" height="32" rx="4" fill="#ffffff"/>`;
      mid += `<rect x="${mx + 50}" y="${my + 86}" width="28" height="22" fill="#3a475c"/>`;
    }
  }

  // Ringing desk phone icons with vibrating arcs
  if (sc.ringingPhones) {
    const vib = Math.sin(t * 44) * 5;
    for (const [px0, py0] of [[185, 810], [870, 770]]) {
      mid += `<g transform="translate(${(px0 + vib).toFixed(1)} ${py0})">
        <circle cx="0" cy="0" r="36" fill="#d62236" stroke="#ffffff" stroke-width="4"/>
        <path d="M-16,-6 Q0,-22 16,-6" fill="none" stroke="#ffd84d" stroke-width="6" stroke-linecap="round"/>
        <path d="M-12,12 Q0,2 12,12" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    }
  }

  // Fore: sleek glass executive desk in front of floor line (subtle foreground depth)
  let fore = "";
  if (sc.desk !== false) {
    fore += `<rect x="210" y="${deskY}" width="660" height="26" rx="8" fill="#b7d8ee" fill-opacity="0.88" stroke="#4c647d" stroke-width="4"/>`;
    fore += `<rect x="245" y="${deskY + 26}" width="20" height="${E8_F - deskY + 22}" fill="#4c647d"/>`;
    fore += `<rect x="815" y="${deskY + 26}" width="20" height="${E8_F - deskY + 22}" fill="#4c647d"/>`;
    if (sc.deskFolder) {
      fore += `<path d="M475,${deskY - 12} L590,${deskY - 12} L598,${deskY + 2} L468,${deskY + 2} Z" fill="#2c7bd4" stroke="#153c6b" stroke-width="3"/>`;
    }
    if (sc.coffeeSpill) {
      const sp = Math.min(1, t * 1.4);
      fore += `<g transform="translate(385 ${deskY - 14})">
        <ellipse cx="${(40 * sp).toFixed(1)}" cy="14" rx="${(76 * sp).toFixed(1)}" ry="14" fill="#5c341d" opacity="0.92"/>
        <path d="M-10,-8 Q35,${(-58 * sp).toFixed(1)} ${(95 * sp).toFixed(1)},6" fill="none" stroke="#6c3c22" stroke-width="11" stroke-linecap="round"/>
        <circle cx="${(68 * sp).toFixed(1)}" cy="${(-36 * sp).toFixed(1)}" r="7" fill="#5c341d"/>
        <circle cx="${(98 * sp).toFixed(1)}" cy="${(-16 * sp).toFixed(1)}" r="5" fill="#5c341d"/>
      </g>`;
    }
  }
  fore += e8TimeBadge(sc.timeBadge);

  return { far, mid, fore, particles: "" };
}

function buildSunnyPatio(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const F = FLOOR.exterior; // 1340
  const tableY = yAt(F, M.table);

  // Far: bright warm sky blue + soft sun high in top right + fluffy clouds
  let far = `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#7ecdf7"/>`;
  far += `<rect x="-240" y="650" width="${W + 480}" height="720" fill="#bce6ff" opacity="0.65"/>`;
  far += `<circle cx="910" cy="180" r="72" fill="#fff3b0"/>`;
  if (v26) far += renderBloomLight(820, 90, 180, 180, "#fff0a8", 0.50);
  // Clouds drifting gently
  const cx1 = 190 + (t * 10) % 120;
  far += `<g opacity="0.92" fill="#ffffff"><ellipse cx="${cx1}" cy="240" rx="110" ry="38"/><ellipse cx="${cx1 + 60}" cy="222" rx="75" ry="34"/><ellipse cx="640" cy="300" rx="95" ry="30"/></g>`;

  // Mid: warm backyard wood fence, lush green hedge, bright lemon-yellow umbrella, terracotta tile patio
  let mid = "";
  mid += `<rect x="-240" y="960" width="${W + 480}" height="380" fill="#c99a6b" stroke="#855c38" stroke-width="5"/>`;
  for (let fx = -160; fx < W + 240; fx += 96) {
    mid += `<line x1="${fx}" y1="960" x2="${fx}" y2="1340" stroke="#9e7147" stroke-width="4"/>`;
  }
  // Green garden hedge
  for (let hx = -120; hx < W + 200; hx += 130) {
    mid += `<circle cx="${hx}" cy="1090" r="88" fill="#4f9b58"/><circle cx="${hx + 35}" cy="1115" r="74" fill="#3f8548"/>`;
  }
  // Bright lemon-yellow patio umbrella arching cleanly overhead (y = 430..640)
  mid += `<rect x="745" y="610" width="18" height="${F - 610}" fill="#f0eee9" stroke="#99968e" stroke-width="3"/>`;
  mid += `<path d="M360,625 Q754,395 1135,625 Z" fill="#f8d838" stroke="#c99e16" stroke-width="7" stroke-linejoin="round"/>`;
  mid += `<path d="M510,625 Q754,430 985,625" fill="none" stroke="#fff7c2" stroke-width="6" opacity="0.7"/>`;
  mid += `<line x1="754" y1="450" x2="754" y2="625" stroke="#d4ab1e" stroke-width="5"/>`;

  // Terracotta tile patio floor
  mid += `<rect x="-240" y="${F}" width="${W + 480}" height="${H - F + 260}" fill="#cc6f49"/>`;
  mid += `<line x1="-240" y1="${F}" x2="${W + 240}" y2="${F}" stroke="#873f24" stroke-width="6"/>`;
  for (let fy = F + 70; fy < H + 120; fy += 90) {
    mid += `<line x1="-240" y1="${fy}" x2="${W + 240}" y2="${fy}" stroke="#a65231" stroke-width="3" opacity="0.65"/>`;
  }
  for (let fx = -100; fx < W + 240; fx += 160) {
    mid += `<line x1="${fx}" y1="${F}" x2="${fx - 110}" y2="${H + 100}" stroke="#a65231" stroke-width="3" opacity="0.65"/>`;
  }
  if (v26) mid += v26Texture("stone", -240, F, W + 480, H - F + 240, 0.24);

  // Fore: crisp white patio table with Sam's terracotta potted cactus!
  let fore = "";
  fore += `<rect x="650" y="${tableY}" width="220" height="22" rx="8" fill="#fbfaf5" stroke="#a69f92" stroke-width="4"/>`;
  fore += `<rect x="748" y="${tableY + 22}" width="22" height="${F - tableY + 20}" fill="#e6e2d8" stroke="#a69f92" stroke-width="3"/>`;
  fore += e8Cactus(800, tableY - 38, 0.85);

  return { far, mid, fore, particles: "" };
}

function buildSplitOfficePatio(tm, t, sc) {
  const v26 = v26Enabled(sc);
  const pulse = 0.65 + 0.35 * Math.sin(t * 8.0);
  const F = FLOOR.interior;

  // Far: Left half chaotic crimson office, Right half sunny sky blue patio
  let far = "";
  // Left office
  far += `<rect x="-240" y="-240" width="780" height="${H + 480}" fill="#2b1920"/>`;
  far += `<rect x="40" y="380" width="440" height="210" rx="16" fill="#c91e32" stroke="#ff6b7a" stroke-width="6"/>`;
  if (v26) far += renderBloomLight(40, 380, 440, 210, "#ff3b4f", 0.55 * pulse);
  far += `<text x="260" y="472" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="38" fill="#ffffff">SYSTEM</text>`;
  far += `<text x="260" y="528" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="38" fill="#ffd84d">LOCKED</text>`;
  // Left dark floor
  far += `<rect x="-240" y="${F}" width="780" height="${H - F + 260}" fill="#3d2c35"/>`;

  // Right sunny patio
  far += `<rect x="540" y="-240" width="780" height="${H + 480}" fill="#7ecdf7"/>`;
  far += `<circle cx="965" cy="190" r="56" fill="#fff3b0"/>`;
  if (v26) far += renderBloomLight(895, 120, 140, 140, "#fff0a8", 0.45);
  far += `<rect x="540" y="960" width="780" height="380" fill="#c99a6b"/>`;
  for (let hx = 590; hx < 1160; hx += 120) {
    far += `<circle cx="${hx}" cy="1100" r="78" fill="#4f9b58"/>`;
  }
  far += `<path d="M565,610 Q830,425 1110,610 Z" fill="#f8d838" stroke="#c99e16" stroke-width="6"/>`;
  far += `<rect x="540" y="${F}" width="780" height="${H - F + 260}" fill="#cc6f49"/>`;

  // Mid: ringing phone icon left, cactus on patio table right
  let mid = "";
  const vib = Math.sin(t * 44) * 4;
  mid += `<g transform="translate(${(125 + vib).toFixed(1)} 720)"><circle cx="0" cy="0" r="32" fill="#d62236" stroke="#ffffff" stroke-width="4"/><path d="M-13,-5 Q0,-18 13,-5" fill="none" stroke="#ffd84d" stroke-width="5" stroke-linecap="round"/></g>`;
  mid += e8Cactus(975, F - 120, 0.85);

  // Fore: crisp split divider bar at x = 540
  const fore = `<rect x="532" y="-240" width="16" height="${H + 480}" fill="#ffffff" stroke="#141a26" stroke-width="4"/>`;
  return { far, mid, fore, particles: "" };
}

function buildEp8Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "terminal_popup") {
    // Crisp blue frozen office terminal screen close-up
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#141c2b"/>`;
    mid += `<rect x="68" y="420" width="944" height="760" rx="32" fill="#1e293d" stroke="#4f6382" stroke-width="10"/>`;
    mid += `<rect x="104" y="456" width="872" height="688" rx="18" fill="#1e6fd9"/>`;
    if (v26) mid += renderBloomLight(140, 480, 800, 180, "#7ec4ff", 0.38);
    // White crisp alert modal
    mid += `<rect x="150" y="545" width="780" height="500" rx="22" fill="#f7fbff" stroke="#0d2c59" stroke-width="8"/>`;
    mid += `<rect x="150" y="545" width="780" height="84" rx="22" fill="#c91e32"/>`;
    mid += `<text x="540" y="601" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="38" fill="#ffffff">SYSTEM LOCKED · BILLING BRIDGE</text>`;
    mid += `<text x="540" y="725" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="44" fill="#132038">ENTER LICENSE HOLDER'S</text>`;
    mid += `<text x="540" y="795" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="48" fill="#c91e32">ACTIVE EMPLOYEE ID</text>`;
    // Input box with blinking cursor
    mid += `<rect x="240" y="855" width="600" height="92" rx="14" fill="#ffffff" stroke="#1e6fd9" stroke-width="6"/>`;
    if (Math.floor(t * 2.4) % 2 === 0) {
      mid += `<rect x="275" y="875" width="10" height="52" fill="#1e6fd9"/>`;
    }
    mid += `<text x="305" y="916" font-family="'Archivo Black', sans-serif" font-size="32" fill="#8b9bb5">ID: _ _ _ _ _ _</text>`;
  } else if (name === "badge_denied") {
    // Badge reader slamming + flashing crimson ACCESS DENIED
    const pulse = 0.65 + 0.35 * Math.sin(t * 10);
    const tapX = p < 0.35 ? 240 + p * 600 : 450;
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#1b1822"/>`;
    // Wall glass badge reader
    mid += `<rect x="190" y="390" width="700" height="820" rx="34" fill="#252c3b" stroke="#53607a" stroke-width="10"/>`;
    // Red LED status bar
    mid += `<rect x="250" y="440" width="580" height="44" rx="22" fill="#ff2a40"/>`;
    if (v26) mid += renderBloomLight(250, 440, 580, 44, "#ff334b", 0.75 * pulse);
    // Reader screen
    mid += `<rect x="240" y="520" width="600" height="310" rx="18" fill="#4f0912" stroke="#ff5c6c" stroke-width="6"/>`;
    mid += `<text x="540" y="648" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="60" fill="#ffffff">ACCESS</text>`;
    mid += `<text x="540" y="732" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="68" fill="#ffd84d">DENIED</text>`;
    mid += `<text x="540" y="795" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#ff9ca6">VP &amp; CEO BADGES: UNAUTHORIZED</text>`;
    // Slammed corporate ID badge
    mid += `<g transform="translate(${tapX.toFixed(1)} 990) rotate(-8)">
      <rect x="-150" y="-85" width="300" height="170" rx="18" fill="#ffffff" stroke="#7c1d34" stroke-width="8"/>
      <rect x="-150" y="-85" width="300" height="44" rx="14" fill="#7c1d34"/>
      <text x="0" y="-54" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="24" fill="#ffd84d">VP EXECUTIVE</text>
      <circle cx="-78" cy="18" r="32" fill="#b8c4d4"/>
      <rect x="-25" y="-4" width="140" height="18" rx="6" fill="#2c3545"/>
      <rect x="-25" y="28" width="100" height="14" rx="5" fill="#8b9bb5"/>
    </g>`;
  } else if (name === "consulting_contract") {
    // Crisp printed contract held up against warm sunny patio bokeh
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#7ecdf7"/>`;
    mid += `<circle cx="210" cy="360" r="140" fill="#fff3b0" opacity="0.35"/><circle cx="880" cy="1120" r="170" fill="#f8d838" opacity="0.28"/>`;
    // Crisp white paper sheet
    mid += `<g transform="rotate(-2 540 780)">
      <rect x="118" y="380" width="844" height="840" rx="20" fill="#fffdf8" stroke="#2c3545" stroke-width="10"/>
      <rect x="118" y="380" width="844" height="120" rx="18" fill="#1a2538"/>
      <text x="540" y="458" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="40" fill="#ffffff">SYSTEMS CONSULTING</text>
      <text x="540" y="595" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#2c3545">EMERGENCY RATE:</text>
      <rect x="180" y="640" width="720" height="230" rx="22" fill="#ffd84d" stroke="#1a2538" stroke-width="8"/>
      <text x="540" y="758" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="92" fill="#141a26">$4,000 / HR</text>
      <text x="540" y="832" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#7c1d34">(4-HR MINIMUM)</text>
      <line x1="210" y1="965" x2="870" y2="965" stroke="#9aa8ba" stroke-width="5"/>
      <text x="540" y="1038" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="34" fill="#2c7bd4">PAYABLE UPON ACTIVATION</text>
      <text x="540" y="1135" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="30" fill="#5b687a">SAM · LICENSE HOLDER</text>
    </g>`;
  } else if (name === "invoice_phone") {
    // Victor's smartphone buzzing with INVOICE #001: $16,000.00 DUE NOW
    const slide = Math.min(1, p / 0.35);
    const dy = (1 - slide) * -140;
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#241219"/>`;
    if (v26) mid += renderBloomLight(140, 320, 800, 340, "#ff3b4f", 0.35);
    // Smartphone chassis
    mid += `<rect x="200" y="340" width="680" height="960" rx="64" fill="#12161f" stroke="#53607a" stroke-width="12"/>`;
    mid += `<rect x="234" y="388" width="612" height="864" rx="40" fill="#1d2433"/>`;
    // Speaker notch
    mid += `<rect x="460" y="408" width="160" height="20" rx="10" fill="#0b0d13"/>`;
    // Animated invoice notification card
    mid += `<g transform="translate(0 ${dy.toFixed(1)})">
      <rect x="268" y="478" width="544" height="580" rx="28" fill="#ffffff" stroke="#c91e32" stroke-width="8"/>
      <rect x="268" y="478" width="544" height="96" rx="24" fill="#c91e32"/>
      <text x="540" y="542" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="42" fill="#ffffff">INVOICE #001</text>
      <text x="540" y="690" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="78" fill="#141a26">$16,000.00</text>
      <rect x="338" y="742" width="404" height="82" rx="18" fill="#ffd84d" stroke="#141a26" stroke-width="5"/>
      <text x="540" y="798" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="46" fill="#c91e32">DUE NOW</text>
      <text x="540" y="908" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="28" fill="#4f5d73">4 HRS @ $4,000/HR</text>
      <text x="540" y="968" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="26" fill="#2c7bd4">METER STARTED: FRI 4:55 PM</text>
    </g>`;
  }
  return { far: "", mid, fore: "", particles: "" };
}


// ===================== Set pack 9: elevator and apartment hallway
const E9_F = FLOOR.interior; // 1340
const E9_FONT = "'Archivo Black', sans-serif";
const e9clamp = (k) => Math.max(0, Math.min(1, k));
const e9ease = (k) => { k = e9clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };

function e9DoorAmount(sc, p) {
  const d = sc.doors ?? "closed";
  if (typeof d === "number") return e9clamp(d);
  if (d === "open") return 1;
  if (d === "opening") return e9ease((p - 0.08) / 0.6);
  if (d === "closing") return 1 - e9ease((p - 0.15) / 0.7);
  if (d === "ajar") return 0.35;
  return 0;
}

// Warm golden Floor 0 room, drawn inside a doorway rect (or full frame when full=true)
function e9GoldenRoom(x0, x1, top, t, v26, sc = {}) {
  let s = "";
  s += '<defs><linearGradient id="e9-gold-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fbe3ad"/><stop offset="55%" stop-color="#f2cf8c"/><stop offset="100%" stop-color="#dfb06a"/></linearGradient>' +
       '<radialGradient id="e9-sun" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#fffbe6"/><stop offset="45%" stop-color="#ffe39a" stop-opacity="0.85"/><stop offset="100%" stop-color="#ffc85a" stop-opacity="0"/></radialGradient>' +
       '<linearGradient id="e9-sky-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6cc0f5"/><stop offset="100%" stop-color="#ffd978"/></linearGradient></defs>';
  s += '<rect x="' + x0 + '" y="' + (top - 400) + '" width="' + (x1 - x0) + '" height="' + (E9_F - top + 400) + '" fill="url(#e9-gold-wall)"/>';
  // plaster texture bands
  s += '<rect x="' + x0 + '" y="' + (E9_F - 70) + '" width="' + (x1 - x0) + '" height="70" fill="#d9b27a"/>';
  // tall arched window with afternoon sun
  const wx = (x0 + x1) / 2 - 10, ww = Math.min(250, (x1 - x0) * 0.42);
  const wTop = top + 70, wBot = E9_F - 330;
  s += '<path d="M' + (wx - ww / 2) + ' ' + wBot + ' L' + (wx - ww / 2) + ' ' + (wTop + ww / 2) + ' A' + (ww / 2) + ' ' + (ww / 2) + ' 0 0 1 ' + (wx + ww / 2) + ' ' + (wTop + ww / 2) + ' L' + (wx + ww / 2) + ' ' + wBot + ' Z" fill="url(#e9-sky-win)" stroke="#9a6a2e" stroke-width="14"/>';
  const sunY = wTop + ww * 0.75 + Math.sin(t * 0.6) * 4;
  s += '<circle cx="' + (wx + ww * 0.12) + '" cy="' + sunY + '" r="' + (ww * 0.22) + '" fill="#fff8d2"/>';
  s += '<line x1="' + wx + '" y1="' + (wTop + 8) + '" x2="' + wx + '" y2="' + wBot + '" stroke="#9a6a2e" stroke-width="8"/>';
  s += '<line x1="' + (wx - ww / 2) + '" y1="' + ((wTop + wBot) / 2 + 30) + '" x2="' + (wx + ww / 2) + '" y2="' + ((wTop + wBot) / 2 + 30) + '" stroke="#9a6a2e" stroke-width="8"/>';
  if (sc.nightlight) {
    // quiet bedroom nightlight glimpse in the lower pane
    const ny = (wTop + wBot) / 2 + 30;
    s += '<rect x="' + (wx - ww / 2 + 6) + '" y="' + ny + '" width="' + (ww - 12) + '" height="' + (wBot - ny - 6) + '" fill="#2a3358"/>';
    s += '<rect x="' + (wx - 60) + '" y="' + (wBot - 70) + '" width="120" height="40" rx="8" fill="#6b5a8a"/>';
    s += '<circle cx="' + (wx + 38) + '" cy="' + (wBot - 92) + '" r="13" fill="#ffd98a"/>';
    if (v26) s += renderBloomLight(wx + 20, wBot - 112, 36, 36, "#ffd27a", 0.9);
  }
  s += '<circle cx="' + wx + '" cy="' + (wTop + ww * 0.6) + '" r="' + (ww * 1.3) + '" fill="url(#e9-sun)" opacity="0.55"/>';
  if (v26) s += renderBloomLight(wx - ww * 0.5, wTop, ww, ww * 1.2, "#ffd98a", 0.28);
  // warm oak floor
  s += '<rect x="' + x0 + '" y="' + E9_F + '" width="' + (x1 - x0) + '" height="' + (H - E9_F + 300) + '" fill="#c8924f"/>';
  for (let fy = E9_F + 60; fy < H + 200; fy += 70) s += '<line x1="' + x0 + '" y1="' + fy + '" x2="' + x1 + '" y2="' + fy + '" stroke="#a8743a" stroke-width="3" opacity="0.6"/>';
  // volumetric sunbeams
  const sway = Math.sin(t * 0.5) * 12;
  s += '<polygon points="' + (wx - ww * 0.45) + ',' + (wTop + 20) + ' ' + (wx + ww * 0.45) + ',' + (wTop + 20) + ' ' + (wx + ww * 1.1 + sway) + ',' + (E9_F + 260) + ' ' + (wx - ww * 1.4 + sway) + ',' + (E9_F + 260) + '" fill="#fff3c4" opacity="0.28"/>';
  s += '<polygon points="' + (wx - ww * 0.1) + ',' + (wTop + 20) + ' ' + (wx + ww * 0.25) + ',' + (wTop + 20) + ' ' + (wx + ww * 0.7 + sway) + ',' + (E9_F + 260) + ' ' + (wx - ww * 0.3 + sway) + ',' + (E9_F + 260) + '" fill="#fffbe0" opacity="0.26"/>';
  return s;
}

function e9OakChair(x, t) {
  const seat = yAt(E9_F, M.chairSeat);
  const back = yAt(E9_F, M.chairBack + 0.25);
  let s = '<g>';
  s += '<rect x="' + (x - 62) + '" y="' + back + '" width="14" height="' + (E9_F - back) + '" rx="5" fill="#a8703a" stroke="#6b4320" stroke-width="3"/>';
  s += '<rect x="' + (x + 48) + '" y="' + back + '" width="14" height="' + (E9_F - back) + '" rx="5" fill="#a8703a" stroke="#6b4320" stroke-width="3"/>';
  for (const k of [0.25, 0.5, 0.75]) { const yy = back + (seat - back) * k; s += '<rect x="' + (x - 56) + '" y="' + yy + '" width="112" height="12" rx="4" fill="#b97c42" stroke="#6b4320" stroke-width="2.4"/>'; }
  s += '<rect x="' + (x - 70) + '" y="' + seat + '" width="140" height="20" rx="6" fill="#c58a4a" stroke="#6b4320" stroke-width="3"/>';
  s += '<rect x="' + (x - 62) + '" y="' + (seat + 20) + '" width="14" height="' + (E9_F - seat - 20) + '" fill="#9c6532" stroke="#6b4320" stroke-width="3"/>';
  s += '<rect x="' + (x + 48) + '" y="' + (seat + 20) + '" width="14" height="' + (E9_F - seat - 20) + '" fill="#9c6532" stroke="#6b4320" stroke-width="3"/>';
  return s + '</g>';
}

function e9TallyMarks(x, y, groups, color = "#f4f1e6", sw = 5) {
  let s = "";
  for (let g = 0; g < groups; g++) {
    const gx = x + g * 64;
    for (let k = 0; k < 4; k++) s += '<line x1="' + (gx + k * 12) + '" y1="' + y + '" x2="' + (gx + k * 12 - 2) + '" y2="' + (y + 46) + '" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
    s += '<line x1="' + (gx - 7) + '" y1="' + (y + 42) + '" x2="' + (gx + 43) + '" y2="' + (y + 5) + '" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
  }
  return s;
}

function e9TallyBoard(x, y, w, h, t, big = false) {
  let s = '<g>';
  s += '<rect x="' + (x - 18) + '" y="' + (y - 18) + '" width="' + (w + 36) + '" height="' + (h + 36) + '" rx="10" fill="#8a5a2e" stroke="#543416" stroke-width="6"/>';
  s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="#2f4a3a"/>';
  s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="#ffffff" opacity="0.04"/>';
  if (big) {
    s += '<text x="' + (x + w / 2) + '" y="' + (y + 150) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="92" fill="#fbf7ea" letter-spacing="2">NORA —</text>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + 280) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="104" fill="#ffe08a" letter-spacing="2">VISIT #412</text>';
    s += '<line x1="' + (x + 60) + '" y1="' + (y + 320) + '" x2="' + (x + w - 60) + '" y2="' + (y + 320) + '" stroke="#f4f1e6" stroke-width="5" opacity="0.7"/>';
    let row = 0;
    for (let yy = y + 360; yy < y + h - 60; yy += 78) {
      const groups = Math.floor((w - 110) / 62);
      s += e9TallyMarks(x + 60 + (row % 2) * 8, yy, groups, "#f4f1e6", 6);
      row++;
    }
  } else {
    s += '<text x="' + (x + w / 2) + '" y="' + (y + h * 0.2) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="' + (w * 0.12) + '" fill="#fbf7ea">NORA —</text>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + h * 0.36) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="' + (w * 0.13) + '" fill="#ffe08a">VISIT #412</text>';
    let row = 0;
    for (let yy = y + h * 0.46; yy < y + h - 50; yy += 66) {
      const groups = Math.max(1, Math.floor((w - 70) / 62));
      s += e9TallyMarks(x + 36, yy, groups, "#f4f1e6", 4.5);
      row++;
    }
  }
  return s + '</g>';
}

// Small brass floor panel on the cab wall. state: "L", "zero", "dim", "idle"
function e9WallPanel(x, y, state, t, v26) {
  const labels = [["3", "2"], ["1", "L"], ["B1", "B2"], ["0", ""]];
  let s = '<g>';
  s += '<rect x="' + x + '" y="' + y + '" width="120" height="330" rx="14" fill="#b8913f" stroke="#6e5320" stroke-width="5"/>';
  s += '<rect x="' + (x + 10) + '" y="' + (y + 10) + '" width="100" height="310" rx="9" fill="#caa64f" opacity="0.55"/>';
  // floor indicator
  s += '<rect x="' + (x + 22) + '" y="' + (y + 18) + '" width="76" height="44" rx="6" fill="#1a2230"/>';
  const ind = state === "zero" || state === "dim" ? "0" : state === "L" ? "L" : "1";
  s += '<text x="' + (x + 60) + '" y="' + (y + 51) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="32" fill="' + (ind === "0" ? "#5ff2ff" : "#ffd98a") + '">' + ind + '</text>';
  labels.forEach((row, r) => {
    row.forEach((lab, c) => {
      if (!lab) return;
      const bx = x + 38 + c * 44, by = y + 100 + r * 58;
      const isZero = lab === "0";
      const lit = (isZero && state === "zero") || (lab === "L" && state === "L");
      const dimZero = isZero && state === "dim";
      const fade = dimZero ? 0.35 : 1;
      let fill = "#efe3bf", stroke = "#6e5320", txt = "#3a2c12";
      if (lit && isZero) { fill = "#5ff2ff"; stroke = "#d8feff"; txt = "#06343c"; }
      if (lit && !isZero) { fill = "#ffd98a"; stroke = "#fff1c4"; }
      if (isZero && !lit && !dimZero) { fill = "#d9c58e"; }
      if (lit && isZero && v26) s += renderBloomLight(bx - 20, by - 20, 40, 40, "#5ff2ff", 0.9 + 0.2 * Math.sin(t * 6));
      s += '<circle cx="' + bx + '" cy="' + by + '" r="19" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" opacity="' + fade + '"/>';
      s += '<text x="' + bx + '" y="' + (by + 7) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="' + (lab.length > 1 ? 15 : 19) + '" fill="' + txt + '" opacity="' + fade + '">' + lab + '</text>';
    });
  });
  return s + '</g>';
}

function e9Fluorescent(t, flicker, v26) {
  let on = 1;
  if (flicker) {
    const ph = t % 3.0;
    if ((ph > 0.35 && ph < 0.45) || (ph > 0.62 && ph < 0.70)) on = 0.25;
  } else {
    on = 0.92 + 0.08 * Math.sin(t * 23);
  }
  let s = '<rect x="330" y="300" width="420" height="26" rx="10" fill="#1d2838" stroke="#0f1622" stroke-width="4"/>';
  s += '<rect x="342" y="305" width="396" height="16" rx="7" fill="#dff6ff" opacity="' + on.toFixed(2) + '"/>';
  if (v26) s += renderBloomLight(342, 300, 396, 30, "#bfe9ff", 0.45 * on);
  return { s, on };
}

function e9TimeBadge(label) {
  if (!label) return "";
  return '<g><rect x="250" y="200" width="580" height="72" rx="36" fill="#0f1626" fill-opacity="0.9" stroke="#5ff2ff" stroke-width="4"/>' +
    '<text x="540" y="249" text-anchor="middle" font-family="' + E9_FONT + '" font-size="34" fill="#dff9ff" letter-spacing="2">' + label + '</text></g>';
}

function buildElevatorCab(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const F = E9_F;
  const open = e9DoorAmount(sc, p);
  const beyond = sc.beyond || "steel"; // steel | golden | lobby
  const DL = 215, DR = 865, DTOP = F - px(2.25); // doorway
  const mid0 = (DL + DR) / 2;
  let far = "";
  // cab walls: cold slate steel
  far += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#4a5a70"/>';
  far += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="420" fill="#3b4a60"/>';
  // brushed steel vertical seams
  for (let sx = -200; sx < W + 240; sx += 130) far += '<line x1="' + sx + '" y1="-240" x2="' + sx + '" y2="' + F + '" stroke="#566880" stroke-width="3" opacity="0.55"/>';
  const fl = e9Fluorescent(t, !!sc.flicker, v26);
  far += fl.s;
  // doorway recess
  far += '<rect x="' + (DL - 26) + '" y="' + (DTOP - 26) + '" width="' + (DR - DL + 52) + '" height="' + (F - DTOP + 26) + '" fill="#2a3546" stroke="#1a2230" stroke-width="6"/>';
  if (beyond === "golden") {
    far += '<clipPath id="e9-doorclip"><rect x="' + DL + '" y="' + DTOP + '" width="' + (DR - DL) + '" height="' + (F - DTOP) + '"/></clipPath>';
    far += '<g clip-path="url(#e9-doorclip)">' + e9GoldenRoom(DL, DR, DTOP, t, v26, sc) + '</g>';
  } else if (beyond === "lobby") {
    far += '<rect x="' + DL + '" y="' + DTOP + '" width="' + (DR - DL) + '" height="' + (F - DTOP) + '" fill="#3a4a62"/>';
    far += '<rect x="' + DL + '" y="' + (F - 90) + '" width="' + (DR - DL) + '" height="90" fill="#2f3c50"/>';
  } else {
    far += '<rect x="' + DL + '" y="' + DTOP + '" width="' + (DR - DL) + '" height="' + (F - DTOP) + '" fill="#1c2433"/>';
  }
  // floor indicator above door
  far += '<rect x="' + (mid0 - 70) + '" y="' + (DTOP - 110) + '" width="140" height="64" rx="10" fill="#141c2a" stroke="#8a6f33" stroke-width="5"/>';
  const showZero = sc.indicator === "0";
  far += '<text x="' + mid0 + '" y="' + (DTOP - 62) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="46" fill="' + (showZero ? "#5ff2ff" : "#ffd98a") + '">' + (sc.indicator || "L") + '</text>';
  if (showZero && v26) far += renderBloomLight(mid0 - 40, DTOP - 105, 80, 56, "#5ff2ff", 0.8);

  // doors (drawn in far so actors standing in front stay visible)
  const half = (DR - DL) / 2;
  const slide = open * (half + 4);
  const doorFill = "#8d9bb0";
  const door = (x, w) => '<rect x="' + x.toFixed(1) + '" y="' + DTOP + '" width="' + w + '" height="' + (F - DTOP) + '" fill="' + doorFill + '" stroke="#5d6b80" stroke-width="5"/>' +
    '<rect x="' + (x + 18).toFixed(1) + '" y="' + (DTOP + 24) + '" width="' + (w - 36) + '" height="' + (F - DTOP - 48) + '" fill="none" stroke="#a7b4c6" stroke-width="3" opacity="0.7"/>' +
    '<polygon points="' + (x + 20).toFixed(1) + ',' + (DTOP + 30) + ' ' + (x + w * 0.55).toFixed(1) + ',' + (DTOP + 30) + ' ' + (x + 20).toFixed(1) + ',' + (DTOP + 330) + '" fill="#ffffff" opacity="0.12"/>';
  if (open < 0.999) {
    far += '<clipPath id="e9-doorclip2"><rect x="' + DL + '" y="' + DTOP + '" width="' + (DR - DL) + '" height="' + (F - DTOP) + '"/></clipPath>';
    far += '<g clip-path="url(#e9-doorclip2)">' + door(DL - slide, half) + door(mid0 + slide, half) + '</g>';
  }
  // golden light spilling onto cab floor when open
  let mid = "";
  mid += '<rect x="-240" y="' + F + '" width="' + (W + 480) + '" height="' + (H - F + 260) + '" fill="#39465a"/>';
  mid += '<line x1="-240" y1="' + F + '" x2="' + (W + 240) + '" y2="' + F + '" stroke="#222c3c" stroke-width="6"/>';
  for (let fx = -200; fx < W + 240; fx += 150) mid += '<line x1="' + fx + '" y1="' + F + '" x2="' + (fx - 80) + '" y2="' + (H + 100) + '" stroke="#46546a" stroke-width="3" opacity="0.6"/>';
  if (beyond === "golden" && open > 0.02) {
    mid += '<polygon points="' + DL + ',' + F + ' ' + DR + ',' + F + ' ' + (DR + 160) + ',' + (H + 80) + ' ' + (DL - 160) + ',' + (H + 80) + '" fill="#ffd98a" opacity="' + (0.42 * open).toFixed(3) + '"/>';
    if (v26) mid += renderBloomLight(DL, DTOP + 80, DR - DL, F - DTOP - 80, "#ffd27a", 0.45 * open);
  }
  if (v26) mid += v26Texture("stone", -240, F, W + 480, H - F + 240, 0.18);
  // descending motion streaks on side walls
  if (sc.descending) {
    for (let k = 0; k < 7; k++) {
      const yy = ((t * 420 + k * 290) % 1700) - 200;
      mid += '<rect x="' + (k % 2 ? 120 : 930) + '" y="' + yy.toFixed(1) + '" width="8" height="120" rx="4" fill="#9fb3cc" opacity="0.35"/>';
    }
  }
  // wall panel on right cab wall
  mid += e9WallPanel(905, 800, sc.panel || "idle", t, v26);
  // handrail
  mid += '<rect x="-240" y="' + (F - px(0.9)) + '" width="190" height="12" rx="6" fill="#a9b6c8" stroke="#5d6b80" stroke-width="3"/>';

  let fore = e9TimeBadge(sc.timeBadge);
  if (sc.droppedBlueprints) {
    const roll = Math.min(1, p * 1.6);
    const bx = 470 + roll * 150;
    fore += '<g transform="translate(' + bx.toFixed(1) + ' ' + (F + 120) + ') rotate(' + (-8 + roll * 14).toFixed(1) + ')">' +
      '<rect x="-110" y="-20" width="220" height="40" rx="19" fill="#f6f7fb" stroke="#7d8798" stroke-width="4"/>' +
      '<ellipse cx="110" cy="0" rx="9" ry="19" fill="#dfe4ee" stroke="#7d8798" stroke-width="3"/>' +
      '<rect x="-20" y="-22" width="26" height="44" rx="3" fill="#3f6fb5" stroke="#24457a" stroke-width="2"/></g>';
  }
  return { far, mid, fore, particles: "" };
}

function buildFloorZero(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const F = E9_F;
  let far = '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#f6dca4"/>';
  far += e9GoldenRoom(-240, W + 240, 330, t, v26, sc);
  // steel elevator door frame on the left edge, hinting where Nora entered
  far += '<rect x="-240" y="560" width="250" height="' + (F - 560) + '" fill="#7f8da2" stroke="#4d5a6e" stroke-width="6"/>';
  far += '<line x1="-110" y1="560" x2="-110" y2="' + F + '" stroke="#4d5a6e" stroke-width="5"/>';
  let mid = "";
  mid += e9OakChair(sc.chairX ?? 905, t);
  if (sc.board) mid += e9TallyBoard(sc.boardX ?? 690, 470, 400, 560, t, false);
  if (v26) mid += v26Texture("wood", -240, F, W + 480, H - F + 240, 0.2);
  let fore = e9TimeBadge(sc.timeBadge);
  if (sc.droppedBlueprints) {
    const roll = Math.min(1, p * 1.6);
    const bx = 420 + roll * 170;
    fore += '<g transform="translate(' + bx.toFixed(1) + ' ' + (F + 130) + ') rotate(' + (-8 + roll * 16).toFixed(1) + ')">' +
      '<rect x="-120" y="-22" width="240" height="44" rx="21" fill="#f6f7fb" stroke="#7d8798" stroke-width="4"/>' +
      '<ellipse cx="120" cy="0" rx="9" ry="21" fill="#dfe4ee" stroke="#7d8798" stroke-width="3"/>' +
      '<rect x="-22" y="-24" width="28" height="48" rx="3" fill="#3f6fb5" stroke="#24457a" stroke-width="2"/></g>';
  }
  // fade golden glow as doors close
  if (sc.fadeGold) {
    fore += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#1c2a44" opacity="' + (0.55 * e9ease(p)).toFixed(3) + '"/>';
    const close = e9ease((p - 0.2) / 0.75);
    const dw = close * 560;
    fore += '<rect x="-20" y="-240" width="' + dw.toFixed(1) + '" height="' + (H + 480) + '" fill="#8d9bb0" stroke="#5d6b80" stroke-width="6"/>';
    fore += '<rect x="' + (1100 - dw).toFixed(1) + '" y="-240" width="' + (dw + 20).toFixed(1) + '" height="' + (H + 480) + '" fill="#8d9bb0" stroke="#5d6b80" stroke-width="6"/>';
  }
  // dust motes in the sunbeams
  let particles = "";
  for (let k = 0; k < 16; k++) {
    const mx = 300 + ((k * 97) % 520) + Math.sin(t * 0.7 + k) * 18;
    const my = 520 + ((k * 173 + t * 22) % 820);
    particles += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="' + (2.5 + (k % 3)) + '" fill="#fff6d0" opacity="0.55"/>';
  }
  return { far, mid, fore, particles };
}

function buildElevatorLobby(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const F = E9_F;
  const DL = 250, DR = 830, DTOP = F - px(2.25);
  let far = '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#34425a"/>';
  far += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="380" fill="#28344a"/>';
  for (let sx = -200; sx < W + 240; sx += 160) far += '<line x1="' + sx + '" y1="380" x2="' + sx + '" y2="' + F + '" stroke="#3e4e68" stroke-width="3"/>';
  far += e9Fluorescent(t, false, v26).s;
  // closed brushed steel doors
  far += '<rect x="' + (DL - 30) + '" y="' + (DTOP - 30) + '" width="' + (DR - DL + 60) + '" height="' + (F - DTOP + 30) + '" fill="#263143" stroke="#161e2c" stroke-width="6"/>';
  far += '<rect x="' + DL + '" y="' + DTOP + '" width="' + (DR - DL) + '" height="' + (F - DTOP) + '" fill="#8d9bb0" stroke="#5d6b80" stroke-width="5"/>';
  far += '<line x1="' + ((DL + DR) / 2) + '" y1="' + DTOP + '" x2="' + ((DL + DR) / 2) + '" y2="' + F + '" stroke="#4d5a6e" stroke-width="6"/>';
  far += '<polygon points="' + (DL + 20) + ',' + (DTOP + 30) + ' ' + (DL + 230) + ',' + (DTOP + 30) + ' ' + (DL + 20) + ',' + (DTOP + 360) + '" fill="#ffffff" opacity="0.12"/>';
  // lobby directory sign
  far += '<rect x="40" y="640" width="150" height="220" rx="8" fill="#1d2738" stroke="#5d6b80" stroke-width="4"/>';
  far += '<text x="115" y="690" text-anchor="middle" font-family="' + E9_FONT + '" font-size="22" fill="#9fb3cc">OFFICES</text>';
  for (let k = 0; k < 4; k++) far += '<rect x="62" y="' + (712 + k * 34) + '" width="106" height="10" rx="4" fill="#4d5f7a"/>';
  let mid = "";
  mid += '<rect x="-240" y="' + F + '" width="' + (W + 480) + '" height="' + (H - F + 260) + '" fill="#2c384c"/>';
  mid += '<line x1="-240" y1="' + F + '" x2="' + (W + 240) + '" y2="' + F + '" stroke="#1a2230" stroke-width="6"/>';
  if (v26) mid += v26Texture("stone", -240, F, W + 480, H - F + 240, 0.2);
  // call panel beside the doors with the 0 button dimming out
  const dim = e9ease(p);
  mid += '<rect x="206" y="800" width="120" height="270" rx="14" fill="#b8913f" stroke="#6e5320" stroke-width="5"/>';
  mid += '<circle cx="266" cy="872" r="26" fill="#efe3bf" stroke="#6e5320" stroke-width="3"/>';
  mid += '<polygon points="266,856 282,882 250,882" fill="#3a2c12"/>';
  mid += '<circle cx="266" cy="986" r="30" fill="#5ff2ff" stroke="#d8feff" stroke-width="3" opacity="' + (1 - 0.8 * dim).toFixed(3) + '"/>';
  mid += '<text x="266" y="998" text-anchor="middle" font-family="' + E9_FONT + '" font-size="32" fill="#06343c" opacity="' + (1 - 0.6 * dim).toFixed(3) + '">0</text>';
  if (v26 && dim < 0.9) mid += renderBloomLight(236, 956, 60, 60, "#5ff2ff", 0.8 * (1 - dim));
  let fore = e9TimeBadge(sc.timeBadge);
  return { far, mid, fore, particles: "" };
}

function buildEp9Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "elevator_panel_L" || name === "elevator_panel_zero") {
    const zero = name === "elevator_panel_zero";
    mid += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#3b4a60"/>';
    for (let sx = -200; sx < W + 240; sx += 120) mid += '<line x1="' + sx + '" y1="-240" x2="' + sx + '" y2="' + (H + 240) + '" stroke="#465770" stroke-width="3" opacity="0.5"/>';
    // big brass panel
    mid += '<g transform="translate(540 170) scale(0.86) translate(-540 -330)">';
    mid += '<rect x="230" y="330" width="620" height="1010" rx="40" fill="#b8913f" stroke="#6e5320" stroke-width="12"/>';
    mid += '<rect x="262" y="362" width="556" height="946" rx="28" fill="#c9a44c"/>';
    for (const [cx, cy] of [[262, 362], [818, 362], [262, 1308], [818, 1308]]) mid += '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#7a5a1c"/>';
    // indicator display
    mid += '<rect x="390" y="392" width="300" height="110" rx="16" fill="#141c2a" stroke="#6e5320" stroke-width="5"/>';
    mid += '<text x="540" y="472" text-anchor="middle" font-family="' + E9_FONT + '" font-size="76" fill="' + (zero ? "#5ff2ff" : "#ffd98a") + '">' + (zero ? "0" : "L") + '</text>';
    const rows = [["3", "2"], ["1", "L"], ["B1", "B2"], ["0", null]];
    const press = e9ease((p - 0.25) / 0.3);
    rows.forEach((row, r) => {
      row.forEach((lab, c) => {
        if (!lab) return;
        const bx = lab === "0" ? 540 : 420 + c * 240;
        const by = 600 + r * 180;
        const isL = lab === "L", isZero = lab === "0";
        const litL = isL && !zero && press > 0.5;
        const glow = isZero && zero ? e9ease(p / 0.45) : 0;
        let fill = "#f1e6c4", txt = "#3a2c12", stroke = "#6e5320";
        if (litL) { fill = "#ffd98a"; stroke = "#fff4cc"; }
        if (isZero) { fill = glow > 0.05 ? "#5ff2ff" : "#d3bd82"; txt = glow > 0.05 ? "#06343c" : "#5a4a26"; stroke = glow > 0.05 ? "#e0feff" : "#6e5320"; }
        if (isZero && zero && v26) mid += renderBloomLight(bx - 66, by - 66, 132, 132, "#5ff2ff", 1.0 * glow);
        if (litL && v26) mid += renderBloomLight(bx - 66, by - 66, 132, 132, "#ffd98a", 0.7);
        const rr = 66 - (litL ? 5 : 0);
        mid += '<circle cx="' + bx + '" cy="' + by + '" r="' + rr + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="7"/>';
        mid += '<text x="' + bx + '" y="' + (by + 24) + '" text-anchor="middle" font-family="' + E9_FONT + '" font-size="' + (lab.length > 1 ? 52 : 66) + '" fill="' + txt + '">' + lab + '</text>';
      });
    });
    if (!zero) {
      // Nora's finger pressing L (button L is at 660, 780)
      const fx = 660 + (1 - press) * 260, fy = 780 + (1 - press) * 300;
      mid += '<g transform="translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ') rotate(-38)">' +
        '<rect x="-34" y="0" width="68" height="520" rx="34" fill="#e3b18d" stroke="#8a5a3c" stroke-width="5"/>' +
        '<path d="M-20,40 Q0,52 20,40" stroke="#b9825f" stroke-width="4" fill="none"/>' +
        '<rect x="-22" y="8" width="44" height="26" rx="12" fill="#f3cdbd" opacity="0.8"/>' +
        '<rect x="-60" y="470" width="150" height="120" rx="30" fill="#6b6b3a" stroke="#3e3e20" stroke-width="5"/></g>';
    }
    mid += '</g>';
  } else if (name === "frozen_watch") {
    mid += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#2f3c52"/>';
    mid += '<g transform="translate(540 740) scale(0.82) translate(-540 -880)">';
    // olive sleeve + wrist
    mid += '<path d="M-240,1180 L330,1040 L420,1500 L-240,1700 Z" fill="#6b6b3a" stroke="#3e3e20" stroke-width="8"/>';
    mid += '<path d="M300,1000 Q520,900 760,1010 L820,1500 Q540,1600 360,1490 Z" fill="#e3b18d" stroke="#8a5a3c" stroke-width="7"/>';
    // gold strap
    mid += '<rect x="420" y="330" width="240" height="1180" rx="40" fill="#c9a24c" stroke="#7a5a1c" stroke-width="8"/>';
    for (let yy = 380; yy < 1480; yy += 70) mid += '<line x1="430" y1="' + yy + '" x2="650" y2="' + yy + '" stroke="#9a7630" stroke-width="4" opacity="0.6"/>';
    // watch face
    mid += '<circle cx="540" cy="880" r="300" fill="#d9b25a" stroke="#7a5a1c" stroke-width="16"/>';
    mid += '<circle cx="540" cy="880" r="258" fill="#fbf6e6" stroke="#9a7630" stroke-width="6"/>';
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const r1 = 222, r2 = k % 3 === 0 ? 190 : 202;
      mid += '<line x1="' + (540 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (880 - Math.cos(a) * r1).toFixed(1) + '" x2="' + (540 + Math.sin(a) * r2).toFixed(1) + '" y2="' + (880 - Math.cos(a) * r2).toFixed(1) + '" stroke="#3a2c12" stroke-width="' + (k % 3 === 0 ? 12 : 7) + '" stroke-linecap="round"/>';
    }
    // hour + minute hands
    mid += '<line x1="540" y1="880" x2="470" y2="740" stroke="#2c2620" stroke-width="18" stroke-linecap="round"/>';
    mid += '<line x1="540" y1="880" x2="690" y2="800" stroke="#2c2620" stroke-width="13" stroke-linecap="round"/>';
    // second hand: ticks, then freezes
    const freeze = 0.42;
    const tt = Math.min(p, freeze);
    const ang = -40 + tt * 520;
    mid += '<g transform="rotate(' + ang.toFixed(2) + ' 540 880)"><line x1="540" y1="930" x2="540" y2="672" stroke="#d62236" stroke-width="7" stroke-linecap="round"/></g>';
    mid += '<circle cx="540" cy="880" r="16" fill="#2c2620"/>';
    if (p > freeze) {
      const k = e9ease((p - freeze) / 0.2);
      mid += '<g opacity="' + k.toFixed(3) + '"><rect x="300" y="1210" width="480" height="96" rx="48" fill="#0f1626" fill-opacity="0.9" stroke="#5ff2ff" stroke-width="5"/>' +
        '<text x="540" y="1274" text-anchor="middle" font-family="' + E9_FONT + '" font-size="46" fill="#dff9ff" letter-spacing="3">FROZEN</text></g>';
    }
    mid += '</g>';
    if (v26) mid += renderBloomLight(300, 500, 480, 480, "#ffe2a0", 0.18);
  } else if (name === "tally_board") {
    mid += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#e8c285"/>';
    mid += '<rect x="-240" y="-240" width="' + (W + 480) + '" height="' + (H + 480) + '" fill="#fff1c9" opacity="0.35"/>';
    const push = 1 + p * 0.04;
    mid += '<g transform="translate(540 820) scale(' + push.toFixed(4) + ') translate(-540 -820)">';
    mid += '<g transform="translate(540 200) scale(0.92) translate(-540 -250)">';
    mid += e9TallyBoard(90, 250, 900, 1080, t, true);
    mid += '</g>';
    mid += '</g>';
    if (v26) mid += renderBloomLight(140, 300, 800, 300, "#ffe2a0", 0.25);
  }
  return { far: "", mid, fore: "", particles: "" };
}
// ===================== end Set pack 9 
// ===================== Set pack 10: apartment living room and doorway at night
const E10_F = FLOOR.interior; // 1340
const E10_FONT = "'Archivo Black', sans-serif";
const e10clamp = (k) => Math.max(0, Math.min(1, k));
const e10ease = (k) => { k = e10clamp(k); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };

function e10Fireworks(wx, wy, ww, wh, t) {
  let s = "";
  const bursts = [
    { cx: wx + ww * 0.28, cy: wy + wh * 0.30, col: "#ffcf56", phase: 0.0 },
    { cx: wx + ww * 0.72, cy: wy + wh * 0.24, col: "#66e3ff", phase: 1.3 },
    { cx: wx + ww * 0.52, cy: wy + wh * 0.42, col: "#ff7a9e", phase: 2.5 },
  ];
  for (const b of bursts) {
    const cyc = ((t + b.phase) % 2.8) / 2.8;
    const r = 10 + cyc * 68;
    const op = cyc < 0.75 ? (1 - cyc / 0.75) * 0.85 : 0;
    if (op <= 0.02) continue;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const x1 = b.cx + Math.cos(a) * r * 0.45, y1 = b.cy + Math.sin(a) * r * 0.45;
      const x2 = b.cx + Math.cos(a) * r, y2 = b.cy + Math.sin(a) * r;
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${b.col}" stroke-width="3.2" stroke-linecap="round" opacity="${op.toFixed(3)}"/>`;
    }
    s += `<circle cx="${b.cx.toFixed(1)}" cy="${b.cy.toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#fff8e0" opacity="${(op * 0.7).toFixed(3)}"/>`;
  }
  return s;
}

function e10GoldSparks(t, count = 26) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const seed = i * 73.13 + 11.7;
    const x = 100 + ((seed * 37) % 880) + Math.sin(t * 1.8 + seed) * 24;
    const y = E10_F - ((t * 135 + seed * 29) % 1050);
    const r = 3.5 + (i % 4) * 2.2;
    const op = 0.35 + 0.55 * Math.abs(Math.sin(t * 3.5 + seed));
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 === 0 ? "#fff7c8" : "#ffd359"}" opacity="${op.toFixed(3)}"/>`;
  }
  return s;
}

function buildPeepholeHall(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = "", mid = "", fore = "", particles = "";
  // Dark apartment door interior surrounding the peephole
  mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#080c16"/>`;
  mid += `<defs>
    <clipPath id="e10-peep-clip"><circle cx="540" cy="815" r="400"/></clipPath>
    <radialGradient id="e10-peep-bg" cx="50%" cy="46%" r="58%">
      <stop offset="0%" stop-color="#1f495e"/>
      <stop offset="55%" stop-color="#12283d"/>
      <stop offset="100%" stop-color="#07101f"/>
    </radialGradient>
    <radialGradient id="e10-peep-vig" cx="50%" cy="50%" r="50%">
      <stop offset="68%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="92%" stop-color="#03060d" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#02040a" stop-opacity="0.96"/>
    </radialGradient>
  </defs>`;

  // Fish-eye hallway inside circular peephole
  mid += `<g clip-path="url(#e10-peep-clip)">`;
  mid += `<rect x="80" y="460" width="920" height="920" fill="url(#e10-peep-bg)"/>`;
  // Curved fish-eye walls, ceiling, floor receding to vanishing point (540, 860)
  mid += `<path d="M90 520 Q540 690 990 520 L990 460 L90 460 Z" fill="#0d1a2b"/>`;
  mid += `<path d="M90 1320 Q540 1070 990 1320 L990 1380 L90 1380 Z" fill="#182235"/>`;
  mid += `<path d="M220 1360 Q540 1090 860 1360" fill="#233047" stroke="#36536b" stroke-width="4"/>`;
  // Overhead cold teal hallway fluorescent strips
  mid += `<ellipse cx="540" cy="610" rx="140" ry="16" fill="#9ff2ff" opacity="0.88"/>`;
  mid += `<ellipse cx="540" cy="700" rx="82" ry="10" fill="#7be5f7" opacity="0.72"/>`;
  mid += `<ellipse cx="540" cy="765" rx="46" ry="6" fill="#63d8ed" opacity="0.58"/>`;
  // Side apartment doors curving inward
  mid += `<path d="M130 610 Q250 710 270 1160 L130 1240 Z" fill="#162238" stroke="#2c445c" stroke-width="4"/>`;
  mid += `<path d="M950 610 Q830 710 810 1160 L950 1240 Z" fill="#162238" stroke="#2c445c" stroke-width="4"/>`;

  // Line of identical Remys stretching down the hallway (back to front)
  const queue = [
    { x: 590, y: 880, sc: 0.38, hat: "beanie", prop: "piggy" },
    { x: 495, y: 930, sc: 0.50, hat: "beanie", prop: "cards" },
    { x: 585, y: 1000, sc: 0.68, hat: "beanie", prop: "guitar" },
    { x: 515, y: 1110, sc: 0.92, hat: "sweatband", prop: "dumbbell" },
  ];
  for (let i = 0; i < queue.length; i++) {
    const q = queue[i];
    const bob = Math.sin(t * 2.6 + i * 1.1) * 4 * q.sc;
    mid += `<g transform="translate(${q.x} ${(q.y + bob).toFixed(1)}) scale(${q.sc})">`;
    // hoodie torso
    mid += `<path d="M-64 0 L-54 -155 Q0 -170 54 -155 L64 0 Z" fill="#5e697a" stroke="#182230" stroke-width="5"/>`;
    // head
    mid += `<circle cx="0" cy="-215" r="54" fill="#e2b38f" stroke="#2a221d" stroke-width="4"/>`;
    // eyes & neutral/deadpan mouth
    mid += `<circle cx="-18" cy="-220" r="6" fill="#1e2430"/><circle cx="18" cy="-220" r="6" fill="#1e2430"/>`;
    mid += `<line x1="-14" y1="-194" x2="14" y2="-194" stroke="#6b4b38" stroke-width="4" stroke-linecap="round"/>`;
    // headwear
    if (q.hat === "sweatband") {
      mid += `<path d="M-55 -225 C-52 -288 52 -288 55 -225 Z" fill="#2c221d"/>`;
      mid += `<rect x="-56" y="-242" width="112" height="18" rx="8" fill="#d93b3b" stroke="#6e1a1a" stroke-width="3"/>`;
      mid += `<rect x="-54" y="-235" width="108" height="5" fill="#fffaf0"/>`;
    } else {
      mid += `<path d="M-55 -225 C-52 -295 52 -295 55 -225 Z" fill="#d9a52b" stroke="#6e5010" stroke-width="3.5"/>`;
      mid += `<rect x="-58" y="-238" width="116" height="18" rx="8" fill="#b8871c" stroke="#6e5010" stroke-width="3"/>`;
    }
    // signature prop
    if (q.prop === "dumbbell") {
      mid += `<g transform="translate(86 -125) rotate(-14)"><rect x="-32" y="-7" width="64" height="14" rx="5" fill="#778296"/><rect x="-44" y="-22" width="18" height="44" rx="5" fill="#232936"/><rect x="26" y="-22" width="18" height="44" rx="5" fill="#232936"/></g>`;
    } else if (q.prop === "guitar") {
      mid += `<g transform="translate(78 -110) rotate(-18)"><rect x="-8" y="-110" width="16" height="90" fill="#6e4526"/><ellipse cx="0" cy="0" rx="34" ry="42" fill="#d48c46" stroke="#5e3614" stroke-width="4"/><circle cx="0" cy="-6" r="11" fill="#361f0e"/><line x1="0" y1="-108" x2="0" y2="24" stroke="#f5eedc" stroke-width="2.5"/></g>`;
    } else if (q.prop === "cards") {
      mid += `<g transform="translate(-82 -120) rotate(-10)"><rect x="-26" y="-18" width="52" height="36" rx="4" fill="#fffdf6" stroke="#334155" stroke-width="3"/><text x="0" y="6" text-anchor="middle" font-family="${E10_FONT}" font-size="14" fill="#1e293b">HOLA</text></g>`;
    } else if (q.prop === "piggy") {
      mid += `<g transform="translate(76 -115) rotate(160)"><ellipse cx="0" cy="0" rx="30" ry="22" fill="#f29db2" stroke="#8f4358" stroke-width="3.5"/></g>`;
    }
    mid += `</g>`;
  }

  // Peephole lens vignette & glass glint
  mid += `<circle cx="540" cy="815" r="400" fill="url(#e10-peep-vig)"/>`;
  mid += `<path d="M250 680 Q380 540 560 515" stroke="#bfefff" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.22"/>`;
  mid += `</g>`;

  // Brass peephole bezel ring
  mid += `<circle cx="540" cy="815" r="404" fill="none" stroke="#9e7b38" stroke-width="22"/>`;
  mid += `<circle cx="540" cy="815" r="392" fill="none" stroke="#e0c072" stroke-width="6" opacity="0.75"/>`;
  mid += `<circle cx="540" cy="815" r="416" fill="none" stroke="#3d2e14" stroke-width="8"/>`;

  // Midnight clock pill ticking 11:59 -> 12:00
  const isMid = p >= 0.45;
  const clkText = isMid ? "12:00 AM" : "11:59 PM";
  const clkCol = isMid ? "#ffd65c" : "#7ee8fa";
  fore += `<g transform="translate(540 215)">
    <rect x="-185" y="-50" width="370" height="100" rx="50" fill="#0b1324" fill-opacity="0.92" stroke="${clkCol}" stroke-width="5"/>
    <text x="0" y="18" text-anchor="middle" font-family="${E10_FONT}" font-size="54" fill="${clkCol}" letter-spacing="3">${clkText}</text>
  </g>`;
  if (v26) particles += renderBloomLight(360, 560, 360, 120, "#7de8ff", 0.20);
  return { far, mid, fore, particles };
}

function buildRemyLiving(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const warm = tm === "golden" || sc.warm;
  const cold = !!sc.coldShift;
  let far = "", mid = "", fore = "", particles = "";

  const wallTop = warm ? "#423322" : (cold ? "#0f2436" : "#18213a");
  const wallBot = warm ? "#2b2116" : (cold ? "#0b1a29" : "#12182b");
  const floorCol = warm ? "#6b4c2e" : (cold ? "#202b3b" : "#2e2838");
  mid += `<defs>
    <linearGradient id="e10-liv-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${wallTop}"/><stop offset="100%" stop-color="${wallBot}"/></linearGradient>
    <linearGradient id="e10-sky-nye" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#070d20"/><stop offset="100%" stop-color="#19284d"/></linearGradient>
  </defs>`;
  mid += `<rect x="-240" y="-240" width="${W + 480}" height="${E10_F + 240}" fill="url(#e10-liv-wall)"/>`;
  mid += `<rect x="-240" y="${E10_F}" width="${W + 480}" height="${H - E10_F + 300}" fill="${floorCol}"/>`;
  mid += `<rect x="-240" y="${E10_F - 24}" width="${W + 480}" height="24" fill="${warm ? "#594128" : "#1b263d"}"/>`;

  // Night window with NYE fireworks (scale.js M.windowSill..M.windowTop)
  const wTop = yAt(E10_F, M.windowTop);
  const wBot = yAt(E10_F, M.windowSill);
  const wx = 560, ww = 390, wh = wBot - wTop;
  mid += `<rect x="${wx}" y="${wTop}" width="${ww}" height="${wh}" rx="8" fill="url(#e10-sky-nye)" stroke="${warm ? "#8a6838" : "#2c3c5c"}" stroke-width="14"/>`;
  mid += e10Fireworks(wx, wTop, ww, wh, t);
  mid += `<line x1="${wx + ww / 2}" y1="${wTop}" x2="${wx + ww / 2}" y2="${wBot}" stroke="${warm ? "#8a6838" : "#2c3c5c"}" stroke-width="8"/>`;
  mid += `<line x1="${wx}" y1="${wTop + wh * 0.52}" x2="${wx + ww}" y2="${wTop + wh * 0.52}" stroke="${warm ? "#8a6838" : "#2c3c5c"}" stroke-width="8"/>`;

  // Couch proportioned to M.seatCushion & M.seatBackTop
  const seatY = yAt(E10_F, M.seatCushion);
  const backY = yAt(E10_F, M.seatBackTop);
  mid += `<rect x="65" y="${backY}" width="440" height="${E10_F - backY}" rx="28" fill="${warm ? "#5c4738" : "#2c3552"}" stroke="#141826" stroke-width="5"/>`;
  mid += `<rect x="55" y="${seatY}" width="460" height="${E10_F - seatY - 18}" rx="20" fill="${warm ? "#755b46" : "#3a4569"}" stroke="#141826" stroke-width="5"/>`;
  mid += `<rect x="40" y="${seatY - 45}" width="48" height="${E10_F - seatY + 35}" rx="18" fill="${warm ? "#664e3d" : "#323d5e"}" stroke="#141826" stroke-width="4"/>`;
  mid += `<rect x="480" y="${seatY - 45}" width="48" height="${E10_F - seatY + 35}" rx="18" fill="${warm ? "#664e3d" : "#323d5e"}" stroke="#141826" stroke-width="4"/>`;

  // Floor lamp left
  mid += `<rect x="130" y="${E10_F - 380}" width="10" height="380" fill="#464d5e"/>`;
  mid += `<polygon points="88,${E10_F - 360} 182,${E10_F - 360} 164,${E10_F - 450} 106,${E10_F - 450}" fill="${warm ? "#ffe4a0" : (cold ? "#6cb8c9" : "#d9be82")}" stroke="#33394a" stroke-width="4"/>`;
  if (v26) mid += renderBloomLight(80, E10_F - 460, 110, 110, warm ? "#ffd66b" : (cold ? "#5ed4f0" : "#ffd99c"), warm ? 0.34 : 0.22);

  // Wall clock above couch
  mid += `<circle cx="320" cy="${wTop + 55}" r="48" fill="#f5efe0" stroke="#2c3347" stroke-width="7"/>`;
  mid += `<line x1="320" y1="${wTop + 55}" x2="320" y2="${wTop + 22}" stroke="#1b2030" stroke-width="5" stroke-linecap="round"/>`;
  mid += `<line x1="320" y1="${wTop + 55}" x2="316" y2="${wTop + 18}" stroke="#d93b3b" stroke-width="3.5" stroke-linecap="round"/>`;

  // Optional coin drop beat (Scene 8)
  if (sc.coinDrop) {
    const cp = e10clamp((p - 0.35) / 0.45);
    if (cp > 0) {
      const cy = (E10_F - 250) + (238 * Math.min(1, cp * 1.25)) - Math.abs(Math.sin(cp * Math.PI * 2.5)) * (1 - cp) * 48;
      fore += `<circle cx="620" cy="${cy.toFixed(1)}" r="15" fill="#ffd644" stroke="#9e7414" stroke-width="3.5"/>`;
      fore += `<circle cx="615" cy="${(cy - 4).toFixed(1)}" r="4" fill="#fff9d6" opacity="0.8"/>`;
    }
  }

  // Warm gold glow + rising sparks on dissolve scenes
  if (sc.dissolve || warm) {
    particles += e10GoldSparks(t, sc.dissolve ? 34 : 18);
  }
  return { far, mid, fore, particles };
}

function buildRemyDoorway(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const warm = !!sc.warmReveal || tm === "golden";
  let far = "", mid = "", fore = "", particles = "";

  const wallCol = warm ? "#382c20" : "#151d34";
  mid += `<rect x="-240" y="-240" width="${W + 480}" height="${E10_F + 240}" fill="${wallCol}"/>`;
  mid += `<rect x="-240" y="${E10_F}" width="${W + 480}" height="${H - E10_F + 300}" fill="${warm ? "#61452b" : "#262334"}"/>`;

  // Door frame proportioned strictly to M.door
  const doorTop = yAt(E10_F, M.door);
  const dx = 330, dw = 420, dh = E10_F - doorTop;
  // Hallway beyond the open door
  const hallBg = warm ? "#ffe5a3" : "#133246";
  const hallWall = warm ? "#f5c96e" : "#0e2436";
  mid += `<rect x="${dx}" y="${doorTop}" width="${dw}" height="${dh}" fill="${hallBg}"/>`;
  mid += `<rect x="${dx}" y="${doorTop}" width="${dw}" height="${dh * 0.65}" fill="${hallWall}" opacity="0.35"/>`;
  // Hallway floor beyond
  mid += `<rect x="${dx}" y="${E10_F - 22}" width="${dw}" height="22" fill="${warm ? "#d49c46" : "#1e3547"}"/>`;
  // Light spill onto apartment floor
  mid += `<polygon points="${dx},${E10_F} ${dx + dw},${E10_F} ${dx + dw + 210},${H} ${dx - 210},${H}" fill="${warm ? "#ffe08a" : "#4cc8e0"}" opacity="${warm ? "0.34" : "0.18"}"/>`;

  // Door casing
  mid += `<rect x="${dx - 18}" y="${doorTop - 18}" width="${dw + 36}" height="${dh + 18}" fill="none" stroke="${warm ? "#8a6636" : "#2d3c59"}" stroke-width="18"/>`;
  // Open wooden door leaf angled to the left
  mid += `<polygon points="${dx},${doorTop} ${dx - 175},${doorTop + 36} ${dx - 175},${E10_F + 36} ${dx},${E10_F}" fill="${warm ? "#6e4e2e" : "#2c3852"}" stroke="#121826" stroke-width="5"/>`;
  mid += `<circle cx="${dx - 140}" cy="${E10_F - dh * 0.44}" r="11" fill="#d9b25f" stroke="#5e4616" stroke-width="2.5"/>`;
  // Brass peephole on door leaf
  mid += `<circle cx="${dx - 88}" cy="${doorTop + dh * 0.28}" r="7" fill="#d9b25f"/>`;

  if (warm) {
    // Volumetric warm sunbeams
    mid += `<polygon points="${dx + 40},${doorTop} ${dx + dw - 40},${doorTop} ${dx + dw + 140},${E10_F + 260} ${dx - 140},${E10_F + 260}" fill="#fff4c9" opacity="0.22"/>`;
    if (v26) particles += renderBloomLight(dx + 40, doorTop + 20, dw - 80, 220, "#ffd97a", 0.26);
    particles += e10GoldSparks(t, 24);
  } else {
    if (v26) particles += renderBloomLight(dx + 80, doorTop + 10, dw - 160, 120, "#6de2f7", 0.20);
  }
  return { far, mid, fore, particles };
}

function buildRemyHallLine(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = "", mid = "", fore = "", particles = "";
  mid += `<rect x="-340" y="-240" width="${W + 680}" height="${E10_F + 240}" fill="#122136"/>`;
  mid += `<rect x="-340" y="${E10_F - 30}" width="${W + 680}" height="30" fill="#1e354d"/>`;
  mid += `<rect x="-340" y="${E10_F}" width="${W + 680}" height="${H - E10_F + 300}" fill="#1a2638"/>`;
  // Hallway carpet runner
  mid += `<rect x="-340" y="${E10_F + 35}" width="${W + 680}" height="150" fill="#22354a" opacity="0.85"/>`;

  // Apartment doors along the hallway (M.door height)
  const doorTop = yAt(E10_F, M.door);
  const dh = E10_F - doorTop;
  const doors = [
    { x: 60, num: "4B" },
    { x: 430, num: "4C" },
    { x: 800, num: "4D" },
  ];
  for (const d of doors) {
    mid += `<rect x="${d.x}" y="${doorTop}" width="210" height="${dh}" rx="4" fill="#1d2f47" stroke="#314b69" stroke-width="10"/>`;
    mid += `<rect x="${d.x + 28}" y="${doorTop + 34}" width="154" height="${dh * 0.36}" rx="3" fill="none" stroke="#2c4461" stroke-width="4"/>`;
    mid += `<text x="${d.x + 105}" y="${doorTop + 88}" text-anchor="middle" font-family="${E10_FONT}" font-size="34" fill="#b8d9e8" opacity="0.85">${d.num}</text>`;
    mid += `<circle cx="${d.x + 178}" cy="${E10_F - dh * 0.44}" r="9" fill="#c7a554"/>`;
  }
  // Overhead cold teal ceiling lights
  for (const lx of [220, 540, 860]) {
    mid += `<rect x="${lx - 75}" y="${doorTop - 95}" width="150" height="18" rx="9" fill="#9bf2ff" opacity="0.88"/>`;
    if (v26) particles += renderBloomLight(lx - 80, doorTop - 105, 160, 48, "#6ee2f5", 0.22);
  }
  return { far, mid, fore, particles };
}

function buildRemyWindow2027(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const tod = resolveTimeOfDay(sc, p) ?? 0.6;
  let far = "", mid = "", fore = "", particles = "";

  // Warm golden apartment walls
  mid += `<defs>
    <linearGradient id="e10-w27-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4d3a24"/><stop offset="100%" stop-color="#2e2317"/></linearGradient>
    <linearGradient id="e10-w27-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${tod > 0.5 ? "#060b1c" : "#111c3a"}"/><stop offset="100%" stop-color="${tod > 0.5 ? "#152347" : "#28396b"}"/></linearGradient>
  </defs>`;
  mid += `<rect x="-240" y="-240" width="${W + 480}" height="${E10_F + 240}" fill="url(#e10-w27-wall)"/>`;
  mid += `<rect x="-240" y="${E10_F}" width="${W + 480}" height="${H - E10_F + 300}" fill="#6e4f2f"/>`;

  // Large night window
  const wTop = yAt(E10_F, M.windowTop) - 210;
  const wBot = yAt(E10_F, M.windowSill) + 20;
  const wx = 130, ww = 820, wh = wBot - wTop;
  mid += `<rect x="${wx}" y="${wTop}" width="${ww}" height="${wh}" rx="12" fill="url(#e10-w27-sky)" stroke="#9e743c" stroke-width="16"/>`;
  // Stars outside
  for (let i = 0; i < 24; i++) {
    const sx = wx + 30 + ((i * 97) % (ww - 60));
    const sy = wTop + 26 + ((i * 53) % (wh - 80));
    const sr = 2 + (i % 3);
    const sop = 0.45 + 0.45 * Math.sin(t * 2.4 + i);
    mid += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#fff8d6" opacity="${sop.toFixed(2)}"/>`;
  }
  // Glowing "2027" built from warm golden string lights across the window!
  const glowPulse = 0.85 + 0.15 * Math.sin(t * 3.2);
  mid += `<path d="M${wx + 10} ${wTop + 65} Q540 ${wTop + 125} ${wx + ww - 10} ${wTop + 65}" stroke="#8a6c3a" stroke-width="4" fill="none"/>`;
  for (let bx = wx + 55; bx < wx + ww - 40; bx += 68) {
    const k = (bx - wx) / ww;
    const by = wTop + 65 + Math.sin(k * Math.PI) * 32;
    mid += `<circle cx="${bx}" cy="${by.toFixed(1)}" r="9" fill="#ffe580" opacity="${glowPulse.toFixed(2)}"/>`;
  }
  mid += `<text x="540" y="${(wTop + wh * 0.44).toFixed(1)}" text-anchor="middle" font-family="${E10_FONT}" font-size="168" fill="#ffd966" stroke="#fff6cf" stroke-width="5" letter-spacing="14" opacity="${glowPulse.toFixed(2)}">2027</text>`;
  if (v26) particles += renderBloomLight(230, wTop + 40, 620, 180, "#ffd45c", 0.14);

  // Subtle clock badge when sc.timeBadge is set
  if (sc.timeBadge) {
    fore += `<g transform="translate(835 230)">
      <rect x="-150" y="-40" width="300" height="80" rx="40" fill="#17120c" fill-opacity="0.88" stroke="#ffd65c" stroke-width="4"/>
      <text x="0" y="14" text-anchor="middle" font-family="${E10_FONT}" font-size="40" fill="#ffd65c">${sc.timeBadge}</text>
    </g>`;
  }
  particles += e10GoldSparks(t, 22);
  return { far, mid, fore, particles };
}

function buildEp10Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "remy_notebook") {
    mid += `<rect x="-240" y="-240" width="${W + 480}" height="${H + 480}" fill="#2b2116"/>`;
    mid += `<defs>
      <radialGradient id="e10-nb-glow" cx="50%" cy="46%" r="58%">
        <stop offset="0%" stop-color="#ffe7a6" stop-opacity="0.48"/>
        <stop offset="100%" stop-color="#2b2116" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    mid += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#e10-nb-glow)"/>`;
    const push = 1 + p * 0.05;
    mid += `<g transform="translate(540 880) scale(${push.toFixed(4)}) rotate(-2.5) translate(-540 -880)">`;
    // Notebook cover shadow & cream open page
    mid += `<rect x="135" y="425" width="830" height="920" rx="28" fill="#140e08" opacity="0.45"/>`;
    mid += `<rect x="120" y="410" width="830" height="920" rx="24" fill="#d49e38" stroke="#7d5816" stroke-width="8"/>`;
    mid += `<rect x="155" y="438" width="765" height="864" rx="14" fill="#fffaf0" stroke="#d9c69e" stroke-width="4"/>`;
    // Binding spine left
    mid += `<rect x="120" y="410" width="44" height="920" rx="12" fill="#b38022" stroke="#6e4b10" stroke-width="5"/>`;
    // Ruled notebook lines
    for (let ly = 580; ly <= 1220; ly += 80) {
      mid += `<line x1="190" y1="${ly}" x2="885" y2="${ly}" stroke="#d9e4f0" stroke-width="3"/>`;
    }
    // Header "2027"
    mid += `<text x="535" y="545" text-anchor="middle" font-family="${E10_FONT}" font-size="56" fill="#c78d1c" letter-spacing="8">2027</text>`;
    // The one line: "Walk 10 minutes a day."
    mid += `<text x="535" y="795" text-anchor="middle" font-family="${E10_FONT}" font-size="60" fill="#1f2430">Walk 10 minutes</text>`;
    mid += `<text x="535" y="885" text-anchor="middle" font-family="${E10_FONT}" font-size="60" fill="#1f2430">a day.</text>`;
    // Animated golden underline drawing in
    const ulen = Math.round(e10ease(p / 0.7) * 460);
    mid += `<line x1="305" y1="916" x2="${305 + ulen}" y2="916" stroke="#f0b429" stroke-width="11" stroke-linecap="round"/>`;
    mid += `</g>`;
    if (v26) mid += renderBloomLight(180, 400, 720, 300, "#ffe090", 0.22);
  }
  return { far: "", mid, fore: "", particles: e10GoldSparks(t, 16) };
}
// ===================== end Set pack 10 
// ===================== Set pack 11: taxi cab at night
const E11_FONT = "'Trebuchet MS','Arial Black',sans-serif";
const e11ease = (u) => { const c = Math.max(0, Math.min(1, u)); return 1 - Math.pow(1 - c, 3); };

function e11DaughterPhoto(x, y, s = 1, rot = -4) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <rect x="-46" y="-56" width="92" height="112" rx="6" fill="#fffdf7" stroke="#6a5646" stroke-width="4"/>
    <rect x="-36" y="-46" width="72" height="74" rx="3" fill="#8cc8e6"/>
    <circle cx="0" cy="-14" r="17" fill="#d9a279" stroke="#7a4c2d" stroke-width="2"/>
    <path d="M-18 -18 Q-14 -36 0 -36 Q14 -36 18 -18 Q10 -24 0 -24 Q-10 -24 -18 -18 Z" fill="#2c221d"/>
    <circle cx="-6" cy="-15" r="2.2" fill="#261c16"/><circle cx="6" cy="-15" r="2.2" fill="#261c16"/>
    <path d="M-6 -6 Q0 0 6 -6" fill="none" stroke="#7a3e2e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-24 28 Q0 4 24 28 Z" fill="#e86f8c" stroke="#9e3954" stroke-width="2"/>
    <circle cx="0" cy="-54" r="6" fill="#d9423a" stroke="#7d1f1a" stroke-width="2"/>
  </g>`;
}

function e11YellowCab(x, y, s = 1, opts = {}) {
  const { headlights = true, redWash = false, brake = true, speedLines = false, flip = false } = opts;
  const dir = flip ? -1 : 1;
  let g = `<g transform="translate(${x} ${y}) scale(${(s * dir).toFixed(3)} ${s.toFixed(3)})">`;
  if (speedLines) {
    g += `<line x1="-260" y1="-60" x2="-150" y2="-60" stroke="#ffe7a3" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
      <line x1="-290" y1="-25" x2="-170" y2="-25" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.5"/>`;
  }
  if (headlights) {
    g += `<path d="M170 -36 L430 -95 L430 35 L170 -10 Z" fill="#fff1b8" opacity="0.22"/>`;
  }
  // Shadow
  g += `<ellipse cx="0" cy="10" rx="185" ry="22" fill="#090d16" opacity="0.55"/>`;
  // Body
  g += `<path d="M-175 -10 L-168 -66 Q-162 -82 -140 -84 L-86 -88 L-48 -144 Q-38 -156 -16 -156 L58 -156 Q82 -156 96 -138 L128 -88 L160 -82 Q178 -78 180 -56 L180 -10 Q180 4 166 4 L-162 4 Q-175 4 -175 -10 Z" fill="#f2b824" stroke="#5e4107" stroke-width="5" stroke-linejoin="round"/>`;
  // Taxi roof sign
  g += `<rect x="-26" y="-182" width="66" height="28" rx="6" fill="#fff4c4" stroke="#6e4b08" stroke-width="4"/>
    <text x="7" y="-162" text-anchor="middle" font-family="${E11_FONT}" font-size="16" font-weight="900" fill="#231d12">TAXI</text>`;
  // Windows
  g += `<path d="M-74 -90 L-42 -140 L12 -140 L12 -90 Z" fill="#253652" stroke="#5e4107" stroke-width="4"/>
    <path d="M24 -90 L24 -140 L76 -140 L110 -90 Z" fill="#253652" stroke="#5e4107" stroke-width="4"/>`;
  // Checker stripe
  for (let i = 0; i < 12; i++) {
    const cx = -140 + i * 24;
    g += `<rect x="${cx}" y="-54" width="12" height="10" fill="${i % 2 === 0 ? "#1b1d24" : "#fff9e6"}"/>`;
    g += `<rect x="${cx + 12}" y="-44" width="12" height="10" fill="${i % 2 === 0 ? "#1b1d24" : "#fff9e6"}"/>`;
  }
  // Headlight + brake light
  g += `<rect x="166" y="-56" width="16" height="22" rx="4" fill="#fff5cc" stroke="#6e4b08" stroke-width="2.5"/>`;
  g += `<rect x="-176" y="-56" width="14" height="24" rx="4" fill="${brake ? "#ff3b30" : "#8c2320"}" stroke="#4a1412" stroke-width="2.5"/>`;
  if (redWash) {
    g += `<path d="M-168 -66 L160 -82 L180 -56 L-175 -56 Z" fill="#ff3b30" opacity="0.16"/>`;
  }
  // Wheels
  for (const wx of [-106, 108]) {
    g += `<circle cx="${wx}" cy="4" r="34" fill="#1d2028" stroke="#0d0f14" stroke-width="5"/>
      <circle cx="${wx}" cy="4" r="16" fill="#aeb6c4" stroke="#484f5e" stroke-width="3"/>`;
  }
  return g + `</g>`;
}

function e11TrafficLight(x, y, state = "red", s = 1, v26 = true) {
  const redOn = state === "red";
  const yelOn = state === "yellow";
  const grnOn = state === "green";
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += `<rect x="-28" y="-92" width="56" height="184" rx="14" fill="#1c2029" stroke="#0b0d12" stroke-width="5"/>`;
  g += `<circle cx="0" cy="-54" r="18" fill="${redOn ? "#ff3b30" : "#3b1718"}"/>`;
  g += `<circle cx="0" cy="0" r="18" fill="${yelOn ? "#ffc836" : "#3d3115"}"/>`;
  g += `<circle cx="0" cy="54" r="18" fill="${grnOn ? "#2ee06e" : "#153622"}"/>`;
  g += `</g>`;
  if (v26) {
    if (redOn) g += renderBloomLight(x - 18, y - 54 * s - 18, 36, 36, "#ff3b30", 1.15);
    if (yelOn) g += renderBloomLight(x - 18, y - 18, 36, 36, "#ffc836", 1.0);
    if (grnOn) g += renderBloomLight(x - 18, y + 54 * s - 18, 36, 36, "#2ee06e", 1.05);
  }
  return g;
}

function e11CitySkyline(yBase, dark = true, gold = false) {
  let s = "";
  const fill1 = gold ? "#5c4a58" : (dark ? "#131c33" : "#334663");
  const fill2 = gold ? "#785a5e" : (dark ? "#1b2847" : "#445a7a");
  const winCol = gold ? "#ffe19c" : (dark ? "#ffd37a" : "#d8e6f8");
  for (let i = 0; i < 13; i++) {
    const bx = -140 + i * 105;
    const bw = 82 + (i % 3) * 14;
    const bh = 160 + ((i * 73) % 240);
    s += `<rect x="${bx}" y="${yBase - bh}" width="${bw}" height="${bh + 60}" fill="${i % 2 ? fill1 : fill2}" stroke="#0d1324" stroke-width="2" opacity="0.95"/>`;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if ((i + r * 3 + c) % 3 !== 0) {
          s += `<rect x="${bx + 12 + c * 22}" y="${yBase - bh + 20 + r * 32}" width="11" height="16" rx="1.5" fill="${winCol}" opacity="${dark ? 0.65 : 0.45}"/>`;
        }
      }
    }
  }
  return s;
}

function buildCabInteriorNight(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const green = !!sc.greenLight;
  const sigCol = green ? "#2ee06e" : "#ff3b30";
  let far = skyLayer("rainnight", t);
  far += e11CitySkyline(780, true, false);
  // Wet road visible through windshield
  far += `<rect x="-200" y="760" width="${W + 400}" height="520" fill="#171e2c"/>`;
  far += `<path d="M440 760 L640 760 L1180 1280 L-100 1280 Z" fill="#21293a"/>`;
  // Wet reflection of traffic light on asphalt
  far += `<ellipse cx="540" cy="960" rx="220" ry="34" fill="${sigCol}" opacity="0.22"/>`;
  // Hanging traffic light outside windshield
  far += `<line x1="-100" y1="430" x2="1180" y2="430" stroke="#181c26" stroke-width="8"/>`;
  far += e11TrafficLight(540, 480, green ? "green" : "red", 0.72, v26);

  let mid = "";
  // Cab roof & A-pillars framing windshield
  mid += `<path d="M-200 -100 L1280 -100 L1280 280 L940 280 L1080 1280 L1280 1280 L1280 2020 L-200 2020 L-200 1280 L0 1280 L140 280 L-200 280 Z" fill="#232732" stroke="#11131a" stroke-width="6"/>`;
  // Yellow cab side trim visible on doors
  mid += `<rect x="-80" y="1020" width="120" height="360" fill="#d9a11e" opacity="0.85"/>`;
  mid += `<rect x="1040" y="1020" width="120" height="360" fill="#d9a11e" opacity="0.85"/>`;
  // Subtle wiper sweep across windshield
  const wipAng = -28 + Math.sin(t * 2.6) * 26;
  mid += `<g transform="translate(360 1160) rotate(${wipAng.toFixed(1)})"><line x1="0" y1="0" x2="290" y2="-340" stroke="#12151e" stroke-width="8" stroke-linecap="round"/></g>`;

  // Rearview mirror at top center
  mid += `<rect x="528" y="260" width="24" height="58" fill="#181b24"/>`;
  mid += `<rect x="345" y="310" width="390" height="118" rx="22" fill="#1a1e28" stroke="#0c0e14" stroke-width="6"/>`;
  mid += `<rect x="361" y="324" width="358" height="90" rx="14" fill="#283247"/>`;
  if (sc.rearview) {
    // Dez's steady eyes reflected in the rearview mirror!
    mid += `<g transform="translate(540 374)">
      <ellipse cx="0" cy="-6" rx="95" ry="42" fill="#d9a279" opacity="0.88"/>
      <path d="M-98 -22 Q0 -56 98 -22 Z" fill="#7a2232"/>
      <ellipse cx="-32" cy="-6" rx="14" ry="8" fill="#fffaf4"/><circle cx="-30" cy="-6" r="5.5" fill="#2c2018"/>
      <ellipse cx="32" cy="-6" rx="14" ry="8" fill="#fffaf4"/><circle cx="34" cy="-6" r="5.5" fill="#2c2018"/>
      <path d="M-48 -20 Q-32 -25 -16 -19" stroke="#9ea5b0" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M16 -19 Q32 -25 48 -20" stroke="#9ea5b0" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    </g>`;
  }

  // Dashboard + steering wheel + clipped daughter photo (in fore so actors sit behind dash naturally, or mid)
  let fore = `<path d="M-100 1240 Q540 1185 1180 1240 L1180 1980 L-100 1980 Z" fill="#1f232e" stroke="#0f1117" stroke-width="6"/>`;
  // Instrument cluster glow
  fore += `<rect x="135" y="1265" width="240" height="72" rx="18" fill="#121620" stroke="#363d4f" stroke-width="4"/>`;
  fore += `<circle cx="205" cy="1301" r="24" fill="none" stroke="#53c8ff" stroke-width="4"/>`;
  fore += `<circle cx="305" cy="1301" r="24" fill="none" stroke="#53c8ff" stroke-width="4"/>`;
  // Steering wheel on left
  fore += `<circle cx="255" cy="1355" r="145" fill="none" stroke="#151820" stroke-width="24"/>`;
  fore += `<circle cx="255" cy="1355" r="145" fill="none" stroke="#323847" stroke-width="5"/>`;
  fore += `<circle cx="255" cy="1355" r="34" fill="#232836" stroke="#11131a" stroke-width="5"/>`;
  // Small photo of Dez's daughter clipped to center dashboard!
  fore += e11DaughterPhoto(555, 1222, 0.72, -5);
  // Subtle red light rim on dashboard top edge ONLY (never washing faces)
  fore += `<path d="M60 1230 Q540 1192 1020 1230" fill="none" stroke="${sigCol}" stroke-width="5" opacity="0.45"/>`;

  return { far, mid, fore, particles: rain(t, 0.7) };
}

function buildCabIntersectionNight(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const green = !!sc.greenLight;
  let far = skyLayer("rainnight", t);
  far += e11CitySkyline(1010, true, false);
  let mid = "";
  // Wide empty city intersection & wet asphalt
  mid += `<rect x="-200" y="1000" width="${W + 400}" height="960" fill="#181f2e"/>`;
  mid += `<rect x="-200" y="1000" width="${W + 400}" height="48" fill="#2b3346"/>`;
  // Crosswalk stripes
  for (let i = 0; i < 6; i++) {
    mid += `<rect x="${110 + i * 155}" y="1360" width="95" height="24" rx="4" fill="#d9dfe8" opacity="0.68"/>`;
  }
  // Wet street reflections
  const sigCol = green ? "#2ee06e" : "#ff3b30";
  mid += `<ellipse cx="540" cy="1210" rx="280" ry="44" fill="${sigCol}" opacity="0.22"/>`;
  mid += `<ellipse cx="260" cy="1160" rx="140" ry="20" fill="#ffb84d" opacity="0.16"/>`;
  mid += `<ellipse cx="860" cy="1160" rx="140" ry="20" fill="#ffb84d" opacity="0.16"/>`;
  // Street lamps
  mid += streetLamp(140, 1020, 410, true);
  mid += streetLamp(940, 1020, 410, true);
  // Overhead traffic signal pole
  mid += `<rect x="865" y="420" width="22" height="610" fill="#262c38" stroke="#10131a" stroke-width="4"/>`;
  mid += `<rect x="260" y="438" width="620" height="18" rx="6" fill="#262c38" stroke="#10131a" stroke-width="4"/>`;
  mid += e11TrafficLight(540, 525, green ? "green" : "red", 0.95, v26);

  // Yellow cab: stopped on red, smoothly rolling forward on green!
  const cabX = green ? (390 + e11ease(p) * 320) : 420;
  mid += e11YellowCab(cabX, 1320, 1.15, { headlights: true, redWash: !green, brake: !green });

  // Optional "$500 -> $600" money counter badge in upper safe zone
  let fore = "";
  if (sc.offerCounter) {
    const step = p > 0.35;
    fore += `<g transform="translate(540 245)">
      <rect x="-210" y="-44" width="420" height="88" rx="22" fill="#131926" stroke="#4f9a5b" stroke-width="5" opacity="0.94"/>
      <text x="0" y="16" text-anchor="middle" font-family="${E11_FONT}" font-size="48" font-weight="900" fill="${step ? "#6bf082" : "#e8f5ea"}">${step ? "$500  →  $600" : "$500 CASH"}</text>
    </g>`;
  }
  if (sc.timeBadge) {
    fore += `<g transform="translate(540 240)">
      <rect x="-135" y="-36" width="270" height="72" rx="18" fill="#121826" stroke="#ff5e52" stroke-width="4" opacity="0.92"/>
      <text x="0" y="14" text-anchor="middle" font-family="${E11_FONT}" font-size="40" font-weight="900" fill="#fff3e6">${sc.timeBadge}</text>
    </g>`;
  }
  return { far, mid, fore, particles: rain(t, 1.15) };
}

function buildCabMontageStop(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const beat = p < 0.34 ? 0 : (p < 0.67 ? 1 : 2);
  const bp = beat === 0 ? p / 0.34 : (beat === 1 ? (p - 0.34) / 0.33 : (p - 0.67) / 0.33);
  let far = skyLayer("rainnight", t);
  far += e11CitySkyline(1010, true, false);
  let mid = `<rect x="-200" y="1000" width="${W + 400}" height="960" fill="#192130"/>`;
  for (let i = 0; i < 6; i++) {
    mid += `<rect x="${110 + i * 155}" y="1355" width="95" height="22" rx="4" fill="#d9dfe8" opacity="0.65"/>`;
  }
  let label = "";
  if (beat === 0) {
    label = "STOPS FOR A CAT";
    mid += e11YellowCab(310, 1325, 1.05, { headlights: true, brake: true });
    // Cute orange tabby cat trotting across crosswalk!
    const catX = 630 + bp * 260;
    const bob = Math.abs(Math.sin(t * 14)) * 8;
    mid += `<g transform="translate(${catX.toFixed(1)} ${(1335 - bob).toFixed(1)})">
      <ellipse cx="0" cy="0" rx="34" ry="20" fill="#e88a38" stroke="#6e380e" stroke-width="4"/>
      <circle cx="30" cy="-16" r="18" fill="#e88a38" stroke="#6e380e" stroke-width="4"/>
      <polygon points="20,-30 26,-46 34,-30" fill="#e88a38" stroke="#6e380e" stroke-width="3"/>
      <polygon points="32,-30 40,-46 46,-28" fill="#e88a38" stroke="#6e380e" stroke-width="3"/>
      <path d="M-32 -6 Q-56 -32 -44 -52" fill="none" stroke="#e88a38" stroke-width="9" stroke-linecap="round"/>
      <circle cx="36" cy="-18" r="3" fill="#1f1712"/>
    </g>`;
  } else if (beat === 1) {
    label = "SCHOOL ZONE · 20 MPH";
    mid += e11YellowCab(340, 1325, 1.05, { headlights: true, brake: true });
    // Glowing yellow SCHOOL ZONE sign
    mid += `<rect x="785" y="760" width="16" height="580" fill="#6b7485" stroke="#222630" stroke-width="4"/>`;
    mid += `<polygon points="793,640 885,732 793,824 701,732" fill="#ffd23f" stroke="#2b2410" stroke-width="6"/>`;
    mid += `<text x="793" y="726" text-anchor="middle" font-family="${E11_FONT}" font-size="24" font-weight="900" fill="#1f1a0d">SCHOOL</text>`;
    mid += `<text x="793" y="756" text-anchor="middle" font-family="${E11_FONT}" font-size="24" font-weight="900" fill="#1f1a0d">ZONE</text>`;
    mid += `<rect x="735" y="836" width="116" height="86" rx="8" fill="#f7f9fc" stroke="#1e232e" stroke-width="5"/>`;
    mid += `<text x="793" y="896" text-anchor="middle" font-family="${E11_FONT}" font-size="52" font-weight="900" fill="#1b1e26">20</text>`;
    if (v26) mid += renderBloomLight(765, 600, 56, 40, "#ffd23f", 0.9);
  } else {
    label = "EVERY YELLOW LIGHT";
    mid += `<rect x="780" y="450" width="20" height="590" fill="#262c38" stroke="#10131a" stroke-width="4"/>`;
    mid += `<rect x="340" y="468" width="460" height="16" rx="6" fill="#262c38" stroke="#10131a" stroke-width="4"/>`;
    mid += e11TrafficLight(560, 550, "yellow", 0.92, v26);
    mid += `<ellipse cx="560" cy="1220" rx="240" ry="38" fill="#ffc836" opacity="0.22"/>`;
    mid += e11YellowCab(400, 1325, 1.08, { headlights: true, brake: true });
  }
  const fore = `<g transform="translate(540 250)">
    <rect x="-250" y="-40" width="500" height="80" rx="20" fill="#131926" stroke="#f2b824" stroke-width="4.5" opacity="0.93"/>
    <text x="0" y="15" text-anchor="middle" font-family="${E11_FONT}" font-size="38" font-weight="900" fill="#fff5d6">${label}</text>
  </g>`;
  return { far, mid, fore, particles: rain(t, 1.0) };
}

function buildAirportCurbNight(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = skyLayer("rainnight", t);
  let mid = "";
  // Terminal glass facade
  mid += `<rect x="-120" y="480" width="${W + 240}" height="620" fill="#1e2d48" stroke="#0f1726" stroke-width="6"/>`;
  for (let i = 0; i < 6; i++) {
    mid += `<rect x="${-40 + i * 195}" y="580" width="165" height="440" rx="6" fill="#3a5c8a" opacity="0.52" stroke="#142036" stroke-width="4"/>`;
  }
  // Illuminated DEPARTURES overhang
  mid += `<rect x="-120" y="440" width="${W + 240}" height="120" fill="#232c3d" stroke="#0e131c" stroke-width="6"/>`;
  mid += `<rect x="210" y="464" width="660" height="72" rx="12" fill="#111928" stroke="#53c8ff" stroke-width="4"/>`;
  mid += `<text x="540" y="516" text-anchor="middle" font-family="${E11_FONT}" font-size="44" font-weight="900" fill="#8ce0ff" letter-spacing="6">DEPARTURES</text>`;
  if (v26) mid += renderBloomLight(230, 468, 620, 64, "#6ad4ff", 0.55);

  // Sidewalk curb & wet street
  mid += `<rect x="-200" y="1090" width="${W + 400}" height="280" fill="#384052"/>`;
  mid += `<rect x="-200" y="1350" width="${W + 400}" height="620" fill="#181f2d"/>`;
  mid += `<ellipse cx="540" cy="1440" rx="340" ry="38" fill="#6ad4ff" opacity="0.16"/>`;
  // Yellow cab parked at left curb
  mid += e11YellowCab(105, 1365, 0.86, { headlights: true, brake: false });
  return { far, mid, fore: "", particles: rain(t, 0.85) };
}

function buildCabDepotDawn(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = skyLayer("dawn", t);
  far += e11CitySkyline(940, false, false);
  let mid = "";
  // Metro Cab Co. depot building
  mid += `<rect x="40" y="520" width="1000" height="540" rx="10" fill="#3a4a63" stroke="#1e2838" stroke-width="6"/>`;
  mid += `<rect x="220" y="555" width="640" height="84" rx="12" fill="#1f2c40" stroke="#f2b824" stroke-width="5"/>`;
  mid += `<text x="540" y="613" text-anchor="middle" font-family="${E11_FONT}" font-size="44" font-weight="900" fill="#ffd666" letter-spacing="4">METRO CAB CO.</text>`;
  // Dispatch booth window (warm interior glow against cold blue dawn)
  mid += `<rect x="130" y="700" width="330" height="220" rx="10" fill="#ffd98a" stroke="#1f2838" stroke-width="6" opacity="0.88"/>`;
  mid += `<rect x="570" y="720" width="360" height="340" rx="8" fill="#232d3f" stroke="#151b26" stroke-width="6"/>`;
  // Parked yellow cabs in bay
  mid += `<rect x="-200" y="1050" width="${W + 400}" height="920" fill="#3b4659"/>`;
  mid += e11YellowCab(820, 1130, 0.62, { headlights: false, brake: false });
  if (v26) {
    mid += renderBloomLight(140, 710, 310, 200, "#ffd47a", 0.35);
    mid += renderVolumetricMist(t, "#b8d0ef", 0.24);
  }
  return { far, mid, fore: "", particles: "" };
}

function buildOwnerOffice(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const gold = tm === "golden" || tm === "sunrise" || tm === "gold";
  let far = skyLayer(gold ? "gold" : "dawn", t);
  far += e11CitySkyline(900, false, gold);
  let mid = "";
  // Office walls
  const wallCol = gold ? "#f2e2c4" : "#cbd6e6";
  const trimCol = gold ? "#8c6239" : "#4a586e";
  mid += `<rect x="-150" y="-60" width="${W + 300}" height="1220" fill="${wallCol}"/>`;
  // Panoramic window
  mid += `<rect x="110" y="210" width="860" height="580" rx="12" fill="none" stroke="${trimCol}" stroke-width="18"/>`;
  // Punch window transparent by layering sky inside it!
  mid += `<clipPath id="e11_win_clip"><rect x="119" y="219" width="842" height="562" rx="6"/></clipPath>`;
  mid += `<g clip-path="url(#e11_win_clip)">${skyLayer(gold ? "gold" : "dawn", t)}${e11CitySkyline(785, false, gold)}</g>`;
  mid += `<line x1="540" y1="210" x2="540" y2="790" stroke="${trimCol}" stroke-width="12"/>`;
  if (v26 && gold) {
    mid += renderBloomLight(140, 240, 800, 480, "#ffd875", 0.42);
  }
  // Wood floor
  mid += `<rect x="-200" y="1140" width="${W + 400}" height="840" fill="${gold ? "#9e7348" : "#6b594b"}"/>`;
  // Daughter's photo pinned to new office wall (Scenes 16-17)!
  if (sc.photoOnWall) {
    mid += `<rect x="755" y="830" width="210" height="230" rx="10" fill="#d9b98b" stroke="#7d5832" stroke-width="6"/>`;
    mid += e11DaughterPhoto(860, 945, 1.45, -3);
  }
  // Executive swivel chair (spins on chairSpin)
  const chairScaleX = sc.chairSpin ? (0.35 + 0.65 * e11ease(Math.min(1, p * 2.2))) : 1;
  mid += `<g transform="translate(700 1190) scale(${chairScaleX.toFixed(3)} 1)">
    <rect x="-78" y="-210" width="156" height="220" rx="28" fill="#2a2422" stroke="#141110" stroke-width="6"/>
  </g>`;
  // Mahogany desk in front of chair
  let fore = `<rect x="460" y="1215" width="520" height="190" rx="12" fill="#5e361e" stroke="#301a0d" stroke-width="6"/>`;
  fore += `<rect x="445" y="1195" width="550" height="32" rx="8" fill="#784728" stroke="#301a0d" stroke-width="5"/>`;
  if (sc.photoOnWall) {
    // Desk nameplate "DEZ · HEAD OF DRIVER SAFETY"
    fore += `<rect x="575" y="1152" width="290" height="46" rx="6" fill="#1e2e4f" stroke="#e3b138" stroke-width="4"/>`;
    fore += `<text x="720" y="1183" text-anchor="middle" font-family="${E11_FONT}" font-size="22" font-weight="900" fill="#ffe18c">HEAD OF SAFETY</text>`;
  }
  return { far: "", mid, fore, particles: gold ? ambientParticles("dust", t) : "" };
}

function buildFlashbackStrip(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#101522"/>`;
  const panels = [
    { y: 260, label: "DRIVER #07  ·  RAN RED LIGHT", shift: p * 180 },
    { y: 660, label: "DRIVER #19  ·  TOOK THE CASH", shift: p * 220 },
    { y: 1060, label: "DRIVER #38  ·  BLEW THE SIGNAL", shift: p * 200 },
  ];
  for (let i = 0; i < panels.length; i++) {
    const pn = panels[i];
    mid += `<g transform="translate(80 ${pn.y})">
      <rect x="0" y="0" width="920" height="340" rx="20" fill="#1a2235" stroke="#ff4a3f" stroke-width="6"/>
      <rect x="6" y="210" width="908" height="124" rx="14" fill="#141a26"/>
      ${e11TrafficLight(835, 115, "red", 0.56, v26)}
      ${e11YellowCab(280 + pn.shift, 275, 0.72, { headlights: true, redWash: true, brake: false, speedLines: true })}
      <g transform="translate(155 115) rotate(-12)">
        <rect x="-60" y="-32" width="120" height="64" rx="8" fill="#4f9a5b" stroke="#1e4524" stroke-width="4"/>
        <text x="0" y="12" text-anchor="middle" font-family="${E11_FONT}" font-size="34" font-weight="900" fill="#effff2">$500</text>
      </g>
      <rect x="24" y="20" width="460" height="44" rx="10" fill="#0d121d" opacity="0.88"/>
      <text x="44" y="50" font-family="${E11_FONT}" font-size="24" font-weight="900" fill="#ff8f87">${pn.label}</text>
    </g>`;
  }
  return { far: "", mid, fore: "", particles: rain(t, 0.65) };
}

function buildEp11Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "cab_cash_hook") {
    // 0:00 PEAK SHOT: Five $100 bills fanned in Grant's hand inside cab, red traffic-light glow!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#141824"/>`;
    // Rainy windshield & red traffic light behind
    mid += `<rect x="40" y="160" width="1000" height="720" rx="28" fill="#1a2236" stroke="#0d1018" stroke-width="10"/>`;
    mid += e11CitySkyline(780, true, false);
    mid += e11TrafficLight(835, 355, "red", 1.15, v26);
    // Dez's maroon flat cap & calm profile on left
    mid += `<g transform="translate(210 780)">
      <path d="M-110 180 Q-100 20 0 10 Q100 20 110 180 Z" fill="#46515e" stroke="#1e242c" stroke-width="6"/>
      <circle cx="0" cy="-68" r="88" fill="#d9a279" stroke="#6e4326" stroke-width="5"/>
      <path d="M-96 -94 Q0 -168 106 -94 Z" fill="#7a2232" stroke="#45101a" stroke-width="5"/>
      <path d="M-86 -94 L126 -108 Q106 -124 -86 -108 Z" fill="#591622" stroke="#360c14" stroke-width="4"/>
      <path d="M-12 -32 Q24 -44 58 -26" fill="none" stroke="#b6bcc6" stroke-width="14" stroke-linecap="round"/>
      <ellipse cx="32" cy="-76" rx="12" ry="8" fill="#fffaf4"/><circle cx="36" cy="-76" r="5" fill="#2c2018"/>
    </g>`;
    // Five $100 bills fanned HUGE in Grant's hand from the right!
    const push = e11ease(Math.min(1, p * 1.8));
    const hx = 770 - push * 135;
    mid += `<g transform="translate(${hx.toFixed(1)} 950)">`;
    // Navy overcoat sleeve
    mid += `<rect x="75" y="10" width="380" height="150" rx="34" fill="#1e2e4f" stroke="#0f1729" stroke-width="7"/>`;
    // Silver watch cuff glint
    mid += `<rect x="52" y="22" width="36" height="124" rx="12" fill="#cfd8e6" stroke="#485366" stroke-width="5"/>`;
    // 5 fanned $100 bills
    for (let i = 0; i < 5; i++) {
      const ang = -48 + i * 18;
      mid += `<g transform="rotate(${ang})">
        <rect x="-265" y="-68" width="310" height="136" rx="12" fill="#4f9a5b" stroke="#1d4524" stroke-width="6"/>
        <rect x="-240" y="-48" width="260" height="96" rx="8" fill="#82c98d" opacity="0.55"/>
        <circle cx="-110" cy="0" r="34" fill="#2d6336" opacity="0.85"/>
        <text x="-110" y="16" text-anchor="middle" font-family="${E11_FONT}" font-size="44" font-weight="900" fill="#f0fff2">$100</text>
      </g>`;
    }
    // Hand gripping bills
    mid += `<ellipse cx="32" cy="82" rx="68" ry="58" fill="#eac09d" stroke="#7d5336" stroke-width="5"/>`;
    mid += `</g>`;
    // Bold "$500" badge at top safe zone
    mid += `<g transform="translate(540 245)">
      <rect x="-280" y="-48" width="560" height="96" rx="24" fill="#141926" stroke="#ff4a3f" stroke-width="5" opacity="0.95"/>
      <text x="0" y="18" text-anchor="middle" font-family="${E11_FONT}" font-size="46" font-weight="900" fill="#fff5e6">$500 TO RUN THIS LIGHT</text>
    </g>`;
    return { far: "", mid, fore: "", particles: rain(t, 0.7) };
  }
  if (name === "cab_phone_rating") {
    // Smartphone insert: 1-star rating notification + Dez's daughter photo on dash!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#141a26"/>`;
    // Phone frame
    const pop = 0.94 + 0.06 * e11ease(Math.min(1, p * 2.2));
    mid += `<g transform="translate(540 720) scale(${pop.toFixed(3)})">
      <rect x="-245" y="-410" width="490" height="820" rx="52" fill="#1b202b" stroke="#475063" stroke-width="10"/>
      <rect x="-218" y="-368" width="436" height="736" rx="34" fill="#f7f9fc"/>
      <rect x="-70" y="-392" width="140" height="14" rx="7" fill="#323846"/>
      <text x="0" y="-280" text-anchor="middle" font-family="${E11_FONT}" font-size="30" font-weight="900" fill="#647085" letter-spacing="3">RIDE COMPLETE</text>
      <rect x="-185" y="-235" width="370" height="310" rx="26" fill="#fff1f0" stroke="#ff4a3f" stroke-width="5"/>
      <text x="0" y="-145" text-anchor="middle" font-family="${E11_FONT}" font-size="68" font-weight="900" fill="#e03228">★☆☆☆☆</text>
      <text x="0" y="-62" text-anchor="middle" font-family="${E11_FONT}" font-size="52" font-weight="900" fill="#1e2430">1.0 STAR</text>
      <text x="0" y="2" text-anchor="middle" font-family="${E11_FONT}" font-size="32" font-weight="700" fill="#c7322a">TIP: $0.00</text>
      <text x="0" y="50" text-anchor="middle" font-family="${E11_FONT}" font-size="28" fill="#525d70">"Drove way too slow."</text>
    </g>`;
    if (v26) mid += renderBloomLight(360, 480, 360, 120, "#ff4a3f", 0.25);
    // Daughter's photo clipped right beside on dashboard!
    mid += e11DaughterPhoto(835, 1185, 1.35, -7);
    return { far: "", mid, fore: "", particles: "" };
  }
  if (name === "cab_safety_badge") {
    // Sunrise gold executive desk + gleaming gold badge sliding across!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#6e4226"/>`;
    // Wood grain lines
    for (let ly = 120; ly < 1800; ly += 130) {
      mid += `<line x1="-100" y1="${ly}" x2="1180" y2="${ly + 14}" stroke="#54301a" stroke-width="6" opacity="0.45"/>`;
    }
    // Warm sunrise sunlight diagonal band
    mid += `<polygon points="-100,120 1180,460 1180,1080 -100,740" fill="#ffe18c" opacity="0.22"/>`;
    const slideX = 820 - e11ease(Math.min(1, p * 1.45)) * 280;
    mid += `<g transform="translate(${slideX.toFixed(1)} 840) rotate(-4)">
      <rect x="-270" y="-330" width="540" height="660" rx="34" fill="#fffaf0" stroke="#d99e26" stroke-width="14"/>
      <rect x="-270" y="-330" width="540" height="148" rx="30" fill="#1e2e4f"/>
      <text x="0" y="-235" text-anchor="middle" font-family="${E11_FONT}" font-size="36" font-weight="900" fill="#ffe082" letter-spacing="5">METRO CAB CO.</text>
      <circle cx="0" cy="-42" r="78" fill="#f5c242" stroke="#9e6d12" stroke-width="7"/>
      <text x="0" y="-16" text-anchor="middle" font-family="${E11_FONT}" font-size="78" font-weight="900" fill="#1e2e4f">★</text>
      <text x="0" y="108" text-anchor="middle" font-family="${E11_FONT}" font-size="64" font-weight="900" fill="#1e2430">DEZ</text>
      <rect x="-220" y="150" width="440" height="115" rx="18" fill="#1e2e4f"/>
      <text x="0" y="200" text-anchor="middle" font-family="${E11_FONT}" font-size="34" font-weight="900" fill="#ffd966">HEAD OF</text>
      <text x="0" y="246" text-anchor="middle" font-family="${E11_FONT}" font-size="36" font-weight="900" fill="#ffffff">DRIVER SAFETY</text>
    </g>`;
    if (v26) mid += renderBloomLight(220, 480, 640, 320, "#ffe082", 0.35);
    return { far: "", mid, fore: "", particles: ambientParticles("dust", t) };
  }
  return { far: "", mid, fore: "", particles: "" };
}
// ===================== end Set pack 11 
// ---------- Set pack 12: New Year's Eve living room
const E12_FONT = "'Archivo Black', sans-serif";

function e12Confetti(t, count = 42) {
  const cols = ["#ffd84a", "#ff4e6a", "#4fd1ff", "#9b7bff", "#5ee88b", "#ff9f43"];
  let s = "";
  for (let i = 0; i < count; i++) {
    const x0 = rnd(i, 12.1) * W;
    const sp = 140 + rnd(i, 12.2) * 190;
    const y = ((rnd(i, 12.3) * (H + 200) + t * sp) % (H + 200)) - 100;
    const x = x0 + Math.sin(t * (2.2 + rnd(i, 12.4) * 2) + i) * 34;
    const rot = (t * (90 + rnd(i, 12.5) * 140) + i * 47) % 360;
    const c = cols[i % cols.length];
    if (i % 3 === 0) {
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(5 + rnd(i, 12.6) * 5).toFixed(1)}" fill="${c}" opacity="0.9"/>`;
    } else {
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="14" height="8" rx="2" fill="${c}" opacity="0.92" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
  }
  return s;
}

function e12WallClock(cx, cy, r, timeText, spinAngle = null) {
  // Parse HH:MM for analog hands
  let hr = 12, mn = 0;
  const m = String(timeText || "12:00").match(/(\d+):(\d+)/);
  if (m) { hr = parseInt(m[1], 10); mn = parseInt(m[2], 10); }
  const mAng = spinAngle !== null ? spinAngle : (mn / 60) * 360 - 90;
  const hAng = spinAngle !== null ? spinAngle * 0.25 : (((hr % 12) + mn / 60) / 12) * 360 - 90;
  const mx = cx + Math.cos(mAng * Math.PI / 180) * (r * 0.68);
  const my = cy + Math.sin(mAng * Math.PI / 180) * (r * 0.68);
  const hx = cx + Math.cos(hAng * Math.PI / 180) * (r * 0.45);
  const hy = cy + Math.sin(hAng * Math.PI / 180) * (r * 0.45);
  let s = `<g>
    <circle cx="${cx}" cy="${cy}" r="${r + 9}" fill="#2b211a" stroke="#140e0b" stroke-width="5"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff8e8" stroke="#d9c6a3" stroke-width="4"/>`;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x1 = cx + Math.cos(a) * (r * 0.78), y1 = cy + Math.sin(a) * (r * 0.78);
    const x2 = cx + Math.cos(a) * (r * 0.90), y2 = cy + Math.sin(a) * (r * 0.90);
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#3b2f26" stroke-width="${i % 3 === 0 ? 5 : 2.5}" stroke-linecap="round"/>`;
  }
  s += `<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#1f1814" stroke-width="7" stroke-linecap="round"/>
    <line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#d93838" stroke-width="5" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="7" fill="#1f1814"/>
    <rect x="${cx - 72}" y="${cy + r + 14}" width="144" height="44" rx="12" fill="#141828" stroke="#ffd84a" stroke-width="3"/>
    <text x="${cx}" y="${cy + r + 45}" text-anchor="middle" font-family="${E12_FONT}" font-size="28" fill="#ffd84a">${timeText}</text>
  </g>`;
  return s;
}

function e12Streamers(t) {
  let s = "";
  s += `<path d="M-40 160 Q220 270 540 175 Q860 270 1120 155" fill="none" stroke="#ff4e6a" stroke-width="14" stroke-linecap="round"/>`;
  s += `<path d="M-40 205 Q260 130 540 225 Q820 130 1120 200" fill="none" stroke="#ffd84a" stroke-width="12" stroke-linecap="round"/>`;
  s += `<path d="M-40 240 Q300 310 540 245 Q780 310 1120 235" fill="none" stroke="#4fd1ff" stroke-width="10" stroke-linecap="round" opacity="0.85"/>`;
  // Small festive pennant flags
  const cols = ["#ffd84a", "#ff4e6a", "#4fd1ff", "#9b7bff"];
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 110;
    const y = 175 + Math.sin(i * 0.9 + t * 1.4) * 14;
    s += `<polygon points="${x - 24},${y} ${x + 24},${y} ${x},${y + 44}" fill="${cols[i % cols.length]}" stroke="#1a1826" stroke-width="2.5"/>`;
  }
  return s;
}

function e12CollapsedParents() {
  // Marco (green flannel) and Jada (yellow sweater) face-down on the living-room rug under streamers!
  let s = "";
  // Marco on left rug
  s += `<g transform="translate(275 1375)">
    <ellipse cx="0" cy="36" rx="165" ry="26" fill="#120c14" opacity="0.45"/>
    <!-- Legs in jeans -->
    <rect x="-150" y="6" width="115" height="34" rx="16" fill="#33415c" stroke="#1b2230" stroke-width="4"/>
    <rect x="-140" y="24" width="105" height="28" rx="14" fill="#2a364d" stroke="#1b2230" stroke-width="4"/>
    <!-- Green flannel torso flat -->
    <rect x="-48" y="-16" width="142" height="58" rx="24" fill="#2e6b47" stroke="#173824" stroke-width="4.5"/>
    <line x1="-10" y1="-14" x2="-10" y2="40" stroke="#1d4a30" stroke-width="4"/>
    <line x1="32" y1="-14" x2="32" y2="40" stroke="#1d4a30" stroke-width="4"/>
    <!-- Outstretched tired arm -->
    <rect x="70" y="18" width="95" height="22" rx="11" fill="#2e6b47" stroke="#173824" stroke-width="3.5"/>
    <circle cx="168" cy="29" r="13" fill="#e6b38c" stroke="#7d5336" stroke-width="3"/>
    <!-- Head face-down into rug -->
    <circle cx="105" cy="-6" r="38" fill="#422c1f" stroke="#21140d" stroke-width="4"/>
    <path d="M122 -14 Q142 0 132 20 Q114 26 98 18 Z" fill="#e6b38c" stroke="#7d5336" stroke-width="3"/>
    <!-- Coffee mug tipped beside hand -->
    <rect x="182" y="16" width="32" height="26" rx="5" fill="#f5efe6" stroke="#52463c" stroke-width="3" transform="rotate(75 198 29)"/>
    <!-- Streamer draped over Marco's back -->
    <path d="M-30 -20 Q15 10 65 -16 Q105 8 135 -10" fill="none" stroke="#ff4e6a" stroke-width="9" stroke-linecap="round"/>
  </g>`;
  // Jada on right rug
  s += `<g transform="translate(805 1385) scale(-1 1)">
    <ellipse cx="0" cy="36" rx="158" ry="26" fill="#120c14" opacity="0.45"/>
    <rect x="-145" y="8" width="110" height="32" rx="15" fill="#2f3952" stroke="#181e2c" stroke-width="4"/>
    <rect x="-135" y="24" width="100" height="26" rx="13" fill="#252d42" stroke="#181e2c" stroke-width="4"/>
    <!-- Yellow sweater torso flat -->
    <rect x="-46" y="-16" width="136" height="56" rx="24" fill="#e8b838" stroke="#7d5f12" stroke-width="4.5"/>
    <rect x="66" y="16" width="88" height="20" rx="10" fill="#e8b838" stroke="#7d5f12" stroke-width="3.5"/>
    <circle cx="156" cy="26" r="12" fill="#c88a62" stroke="#6b432a" stroke-width="3"/>
    <!-- Head face-down + messy bun -->
    <circle cx="102" cy="-6" r="36" fill="#231916" stroke="#0f0a08" stroke-width="4"/>
    <circle cx="88" cy="-38" r="18" fill="#231916" stroke="#0f0a08" stroke-width="3.5"/>
    <!-- Streamer draped over Jada -->
    <path d="M-25 -18 Q25 14 78 -12 Q115 6 140 -8" fill="none" stroke="#4fd1ff" stroke-width="9" stroke-linecap="round"/>
  </g>`;
  return s;
}

function buildNyeLivingRoom(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const midnight = sc.midnight || tm === "night" || tm === "midnight";
  const wallTop = midnight ? "#1c2547" : "#4a332a";
  const wallBot = midnight ? "#283563" : "#6c4b39";
  const floorCol = midnight ? "#231f2e" : "#4d3528";
  let far = `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="${wallTop}"/>`;
  far += `<rect x="-150" y="680" width="${W + 300}" height="680" fill="${wallBot}" opacity="0.55"/>`;
  // Wainscoting & baseboard
  far += `<rect x="-150" y="1060" width="${W + 300}" height="280" fill="${midnight ? '#18203c' : '#3a271f'}" stroke="#120d16" stroke-width="4"/>`;
  far += `<rect x="-150" y="1330" width="${W + 300}" height="690" fill="${floorCol}"/>`;
  // Cozy patterned rug
  far += `<ellipse cx="540" cy="1445" rx="455" ry="118" fill="${midnight ? '#2e385c' : '#7a3b3b'}" stroke="${midnight ? '#465482' : '#a85a4c'}" stroke-width="8"/>`;
  far += `<ellipse cx="540" cy="1445" rx="395" ry="92" fill="none" stroke="#f0d399" stroke-width="4" stroke-dasharray="16 12" opacity="0.55"/>`;

  let mid = "";
  // Night window on left with starry sky
  mid += `<g transform="translate(88 430)">
    <rect x="0" y="0" width="230" height="310" rx="14" fill="#101833" stroke="#f0e4d0" stroke-width="10"/>
    <circle cx="52" cy="58" r="3" fill="#fff7cc"/><circle cx="168" cy="42" r="2.5" fill="#fff7cc"/><circle cx="122" cy="112" r="3" fill="#fff7cc"/>
    <circle cx="176" cy="138" r="2.5" fill="#fff7cc"/><circle cx="66" cy="176" r="2.5" fill="#fff7cc"/>
    <circle cx="165" cy="78" r="26" fill="#fff0b3" opacity="0.9"/>
    <line x1="115" y1="0" x2="115" y2="310" stroke="#f0e4d0" stroke-width="8"/>
    <line x1="0" y1="155" x2="230" y2="155" stroke="#f0e4d0" stroke-width="8"/>
  </g>`;

  // Wall clock (always legible!)
  mid += e12WallClock(540, 355, 76, sc.clockText || "12:00");

  // TV on right wall / console
  const tvState = sc.tvState || "idle";
  mid += `<g transform="translate(715 470)">
    <rect x="0" y="0" width="305" height="198" rx="16" fill="#161a24" stroke="#0c0f16" stroke-width="8"/>
    <rect x="14" y="14" width="277" height="170" rx="8" fill="${tvState === 'real_ball_drop' ? '#172859' : '#1b2b4a'}"/>`;
  if (tvState === "countdown") {
    mid += `<text x="152" y="114" text-anchor="middle" font-family="${E12_FONT}" font-size="52" fill="#ffd84a">10..9..8</text>
      <rect x="192" y="22" width="90" height="28" rx="6" fill="#e63946"/>
      <text x="237" y="42" text-anchor="middle" font-family="${E12_FONT}" font-size="18" fill="#ffffff">REPLAY</text>`;
  } else if (tvState === "happy_ny") {
    mid += `<text x="152" y="96" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#ffd84a">HAPPY</text>
      <text x="152" y="136" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#ff6b81">NEW YEAR!</text>
      <rect x="192" y="22" width="90" height="28" rx="6" fill="#e63946"/>
      <text x="237" y="42" text-anchor="middle" font-family="${E12_FONT}" font-size="18" fill="#ffffff">REPLAY</text>`;
  } else if (tvState === "real_ball_drop") {
    const glow = 0.8 + 0.2 * Math.sin(t * 8);
    mid += `<line x1="152" y1="20" x2="152" y2="120" stroke="#9db2d9" stroke-width="6"/>
      <circle cx="152" cy="96" r="32" fill="#ffd84a" opacity="${glow.toFixed(2)}" stroke="#fff8d6" stroke-width="5"/>
      <text x="152" y="164" text-anchor="middle" font-family="${E12_FONT}" font-size="26" fill="#ffffff">2027 LIVE!</text>
      <rect x="204" y="22" width="76" height="26" rx="6" fill="#2ecc71"/>
      <text x="242" y="41" text-anchor="middle" font-family="${E12_FONT}" font-size="17" fill="#0d1b12">LIVE</text>`;
  } else {
    mid += `<text x="152" y="110" text-anchor="middle" font-family="${E12_FONT}" font-size="26" fill="#7ea6e0">NYE SPECIAL</text>`;
  }
  mid += `</g>`;

  // Warm standing floor lamp on left
  mid += `<g transform="translate(115 860)">
    <rect x="-6" y="0" width="12" height="470" fill="#5c4230"/>
    <ellipse cx="0" cy="470" rx="46" ry="12" fill="#3d2b1e"/>
    <polygon points="-58,36 -38,-48 38,-48 58,36" fill="#ffdf8a" stroke="#a87c2d" stroke-width="5"/>
  </g>`;
  if (v26) {
    mid += renderBloomLight(40, 790, 150, 150, "#ffcf6e", midnight ? 0.42 : 0.55);
  }

  // Big plush living-room couch (center)
  mid += `<g transform="translate(215 1015)">
    <!-- Backrest -->
    <rect x="0" y="0" width="650" height="210" rx="44" fill="#3d5a80" stroke="#1f3047" stroke-width="8"/>
    <line x1="216" y1="18" x2="216" y2="195" stroke="#2a405c" stroke-width="5"/>
    <line x1="434" y1="18" x2="434" y2="195" stroke="#2a405c" stroke-width="5"/>
    <!-- Seat cushions -->
    <rect x="-12" y="160" width="674" height="92" rx="28" fill="#4f729e" stroke="#1f3047" stroke-width="8"/>
    <!-- Armrests -->
    <rect x="-34" y="102" width="76" height="168" rx="28" fill="#324a6b" stroke="#1f3047" stroke-width="8"/>
    <rect x="608" y="102" width="76" height="168" rx="28" fill="#324a6b" stroke="#1f3047" stroke-width="8"/>
    <!-- Wooden legs -->
    <rect x="12" y="252" width="26" height="58" rx="6" fill="#4a3121"/>
    <rect x="612" y="252" width="26" height="58" rx="6" fill="#4a3121"/>
  </g>`;

  if (sc.snacks) {
    // Popcorn bowl on small coffee table
    mid += `<g transform="translate(540 1338)">
      <rect x="-130" y="18" width="260" height="22" rx="8" fill="#6b442a" stroke="#3b2314" stroke-width="5"/>
      <rect x="-105" y="40" width="18" height="44" fill="#4a2e1b"/>
      <rect x="87" y="40" width="18" height="44" fill="#4a2e1b"/>
      <path d="M-46 -26 L46 -26 L34 18 L-34 18 Z" fill="#e63946" stroke="#7d1922" stroke-width="4"/>
      <circle cx="-22" cy="-30" r="14" fill="#fff3b0"/><circle cx="0" cy="-36" r="16" fill="#fff8d6"/><circle cx="22" cy="-29" r="14" fill="#fff3b0"/>
    </g>`;
  }

  let fore = "";
  if (sc.streamers) fore += e12Streamers(t);
  if (sc.collapsedParents) fore += e12CollapsedParents();

  if (sc.countdownOverlay) {
    const bounce = 1 + 0.08 * Math.abs(Math.sin(t * 5.5));
    fore += `<g transform="translate(540 610) scale(${bounce.toFixed(3)})">
      <rect x="-320" y="-76" width="640" height="152" rx="34" fill="#121629" opacity="0.88" stroke="#ffd84a" stroke-width="6"/>
      <text x="0" y="28" text-anchor="middle" font-family="${E12_FONT}" font-size="86" fill="#ffd84a" stroke="#0d101f" stroke-width="6" style="paint-order:stroke">${sc.countdownOverlay}</text>
    </g>`;
  }

  if (sc.timeBadge) {
    fore += `<g transform="translate(88 180)">
      <rect x="0" y="0" width="230" height="58" rx="16" fill="#121629" opacity="0.9" stroke="#ffd84a" stroke-width="3.5"/>
      <text x="115" y="39" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#ffd84a">${sc.timeBadge}</text>
    </g>`;
  }

  const particles = sc.confetti ? e12Confetti(t, 44) : "";
  return { far, mid, fore, particles };
}

function buildNyeKitchenDoor(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#593c2e"/>`;
  far += `<rect x="-150" y="1330" width="${W + 300}" height="690" fill="#422d22"/>`;
  // Kitchen tile backsplash behind
  let mid = `<rect x="60" y="420" width="960" height="420" rx="12" fill="#f2e6d5" stroke="#c7b299" stroke-width="6"/>`;
  for (let x = 140; x < 1020; x += 80) mid += `<line x1="${x}" y1="420" x2="${x}" y2="840" stroke="#e0d1bc" stroke-width="3"/>`;
  for (let y = 500; y < 840; y += 80) mid += `<line x1="60" y1="${y}" x2="1020" y2="${y}" stroke="#e0d1bc" stroke-width="3"/>`;
  // Kitchen counter & coffee pot
  mid += `<rect x="60" y="840" width="520" height="490" fill="#3a4c5e" stroke="#1e2936" stroke-width="6"/>`;
  mid += `<rect x="44" y="820" width="552" height="36" rx="8" fill="#d9c6ad" stroke="#857056" stroke-width="5"/>`;
  // Kitchen doorway frame on right
  mid += `<rect x="690" y="520" width="320" height="810" rx="8" fill="#232c47" stroke="#f0e4d0" stroke-width="14"/>`;
  mid += e12WallClock(260, 290, 70, sc.clockText || "8:57");
  if (v26) mid += renderBloomLight(360, 120, 360, 160, "#ffd27a", 0.35);
  let fore = "";
  if (sc.timeBadge) {
    fore += `<g transform="translate(760 180)">
      <rect x="0" y="0" width="230" height="58" rx="16" fill="#121629" opacity="0.9" stroke="#ffd84a" stroke-width="3.5"/>
      <text x="115" y="39" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#ffd84a">${sc.timeBadge}</text>
    </g>`;
  }
  return { far, mid, fore, particles: "" };
}

function buildNyeBedroom(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  let far = `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#162040"/>`;
  far += `<rect x="-150" y="1330" width="${W + 300}" height="690" fill="#10172e"/>`;
  // Glow-in-the-dark ceiling stars
  let mid = "";
  for (const [sx, sy] of [[180,290],[320,240],[490,310],[680,250],[860,300],[240,420],[760,390]]) {
    mid += `<circle cx="${sx}" cy="${sy}" r="6" fill="#ffe885" opacity="${(0.65 + 0.35 * Math.sin(t * 2.5 + sx)).toFixed(2)}"/>`;
  }
  // Star night-light plugged into wall
  mid += `<g transform="translate(185 1180)">
    <circle cx="0" cy="0" r="34" fill="#7ec8ff" opacity="0.95" stroke="#d4f0ff" stroke-width="5"/>
    <text x="0" y="12" text-anchor="middle" font-family="${E12_FONT}" font-size="34" fill="#fff9d6">★</text>
  </g>`;
  if (v26) mid += renderBloomLight(65, 1060, 240, 240, "#66b8ff", 0.65);

  // Cozy toddler bed with Pip tucked under starry blanket!
  mid += `<g transform="translate(260 1130)">
    <!-- Headboard & frame -->
    <rect x="-18" y="-90" width="46" height="295" rx="14" fill="#6b4a33" stroke="#362216" stroke-width="6"/>
    <rect x="460" y="30" width="38" height="175" rx="12" fill="#6b4a33" stroke="#362216" stroke-width="6"/>
    <rect x="0" y="120" width="485" height="65" rx="14" fill="#7d583d" stroke="#362216" stroke-width="6"/>
    <!-- Pillow -->
    <ellipse cx="95" cy="24" rx="76" ry="34" fill="#eef4ff" stroke="#99b0d6" stroke-width="5"/>
    <!-- Pip's head tucked in bed (eyes closed or sly peek) -->
    <circle cx="105" cy="-4" r="46" fill="#f2c6a2" stroke="#855b3c" stroke-width="4.5"/>
    <!-- Single cute hair tuft -->
    <path d="M95 -48 Q108 -74 124 -58 Q112 -46 106 -44 Z" fill="#4a301e" stroke="#24160d" stroke-width="3"/>
    <!-- Peaceful closed eyes -->
    <path d="M84 -6 Q94 4 104 -6" fill="none" stroke="#3b2c22" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M114 -6 Q124 4 134 -6" fill="none" stroke="#3b2c22" stroke-width="4.5" stroke-linecap="round"/>
    <!-- Tiny sly smile -->
    <path d="M100 16 Q114 26 126 14" fill="none" stroke="#6e3d28" stroke-width="4" stroke-linecap="round"/>
    <!-- Starry blanket pulled up -->
    <path d="M115 26 Q290 -24 475 34 L475 135 L105 135 Z" fill="#2b4d8f" stroke="#16284d" stroke-width="6"/>
    <text x="230" y="92" font-size="34" fill="#ffd84a">★</text>
    <text x="340" y="72" font-size="28" fill="#ffd84a">★</text>
    <text x="395" y="114" font-size="24" fill="#ffd84a">★</text>
  </g>`;

  // Bedroom door on right slowly closing!
  const closeAmt = Math.min(1, p * 1.15);
  const gapW = Math.max(0, (1 - closeAmt) * 145);
  mid += `<g transform="translate(835 550)">
    <rect x="0" y="0" width="215" height="780" fill="#ffcf78" opacity="0.55" stroke="#2c3a63" stroke-width="10"/>
    <rect x="${gapW.toFixed(1)}" y="0" width="${(215 - gapW).toFixed(1)}" height="780" fill="#3a4c78" stroke="#1c2640" stroke-width="6"/>
    <circle cx="${(gapW + 26).toFixed(1)}" cy="420" r="11" fill="#ffd84a"/>
  </g>`;

  let fore = "";
  if (sc.timeBadge) {
    fore += `<g transform="translate(88 180)">
      <rect x="0" y="0" width="230" height="58" rx="16" fill="#121629" opacity="0.9" stroke="#7ec8ff" stroke-width="3.5"/>
      <text x="115" y="39" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#7ec8ff">${sc.timeBadge}</text>
    </g>`;
  }
  return { far, mid, fore, particles: "" };
}

function buildNyeHallway(tm, t, p, sc) {
  const v26 = v26Enabled(sc);
  const dark = sc.doorCracked || tm === "midnight";
  let far = `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="${dark ? '#171f3b' : '#3d2c30'}"/>`;
  far += `<rect x="-150" y="1330" width="${W + 300}" height="690" fill="${dark ? '#111629' : '#302220'}"/>`;
  // Runner rug
  far += `<polygon points="340,1330 740,1330 890,1920 190,1920" fill="${dark ? '#283354' : '#6e3438'}" opacity="0.8"/>`;

  let mid = "";
  // Framed family photo on wall
  mid += `<rect x="115" y="540" width="160" height="190" rx="10" fill="#fff5e4" stroke="#5c4028" stroke-width="8"/>
    <rect x="133" y="558" width="124" height="154" fill="#6b8eb8"/>
    <circle cx="172" cy="620" r="18" fill="#e6b38c"/><circle cx="218" cy="624" r="17" fill="#c88a62"/><circle cx="195" cy="662" r="14" fill="#f2c6a2"/>`;

  // Pip's bedroom door in center-right (closed for high-five, or cracked with ONE WIDE EYE peeking out for 11:59!)
  const dx = sc.doorCracked ? 360 : 660;
  const dw = sc.doorCracked ? 360 : 280;
  const crack = sc.doorCracked ? (14 + Math.min(1, p * 1.3) * 68) : 0;
  mid += `<g transform="translate(${dx} 510)">
    <!-- Door frame -->
    <rect x="-14" y="-14" width="${dw + 28}" height="834" rx="10" fill="#e6dac8" stroke="#241c1a" stroke-width="8"/>
    <!-- Interior behind door (blue night-light glow when cracked!) -->
    <rect x="0" y="0" width="${dw}" height="820" fill="#182a59"/>`;
  if (sc.doorCracked) {
    // Glowing blue sliver + ONE WIDE TODDLER EYE peeking right through the crack!
    mid += `<rect x="0" y="0" width="${crack.toFixed(1)}" height="820" fill="#5da8ff" opacity="0.55"/>`;
    const eyeOp = Math.min(1, Math.max(0, (p - 0.15) * 2.5));
    const ex = Math.min(crack * 0.55, 42);
    mid += `<g opacity="${eyeOp.toFixed(2)}" transform="translate(${ex.toFixed(1)} 560)">
      <ellipse cx="0" cy="0" rx="26" ry="20" fill="#ffffff" stroke="#18223d" stroke-width="4"/>
      <circle cx="5" cy="0" r="11" fill="#2b1e16"/>
      <circle cx="9" cy="-4" r="4" fill="#ffffff"/>
    </g>`;
  }
  // Door panel itself
  mid += `<rect x="${crack.toFixed(1)}" y="0" width="${(dw - crack).toFixed(1)}" height="820" fill="#596d94" stroke="#1f283d" stroke-width="7"/>
    <rect x="${(crack + 34).toFixed(1)}" y="70" width="${Math.max(20, dw - crack - 68).toFixed(1)}" height="290" rx="10" fill="#4c5f82" stroke="#2e3b57" stroke-width="4"/>
    <rect x="${(crack + 34).toFixed(1)}" y="430" width="${Math.max(20, dw - crack - 68).toFixed(1)}" height="290" rx="10" fill="#4c5f82" stroke="#2e3b57" stroke-width="4"/>
    <!-- "PIP" door nameplate -->
    <rect x="${(crack + 70).toFixed(1)}" y="200" width="120" height="48" rx="10" fill="#ffd84a" stroke="#6b4e10" stroke-width="4"/>
    <text x="${(crack + 130).toFixed(1)}" y="234" text-anchor="middle" font-family="${E12_FONT}" font-size="28" fill="#1e2438">PIP</text>
    <circle cx="${(crack + 26).toFixed(1)}" cy="430" r="13" fill="#ffd84a" stroke="#6b4e10" stroke-width="3"/>
  </g>`;

  if (v26 && sc.doorCracked) {
    mid += renderBloomLight(dx - 30, 880, 140, 260, "#66b8ff", 0.55);
  }

  let fore = "";
  if (sc.timeBadge) {
    fore += `<g transform="translate(88 180)">
      <rect x="0" y="0" width="230" height="58" rx="16" fill="#121629" opacity="0.9" stroke="#ffd84a" stroke-width="3.5"/>
      <text x="115" y="39" text-anchor="middle" font-family="${E12_FONT}" font-size="30" fill="#ffd84a">${sc.timeBadge}</text>
    </g>`;
  }
  return { far, mid, fore, particles: "" };
}

function buildEp12Prop(name, t, p, sc) {
  const v26 = v26Enabled(sc);
  let mid = "";
  if (name === "nye_clock_rewind") {
    // Rewind smear -> "3 HOURS EARLIER", clock spinning backwards 12:00 -> 8:57 PM!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#171f3a"/>`;
    // Horizontal VHS rewind smear streaks
    for (let i = 0; i < 14; i++) {
      const sy = 140 + i * 125;
      const sx = ((t * 950 + i * 170) % 1400) - 250;
      mid += `<rect x="${(W - sx).toFixed(1)}" y="${sy}" width="320" height="10" rx="5" fill="#7ec8ff" opacity="0.22"/>`;
    }
    const spin = -90 - p * 1080; // fast counter-clockwise rewind!
    const label = p < 0.72 ? "12:00" : "8:57 PM";
    mid += e12WallClock(540, 790, 215, label, p < 0.78 ? spin : null);
    mid += `<g transform="translate(540 370)">
      <rect x="-340" y="-56" width="680" height="112" rx="28" fill="#121629" stroke="#ffd84a" stroke-width="6"/>
      <text x="0" y="18" text-anchor="middle" font-family="${E12_FONT}" font-size="48" fill="#ffd84a">◀◀  3 HOURS EARLIER</text>
    </g>`;
    return { far: "", mid, fore: "", particles: "" };
  }
  if (name === "nye_remote_replay") {
    // Insert shot: TV remote pressing PLAY, TV showing COUNTDOWN + small red REPLAY label!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#1b2238"/>`;
    // TV screen in upper half
    mid += `<g transform="translate(115 260)">
      <rect x="0" y="0" width="850" height="510" rx="26" fill="#10141f" stroke="#080a10" stroke-width="12"/>
      <rect x="24" y="24" width="802" height="462" rx="14" fill="#1d2f59"/>
      <text x="425" y="245" text-anchor="middle" font-family="${E12_FONT}" font-size="56" fill="#ffd84a">NEW YEAR</text>
      <text x="425" y="325" text-anchor="middle" font-family="${E12_FONT}" font-size="64" fill="#ffffff">COUNTDOWN</text>
      <!-- Glowing red REPLAY pill in top-right (the plant!) -->
      <rect x="595" y="48" width="205" height="62" rx="14" fill="#e63946" stroke="#ffffff" stroke-width="4"/>
      <text x="697" y="92" text-anchor="middle" font-family="${E12_FONT}" font-size="34" fill="#ffffff">● REPLAY</text>
    </g>`;
    // Jada's hand holding TV remote in lower half, thumb pressing PLAY
    const press = Math.sin(Math.min(1, p * 2.2) * Math.PI) * 10;
    mid += `<g transform="translate(540 ${(1160 - press).toFixed(1)}) rotate(-12)">
      <!-- Yellow sweater sleeve -->
      <rect x="-70" y="180" width="150" height="320" rx="45" fill="#e8b838" stroke="#7d5f12" stroke-width="8"/>
      <!-- Remote body -->
      <rect x="-86" y="-215" width="172" height="410" rx="34" fill="#232836" stroke="#0c0f16" stroke-width="9"/>
      <circle cx="-38" cy="-148" r="20" fill="#ff4040" stroke="#7a1212" stroke-width="4"/>
      <circle cx="38" cy="-148" r="16" fill="#5ce1e6"/>
      <!-- Big green PLAY button -->
      <circle cx="0" cy="-55" r="42" fill="#2ecc71" stroke="#145c32" stroke-width="5"/>
      <polygon points="-14,-74 24,-55 -14,-36" fill="#ffffff"/>
      <!-- Thumb pressing PLAY -->
      <ellipse cx="48" cy="-20" rx="54" ry="34" fill="#c88a62" stroke="#6b432a" stroke-width="6" transform="rotate(-24 48 -20)"/>
    </g>`;
    if (v26) mid += renderBloomLight(690, 290, 250, 120, "#ff4e6a", 0.45);
    return { far: "", mid, fore: "", particles: "" };
  }
  if (name === "nye_replay_reveal") {
    // Payoff insert: Pip's tiny hand holds up the TV remote pointing straight at huge glowing REPLAY label!
    mid += `<rect x="-150" y="-100" width="${W + 300}" height="${H + 200}" fill="#131930"/>`;
    // Zoomed-in TV corner showing HUGE glowing REPLAY badge
    const pulse = 1 + 0.06 * Math.sin(t * 10);
    mid += `<g transform="translate(95 250)">
      <rect x="0" y="0" width="890" height="530" rx="28" fill="#10141f" stroke="#080a10" stroke-width="12"/>
      <rect x="24" y="24" width="842" height="482" rx="16" fill="#1c2c54"/>
      <text x="445" y="135" text-anchor="middle" font-family="${E12_FONT}" font-size="40" fill="#9fb5db">LAST YEAR'S VIDEO</text>
      <g transform="translate(445 300) scale(${pulse.toFixed(3)})">
        <rect x="-250" y="-82" width="500" height="164" rx="28" fill="#e63946" stroke="#ffffff" stroke-width="8"/>
        <text x="0" y="26" text-anchor="middle" font-family="${E12_FONT}" font-size="82" fill="#ffffff">● REPLAY</text>
      </g>
    </g>`;
    // Pip's small star-onesie sleeve holding up the TV remote pointing right at it!
    const lift = Math.min(1, p * 2.0) * 35;
    mid += `<g transform="translate(540 ${(1165 - lift).toFixed(1)}) rotate(-8)">
      <!-- Star onesie sleeve -->
      <rect x="-62" y="150" width="124" height="310" rx="40" fill="#2b4d8f" stroke="#16284d" stroke-width="8"/>
      <text x="-18" y="245" font-size="34" fill="#ffd84a">★</text>
      <text x="14" y="325" font-size="28" fill="#ffd84a">★</text>
      <!-- TV remote held proudly -->
      <rect x="-74" y="-195" width="148" height="350" rx="30" fill="#232836" stroke="#0c0f16" stroke-width="8"/>
      <circle cx="-32" cy="-136" r="18" fill="#ff4040"/>
      <circle cx="32" cy="-136" r="15" fill="#5ce1e6"/>
      <rect x="-48" y="-84" width="96" height="36" rx="10" fill="#465066"/>
      <!-- Little toddler hand gripping remote -->
      <ellipse cx="52" cy="40" rx="46" ry="38" fill="#f2c6a2" stroke="#855b3c" stroke-width="6"/>
      <ellipse cx="-54" cy="24" rx="36" ry="30" fill="#f2c6a2" stroke="#855b3c" stroke-width="6"/>
    </g>`;
    if (v26) mid += renderBloomLight(290, 440, 500, 220, "#ff4e6a", 0.55);
    return { far: "", mid, fore: "", particles: e12Confetti(t, 24) };
  }
  return buildPropInsert(name, t, p);
}

export function drawSetLayers(sc, t, p, gt) {
  const tm = sc.time || "dawn";
  const light = sceneLight(tm);
  let res;
  if (sc.bg === "prop_insert" || sc.shot === "prop_insert") {
    res = (sc.propInsert && ["map_pin", "gps_reroute", "key_date", "counter_key", "phone_alert"].includes(sc.propInsert)) ? buildEp4Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["clock_jump", "freezer_sock", "glitter_glue"].includes(sc.propInsert)) ? buildEp5Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["parcel_wrong_porch", "doorbell_compare", "camera_blink_night", "doorbell_green_payoff"].includes(sc.propInsert)) ? buildEp6Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["kiosk_attitude", "kiosk_override", "giant_receipt", "kiosk_smiley"].includes(sc.propInsert)) ? buildEp7Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["terminal_popup", "badge_denied", "consulting_contract", "invoice_phone"].includes(sc.propInsert)) ? buildEp8Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["elevator_panel_L", "elevator_panel_zero", "frozen_watch", "tally_board"].includes(sc.propInsert)) ? buildEp9Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["remy_notebook"].includes(sc.propInsert)) ? buildEp10Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["cab_cash_hook", "cab_phone_rating", "cab_safety_badge"].includes(sc.propInsert)) ? buildEp11Prop(sc.propInsert, t, p, sc) : (sc.propInsert && ["nye_clock_rewind", "nye_remote_replay", "nye_replay_reveal"].includes(sc.propInsert)) ? buildEp12Prop(sc.propInsert, t, p, sc) : buildPropInsert(sc.propInsert || "sandwich_floor", t, p);
  } else if (sc.bg === "bus_stop") {
    res = buildBusStop(tm, t, sc);
  } else if (sc.bg === "bus_int") {
    res = buildBusInterior(tm, t, sc);
  } else if (sc.bg === "street_sweep") {
    res = buildStreetSweep(tm, t, sc);
  } else if (sc.bg === "school_hall") {
    res = buildSchoolHall(t, sc);
  } else if (sc.bg === "gym") {
    res = buildGym(t, sc);
  } else if (sc.bg === "bakery_ext") {
    res = buildBakeryExt(tm, t, sc);
  } else if (sc.bg === "bakery_int") {
    res = buildBakeryInt(tm, t, sc);
  } else if (sc.bg === "flashback_oven") {
    res = buildFlashbackOven(t, sc);
  } else if (sc.bg === "paper") {
    res = buildPaper(t, p, sc);
  } else if (sc.bg === "gus_home") {
    res = buildGusHome(tm, t, sc);
  } else if (sc.bg === "neighbors") {
    res = buildNeighbors(tm, t, sc);
  } else if (sc.bg === "living_room") {
    res = buildLivingRoom(tm, t, sc);
  } else if (sc.bg === "door_step") {
    res = buildDoorStep(tm, t, sc);
  } else if (sc.bg === "town_storm") {
    res = buildTownStorm(tm, t, sc);
  } else if (sc.bg === "road_night") {
    res = buildRoadNight(tm, t, sc);
  } else if (sc.bg === "car_night") {
    res = buildCarNight(tm, t, sc);
  } else if (sc.bg === "highway_night") {
    res = buildHighwayNight(tm, t, sc);
  } else if (sc.bg === "apt_hall") {
    res = buildAptHall(tm, t, sc);
  } else if (sc.bg === "kitchen") {
    res = buildKitchen(tm, t, sc);
  } else if (sc.bg === "morning_hall") {
    res = buildMorningHall(tm, t, sc);
  } else if (sc.bg === "morning_bath") {
    res = buildMorningBath(tm, t, sc);
  } else if (sc.bg === "morning_kitchen") {
    res = buildMorningKitchen(tm, t, sc);
  } else if (sc.bg === "morning_living") {
    res = buildMorningLiving(tm, t, sc);
  } else if (sc.bg === "morning_drive") {
    res = buildMorningDrive(tm, t, sc);
  } else if (sc.bg === "alder_street") {
    res = buildAlderStreet(tm, t, sc);
  } else if (sc.bg === "alder_porch_inez") {
    res = buildAlderPorch(tm, t, sc, true);
  } else if (sc.bg === "alder_porch_cole") {
    res = buildAlderPorch(tm, t, sc, false);
  } else if (sc.bg === "self_checkout") {
    res = buildSelfCheckout(tm, t, sc);
  } else if (sc.bg === "service_booth") {
    res = buildServiceBooth(tm, t, sc);
  } else if (sc.bg === "grocery_exit") {
    res = buildGroceryExit(tm, t, sc);
  } else if (sc.bg === "corporate_office") {
    res = buildCorporateOffice(tm, t, sc);
  } else if (sc.bg === "sunny_patio") {
    res = buildSunnyPatio(tm, t, sc);
  } else if (sc.bg === "split_office_patio") {
    res = buildSplitOfficePatio(tm, t, sc);
  } else if (sc.bg === "elevator_cab") {
    res = buildElevatorCab(tm, t, p, sc);
  } else if (sc.bg === "floor_zero") {
    res = buildFloorZero(tm, t, p, sc);
  } else if (sc.bg === "elevator_lobby") {
    res = buildElevatorLobby(tm, t, p, sc);
  } else if (sc.bg === "peephole_hall") {
    res = buildPeepholeHall(tm, t, p, sc);
  } else if (sc.bg === "remy_living") {
    res = buildRemyLiving(tm, t, p, sc);
  } else if (sc.bg === "remy_doorway") {
    res = buildRemyDoorway(tm, t, p, sc);
  } else if (sc.bg === "remy_hall_line") {
    res = buildRemyHallLine(tm, t, p, sc);
  } else if (sc.bg === "remy_window_2027") {
    res = buildRemyWindow2027(tm, t, p, sc);
  } else if (sc.bg === "cab_interior_night") {
    res = buildCabInteriorNight(tm, t, p, sc);
  } else if (sc.bg === "cab_intersection_night") {
    res = buildCabIntersectionNight(tm, t, p, sc);
  } else if (sc.bg === "cab_montage_stop") {
    res = buildCabMontageStop(tm, t, p, sc);
  } else if (sc.bg === "airport_curb_night") {
    res = buildAirportCurbNight(tm, t, p, sc);
  } else if (sc.bg === "cab_depot_dawn") {
    res = buildCabDepotDawn(tm, t, p, sc);
  } else if (sc.bg === "owner_office") {
    res = buildOwnerOffice(tm, t, p, sc);
  } else if (sc.bg === "flashback_strip") {
    res = buildFlashbackStrip(tm, t, p, sc);
  } else if (sc.bg === "nye_living_room") {
    res = buildNyeLivingRoom(tm, t, p, sc);
  } else if (sc.bg === "nye_kitchen_door") {
    res = buildNyeKitchenDoor(tm, t, p, sc);
  } else if (sc.bg === "nye_bedroom") {
    res = buildNyeBedroom(tm, t, p, sc);
  } else if (sc.bg === "nye_hallway") {
    res = buildNyeHallway(tm, t, p, sc);
  } else {
    // Fallback illustrated exterior
    res = buildBusStop(tm, t, sc);
  }
  if (v26Enabled(sc)) res = applyV26(res, sc, t, p);
  return { ...res, light };
}

export function drawSet(sc, t, p, gt) {
  const L = drawSetLayers(sc, t, p, gt);
  return { back: L.far + L.mid, front: L.fore + L.particles };
}
