// backgrounds.js — layered parallax backgrounds for a small winter town, all vector code.
// Each background returns { back, mid, front } SVG strings so characters can be
// placed between mid and front layers. Lighting is driven by `time` presets.
const OUT = "#1d1a22";

export const LIGHT = {
  night:            { sky: ["#0b1533", "#1d2c5a", "#33436f"], hill: "#1a2748", hill2: "#22315a", ground: "#c9d6ea", ground2: "#aebfda", bld: "#2d3654", bld2: "#3a4468", roof: "#e6eefb", win: "#ffc861", ambient: 0.0 },
  dusk:             { sky: ["#3b3a6b", "#b5657a", "#f2a56b"], hill: "#4a3d66", hill2: "#5b4a78", ground: "#d9d3e0", ground2: "#c2bacf", bld: "#5a4a62", bld2: "#6d5a72", roof: "#f1e6ee", win: "#ffd27a", ambient: 0.0 },
  evening:          { sky: ["#1f2a52", "#46527f", "#8a7a9a"], hill: "#2c3760", hill2: "#384472", ground: "#d3dced", ground2: "#bac6de", bld: "#3b4468", bld2: "#4a5378", roof: "#e9eef8", win: "#ffcb6e", ambient: 0.0 },
  blizzard:         { sky: ["#0a1228", "#16213f", "#263356"], hill: "#141d3a", hill2: "#1b2647", ground: "#b9c7e0", ground2: "#9fb0d0", bld: "#232c4a", bld2: "#2e3858", roof: "#dbe5f5", win: "#ffc35a", ambient: 0.0 },
  dawn:             { sky: ["#6f86b8", "#e8b7a6", "#f8dcb4"], hill: "#7d7ea6", hill2: "#9493b6", ground: "#eef1f8", ground2: "#d9deec", bld: "#6a6480", bld2: "#7c7590", roof: "#ffffff", win: "#ffe2a0", ambient: 0.0 },
  sunrise:          { sky: ["#5f8fc9", "#f3b98a", "#ffe0a3"], hill: "#7f86ad", hill2: "#9a9cbe", ground: "#f3f4fa", ground2: "#e0e2ef", bld: "#7a6e86", bld2: "#8c8096", roof: "#ffffff", win: "#ffe7ad", ambient: 0.0 },
};

function grad(id, cols, vertical = true) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${cols.map((c, i) => `<stop offset="${(i / (cols.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
}

export function defs() {
  let d = "<defs>";
  for (const [k, v] of Object.entries(LIGHT)) d += grad("sky_" + k, v.sky);
  d += `<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.85"/><stop offset="0.5" stop-color="#ffb84d" stop-opacity="0.28"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>`;
  d += `<radialGradient id="glowWarm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff1c2" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ffc861" stop-opacity="0.45"/><stop offset="1" stop-color="#ffc861" stop-opacity="0"/></radialGradient>`;
  d += `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.38"/></radialGradient>`;
  d += grad("wallDay", ["#f3dcc0", "#e8c9a6"]);
  d += grad("wallNight", ["#6e4f45", "#5a3f38"]);
  d += grad("wallMorning", ["#fbe6c8", "#f3d3ac"]);
  d += grad("floor", ["#8a5a3c", "#6e452c"]);
  d += grad("paper", ["#fbf3df", "#f1e4c6"]);
  d += grad("wood", ["#a0663f", "#7d4c2c"]);
  // v2.6 atmospheric defs (mirrored for the legacy renderer path; unused unless referenced)
  d += `<filter id="v26bg-bloom-warm" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="c"/><feGaussianBlur in="SourceGraphic" stdDeviation="18" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="46" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="m"/><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  d += `<filter id="v26bg-bloom-soft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>`;
  d += `<filter id="v26bg-tex-stone" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.055 0.09" numOctaves="4" seed="11"/><feDiffuseLighting surfaceScale="2.2" diffuseConstant="1.05" lighting-color="#fff"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting></filter>`;
  d += `<filter id="v26bg-tex-wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.22" numOctaves="3" seed="5"/><feColorMatrix type="saturate" values="0"/></filter>`;
  d += `<filter id="v26bg-tex-snow" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.018 0.03" numOctaves="3" seed="23"/><feDiffuseLighting surfaceScale="3.4" diffuseConstant="1.0" lighting-color="#fff"><feDistantLight azimuth="200" elevation="38"/></feDiffuseLighting></filter>`;
  d += `<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`;
  d += "</defs>";
  return d;
}

// deterministic pseudo random
function rnd(i, s = 1) { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }

export function snow(t, density, wind = 1, night = true) {
  if (!density) return "";
  const n = Math.round(150 * density);
  let s = "";
  for (let i = 0; i < n; i++) {
    const layer = i % 3; // 0 far, 2 near
    const speed = (60 + layer * 70) * (density > 0.9 ? 1.6 : 1);
    const size = 3 + layer * 3.2;
    const x0 = rnd(i, 1) * 1300 - 100;
    const y = (rnd(i, 2) * 2100 + t * speed) % 2100 - 90;
    const x = x0 + Math.sin(t * 1.3 + i) * (12 + layer * 10) + t * wind * (density > 0.9 ? 160 : 30) * (1 + layer * 0.3);
    const xx = ((x % 1300) + 1300) % 1300 - 100;
    s += `<circle cx="${xx.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}" fill="#ffffff" opacity="${(0.55 + layer * 0.18).toFixed(2)}"/>`;
  }
  return s;
}

function stars(seed = 1) {
  let s = "";
  for (let i = 0; i < 60; i++) s += `<circle cx="${(rnd(i, seed) * 1080).toFixed(1)}" cy="${(rnd(i, seed + 5) * 700).toFixed(1)}" r="${(1.5 + rnd(i, 3) * 2.2).toFixed(1)}" fill="#fff" opacity="${(0.4 + rnd(i, 7) * 0.5).toFixed(2)}"/>`;
  return s;
}

function pine(x, y, h, col, snowCol) {
  const w = h * 0.55;
  let s = `<rect x="${x - h * 0.05}" y="${y - h * 0.12}" width="${h * 0.1}" height="${h * 0.14}" fill="#3b2a22"/>`;
  for (let k = 0; k < 3; k++) {
    const yy = y - h * 0.1 - k * h * 0.26;
    const ww = w * (1 - k * 0.22);
    s += `<path d="M${x - ww / 2} ${yy} L${x} ${yy - h * 0.42} L${x + ww / 2} ${yy} Z" fill="${col}"/>`;
    if (snowCol) s += `<path d="M${x - ww * 0.2} ${yy - h * 0.25} L${x} ${yy - h * 0.42} L${x + ww * 0.2} ${yy - h * 0.25} L${x + ww * 0.1} ${yy - h * 0.27} L${x} ${yy - h * 0.33} L${x - ww * 0.1} ${yy - h * 0.27} Z" fill="${snowCol}"/>`;
  }
  return s;
}

function hills(L, y, snowy = true) {
  return `<path d="M-100 ${y + 80} Q200 ${y - 220} 520 ${y - 40} T1200 ${y - 120} L1200 ${y + 400} L-100 ${y + 400} Z" fill="${L.hill}"/>
    <path d="M-100 ${y + 180} Q300 ${y - 60} 640 ${y + 80} T1200 ${y + 20} L1200 ${y + 400} L-100 ${y + 400} Z" fill="${L.hill2}"/>
    ${snowy ? `<path d="M120 ${y - 120} Q200 ${y - 220} 300 ${y - 150} L270 ${y - 140} L240 ${y - 160} L210 ${y - 135} Z" fill="#e9eef8" opacity="0.7"/>` : ""}`;
}

function house(x, y, w, h, L, opts = {}) {
  const roofH = h * 0.38;
  let s = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${opts.col || L.bld}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M${x - 22} ${y - h} L${x + w / 2} ${y - h - roofH} L${x + w + 22} ${y - h} Z" fill="${opts.roofCol || "#5a3340"}" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>`;
  s += `<path d="M${x - 22} ${y - h} L${x + w / 2} ${y - h - roofH} L${x + w + 22} ${y - h} L${x + w + 10} ${y - h + 4} L${x + w / 2} ${y - h - roofH + 22} L${x - 10} ${y - h + 4} Z" fill="${L.roof}" opacity="0.95"/>`;
  const cols = opts.winCols || 2, rows = opts.winRows || 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + (w / cols) * c + w / cols / 2 - 26;
    const wy = y - h + 40 + r * 100;
    const lit = rnd(c * 7 + r * 3 + x, 2) > 0.35;
    s += `<rect x="${wx}" y="${wy}" width="52" height="66" rx="4" fill="${lit ? L.win : "#1b2340"}" stroke="${OUT}" stroke-width="4"/>`;
    s += `<path d="M${wx + 26} ${wy} L${wx + 26} ${wy + 66} M${wx} ${wy + 33} L${wx + 52} ${wy + 33}" stroke="${OUT}" stroke-width="3"/>`;
    if (lit) s += `<circle cx="${wx + 26}" cy="${wy + 33}" r="70" fill="url(#glow)" opacity="0.35"/>`;
  }
  return s;
}

function lampPost(x, y, h, on = true, flick = 1) {
  let s = `<rect x="${x - 7}" y="${y - h}" width="14" height="${h}" fill="#1e2230"/><rect x="${x - 22}" y="${y - 12}" width="44" height="14" rx="4" fill="#1e2230"/>`;
  s += `<path d="M${x - 26} ${y - h - 50} L${x + 26} ${y - h - 50} L${x + 16} ${y - h} L${x - 16} ${y - h} Z" fill="${on ? "#ffe29a" : "#3a4055"}" stroke="#1e2230" stroke-width="5"/>`;
  s += `<path d="M${x - 32} ${y - h - 50} L${x} ${y - h - 76} L${x + 32} ${y - h - 50} Z" fill="#1e2230"/>`;
  if (on) s += `<circle cx="${x}" cy="${y - h - 25}" r="190" fill="url(#glow)" opacity="${0.8 * flick}"/>`;
  return s;
}

function moon(x, y) {
  return `<circle cx="${x}" cy="${y}" r="110" fill="url(#glow)" opacity="0.25"/><circle cx="${x}" cy="${y}" r="62" fill="#f3f0dc"/><circle cx="${x - 20}" cy="${y - 12}" r="12" fill="#dcd8c0"/><circle cx="${x + 18}" cy="${y + 20}" r="8" fill="#dcd8c0"/>`;
}

// ---------- DINER building exterior ----------
// Porch light state: 'off' | 'on' | flicker
function dinerBuilding(L, t, porch, night) {
  const x = 150, w = 780, base = 1230, top = 640;
  let s = "";
  // glow from windows on snow
  s += `<ellipse cx="540" cy="${base + 60}" rx="520" ry="90" fill="url(#glow)" opacity="0.35"/>`;
  // body
  s += `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" rx="10" fill="#c8503f" stroke="${OUT}" stroke-width="6"/>`;
  s += `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" rx="10" fill="#000" opacity="${night ? 0.35 : 0.12}"/>`;
  // chrome bands
  s += `<rect x="${x}" y="${top + 150}" width="${w}" height="16" fill="#e8e2d6" opacity="0.8"/><rect x="${x}" y="${base - 70}" width="${w}" height="18" fill="#e8e2d6" opacity="0.8"/>`;
  // roof
  s += `<path d="M${x - 40} ${top} L${x + 30} ${top - 90} L${x + w - 30} ${top - 90} L${x + w + 40} ${top} Z" fill="#7a8a99" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M${x - 40} ${top} L${x + 30} ${top - 90} L${x + w - 30} ${top - 90} L${x + w + 40} ${top} L${x + w + 20} ${top - 4} L${x + w - 40} ${top - 66} L${x + 40} ${top - 66} L${x - 20} ${top - 4} Z" fill="#f2f6fc"/>`;
  // sign
  const neon = 0.75 + 0.25 * Math.sin(t * 9) * (Math.sin(t * 2.3) > -0.8 ? 1 : 0);
  s += `<rect x="330" y="${top - 200}" width="420" height="120" rx="22" fill="#1d2438" stroke="#e8e2d6" stroke-width="8"/>`;
  s += `<text x="540" y="${top - 118}" text-anchor="middle" font-family="'Bungee', 'Arial Black', sans-serif" font-size="82" fill="#ff5a6e" opacity="${neon}" style="paint-order:stroke" stroke="#ff9aa8" stroke-width="2">DINER</text>`;
  s += `<rect x="330" y="${top - 200}" width="420" height="120" rx="22" fill="url(#glow)" opacity="${0.0}"/>`;
  // windows
  for (const wx of [200, 640]) {
    s += `<rect x="${wx}" y="${top + 200}" width="240" height="230" rx="12" fill="#ffc861" stroke="${OUT}" stroke-width="6"/>`;
    s += `<rect x="${wx + 10}" y="${top + 210}" width="220" height="210" rx="8" fill="#ffda8a"/>`;
    // curtains
    s += `<path d="M${wx + 10} ${top + 210} L${wx + 230} ${top + 210} L${wx + 230} ${top + 240} Q${wx + 170} ${top + 262} ${wx + 120} ${top + 238} Q${wx + 70} ${top + 262} ${wx + 10} ${top + 240} Z" fill="#d9534f"/>`;
    s += `<path d="M${wx + 120} ${top + 200} L${wx + 120} ${top + 430}" stroke="${OUT}" stroke-width="5"/>`;
    // warm glow
    s += `<circle cx="${wx + 120}" cy="${top + 320}" r="220" fill="url(#glow)" opacity="0.35"/>`;
  }
  // door
  s += `<rect x="480" y="${top + 250}" width="120" height="${base - top - 250}" rx="8" fill="#3d6b7a" stroke="${OUT}" stroke-width="6"/>`;
  s += `<rect x="496" y="${top + 270}" width="88" height="140" rx="6" fill="#ffe0a0" stroke="${OUT}" stroke-width="4"/>`;
  s += `<circle cx="584" cy="${top + 450}" r="7" fill="#f2d27a"/>`;
  // awning over door
  s += `<path d="M460 ${top + 226} L620 ${top + 226} L640 ${top + 262} L440 ${top + 262} Z" fill="#f1e6d0" stroke="${OUT}" stroke-width="5"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${452 + i * 48} ${top + 226} L${444 + i * 48} ${top + 262} L${468 + i * 48} ${top + 262} L${476 + i * 48} ${top + 226} Z" fill="#d9534f" opacity="0.9"/>`;
  // porch lamp beside the door
  const lx = 640, ly = top + 300;
  const on = porch === "on";
  const flick = porch === "flicker" ? 0.6 + 0.4 * Math.sin(t * 30) : 1;
  s += `<rect x="${lx - 6}" y="${ly - 40}" width="12" height="22" fill="#2a2a30"/>`;
  s += `<path d="M${lx - 30} ${ly + 30} L${lx + 30} ${ly + 30} L${lx + 18} ${ly - 18} L${lx - 18} ${ly - 18} Z" fill="${on ? "#fff1b8" : "#4a4f60"}" stroke="#2a2a30" stroke-width="5"/>`;
  if (on) {
    s += `<circle cx="${lx}" cy="${ly + 10}" r="260" fill="url(#glowWarm)" opacity="${flick}"/>`;
    s += `<path d="M${lx - 30} ${ly + 30} L${lx + 30} ${ly + 30} L${lx + 150} ${base + 120} L${lx - 150} ${base + 120} Z" fill="#ffe29a" opacity="${0.18 * flick}"/>`;
  }
  // steps
  s += `<rect x="450" y="${base}" width="180" height="26" fill="#9aa3b5" stroke="${OUT}" stroke-width="5"/><rect x="430" y="${base + 26}" width="220" height="26" fill="#8b95a8" stroke="${OUT}" stroke-width="5"/>`;
  s += `<rect x="450" y="${base - 6}" width="180" height="10" fill="#f2f6fc"/><rect x="430" y="${base + 20}" width="220" height="10" fill="#f2f6fc"/>`;
  return s;
}

function ground(L, y = 1230) {
  return `<rect x="-200" y="${y}" width="1500" height="${2000 - y}" fill="${L.ground}"/>
    <path d="M-200 ${y} Q300 ${y - 30} 700 ${y + 5} T1300 ${y - 10} L1300 ${y + 40} L-200 ${y + 40} Z" fill="${L.ground}" />
    <ellipse cx="200" cy="${y + 300}" rx="380" ry="70" fill="${L.ground2}" opacity="0.5"/>
    <ellipse cx="900" cy="${y + 520}" rx="420" ry="80" fill="${L.ground2}" opacity="0.45"/>`;
}

// ---------- INTERIOR ----------
function interior(kind, t, o = {}) {
  const night = kind === "interior_night", morning = kind === "interior_morning";
  const wall = morning ? "url(#wallMorning)" : night ? "url(#wallNight)" : "url(#wallDay)";
  let s = `<rect width="1080" height="1920" fill="${wall}"/>`;
  // checker tile upper wall band
  s += `<rect x="0" y="0" width="1080" height="300" fill="${night ? "#3b2a2a" : "#b5533c"}"/>`;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) s += `<rect x="${i * 80}" y="${140 + j * 80}" width="80" height="80" fill="#f3e6cf" opacity="${night ? 0.35 : 0.9}"/>`;
  // window to outside
  const wx = 640, wy = 360;
  s += `<rect x="${wx}" y="${wy}" width="380" height="420" rx="14" fill="${morning ? "#ffd9a0" : night ? "#14204a" : "#6d6a9a"}" stroke="#5a3a2a" stroke-width="14"/>`;
  if (night) {
    s += stars(3).replace(/cy="([\d.]+)"/g, (m, v) => `cy="${(+v % 380) + 370}"`);
    if (o.windowArthur) {
      s += `<g transform="translate(0 0)" opacity="0.9"></g>`;
    }
  } else if (morning) {
    s += `<circle cx="830" cy="560" r="70" fill="#fff3c4"/><circle cx="830" cy="560" r="140" fill="url(#glowWarm)"/>`;
  }
  s += `<path d="M${wx + 190} ${wy} L${wx + 190} ${wy + 420} M${wx} ${wy + 210} L${wx + 380} ${wy + 210}" stroke="#5a3a2a" stroke-width="10"/>`;
  // snow on window sill outside
  s += `<rect x="${wx - 16}" y="${wy + 410}" width="412" height="22" rx="6" fill="#f2f6fc"/>`;
  // neon OPEN in window
  const neon = 0.8 + 0.2 * Math.sin(t * 7);
  s += `<text x="830" y="500" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="64" fill="#ff4f6d" opacity="${neon}" stroke="#ffb3c0" stroke-width="2" style="paint-order:stroke">OPEN</text>`;
  // hanging lamps
  for (const lx of [180, 520]) {
    s += `<rect x="${lx - 3}" y="300" width="6" height="120" fill="#2a2a30"/><path d="M${lx - 60} ${500} L${lx + 60} ${500} L${lx + 30} ${420} L${lx - 30} ${420} Z" fill="#2f6f6a" stroke="${OUT}" stroke-width="5"/>`;
    s += `<ellipse cx="${lx}" cy="500" rx="50" ry="10" fill="#ffe6a8"/><circle cx="${lx}" cy="540" r="260" fill="url(#glowWarm)" opacity="${night ? 0.55 : 0.35}"/>`;
  }
  // menu board
  s += `<rect x="60" y="380" width="300" height="220" rx="10" fill="#26302e" stroke="#8a5a3c" stroke-width="10"/>`;
  s += `<text x="210" y="440" text-anchor="middle" font-family="'Bangers', cursive" font-size="44" fill="#f6efe0" letter-spacing="3">TODAY</text>`;
  s += `<text x="210" y="500" text-anchor="middle" font-family="'Bangers', cursive" font-size="38" fill="#f2c14e" letter-spacing="2">PANCAKES $3</text>`;
  s += `<text x="210" y="556" text-anchor="middle" font-family="'Bangers', cursive" font-size="38" fill="#f2c14e" letter-spacing="2">COFFEE  50¢</text>`;
  // floor
  s += `<rect x="0" y="1240" width="1080" height="680" fill="url(#floor)"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M0 ${1290 + i * 80} L1080 ${1290 + i * 80}" stroke="#5a3822" stroke-width="3" opacity="0.5"/>`;
  // booth on left back
  s += `<rect x="-20" y="860" width="250" height="260" rx="20" fill="#3d8c86" stroke="${OUT}" stroke-width="5"/>`;
  s += `<rect x="-20" y="1080" width="280" height="40" rx="8" fill="#e8e2d6" stroke="${OUT}" stroke-width="5"/>`;
  // counter (front layer returned separately)
  return s;
}

function counterFront(kind, o = {}) {
  const morning = kind === "interior_morning";
  let s = `<rect x="-20" y="1120" width="1120" height="46" rx="10" fill="#e9dcc4" stroke="${OUT}" stroke-width="6"/>`;
  s += `<rect x="-20" y="1166" width="1120" height="300" fill="#b5533c" stroke="${OUT}" stroke-width="6"/>`;
  s += `<rect x="-20" y="1166" width="1120" height="300" fill="url(#wood)" opacity="0.35"/>`;
  for (let i = 0; i < 8; i++) s += `<rect x="${i * 140 + 10}" y="1200" width="120" height="230" rx="8" fill="none" stroke="#8a3a2a" stroke-width="5" opacity="0.7"/>`;
  // stools
  for (const sx of [120, 960]) {
    s += `<rect x="${sx - 8}" y="1300" width="16" height="170" fill="#c9ced6"/><ellipse cx="${sx}" cy="1290" rx="62" ry="20" fill="#3d8c86" stroke="${OUT}" stroke-width="5"/>`;
  }
  if (o.counterItems) {
    // envelope + watch on the counter
    s += `<g transform="translate(520 1100) rotate(-6)"><rect x="-90" y="-60" width="180" height="120" rx="6" fill="#fbf3df" stroke="${OUT}" stroke-width="5"/><path d="M-90 -60 L0 10 L90 -60" fill="none" stroke="${OUT}" stroke-width="4"/><circle cx="0" cy="6" r="16" fill="#a8322d"/></g>`;
    s += `<g transform="translate(720 1105)"><rect x="-7" y="-40" width="14" height="18" rx="3" fill="#c9a13b"/><rect x="-7" y="22" width="14" height="18" rx="3" fill="#c9a13b"/><circle r="26" fill="#f5d36b" stroke="#8a6a1e" stroke-width="5"/><circle r="18" fill="#fff8e0"/><path d="M0 0 L0 -12 M0 0 L9 4" stroke="#333" stroke-width="3" stroke-linecap="round"/></g>`;
  } else {
    // coffee pot + pie
    s += `<g transform="translate(860 1118)"><path d="M-30 0 L-24 -70 L24 -70 L30 0 Z" fill="#3a3a42" stroke="${OUT}" stroke-width="4"/><rect x="-26" y="-50" width="52" height="30" fill="#5a3420"/><path d="M30 -60 q26 10 0 40" fill="none" stroke="${OUT}" stroke-width="5"/></g>`;
  }
  return s;
}

// ---------- LETTER ----------
function letterBg(t, which, prog) {
  let s = `<rect width="1080" height="1920" fill="url(#wood)"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M0 ${i * 170} Q540 ${i * 170 + 30} 1080 ${i * 170}" stroke="#5e371c" stroke-width="4" opacity="0.35" fill="none"/>`;
  s += `<ellipse cx="540" cy="900" rx="700" ry="800" fill="url(#glowWarm)" opacity="0.35"/>`;
  // envelope behind
  s += `<g transform="translate(540 1180) rotate(4)"><rect x="-330" y="-210" width="660" height="420" rx="10" fill="#f1e4c6" stroke="${OUT}" stroke-width="6"/><path d="M-330 -210 L0 40 L330 -210" fill="none" stroke="#b8a47c" stroke-width="5"/></g>`;
  const ink = "#2d3a66";
  if (which === "notice") {
    s += `<g transform="translate(520 860) rotate(-3)"><rect x="-360" y="-470" width="720" height="940" rx="6" fill="url(#paper)" stroke="#c9b890" stroke-width="4"/>`;
    s += `<text x="0" y="-360" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="54" fill="#8a2b2b">FINAL NOTICE</text>`;
    s += `<text x="0" y="-290" text-anchor="middle" font-family="'Courier New', monospace" font-size="38" fill="#333">RIVERBEND SAVINGS &amp; LOAN</text>`;
    s += `<path d="M-280 -250 L280 -250" stroke="#999" stroke-width="3"/>`;
    const lines = ["Re: Clara's Diner, 4 Main Street", "Mortgage payments overdue: 3 months", "Amount due: $4,812.00", "If unpaid by January 1, the", "property will be foreclosed."];
    lines.forEach((l, i) => s += `<text x="-280" y="${-180 + i * 70}" font-family="'Courier New', monospace" font-size="36" fill="#333">${l}</text>`);
    const st = Math.min(1, Math.max(0, (prog - 0.45) / 0.2));
    if (st > 0) {
      const sc = 1 + (1 - st) * 1.5;
      s += `<g transform="translate(60 330) rotate(-14) scale(${sc})" opacity="${st}"><rect x="-190" y="-70" width="380" height="140" rx="12" fill="none" stroke="#b3261e" stroke-width="12"/><text x="0" y="28" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="92" fill="#b3261e" letter-spacing="8">PAID</text></g>`;
    }
    s += `</g>`;
  } else {
    s += `<g transform="translate(540 880) rotate(2)"><rect x="-400" y="-560" width="800" height="1120" rx="6" fill="url(#paper)" stroke="#c9b890" stroke-width="4"/>`;
    for (let i = 0; i < 11; i++) s += `<path d="M-340 ${-380 + i * 90} L340 ${-380 + i * 90}" stroke="#c8d3e6" stroke-width="3"/>`;
    const lines = ["Clara,", "Twenty years ago, the fire", "took the clinic. I ran back in.", "I never asked for thanks.", "I only asked that one light", "stay off, so if I came back,", "I'd know if anyone still", "remembered.", "", "The watch is Milo's. It just", "needed a new spring.", "— Arthur"];
    const shown = Math.floor(prog * (lines.length + 3));
    lines.forEach((l, i) => {
      if (i > shown) return;
      const last = i === lines.length - 1;
      s += `<text x="-330" y="${-400 + i * 90}" font-family="'Caveat', 'Patrick Hand', cursive" font-weight="600" font-size="${last ? 84 : 70}" fill="${ink}">${l.replace(/&/g, "&amp;").replace(/'/g, "’")}</text>`;
    });
    s += `</g>`;
  }
  return s;
}

export { dinerBuilding, ground, hills, pine, house, lampPost, moon, stars, interior, counterFront, letterBg, rnd };
