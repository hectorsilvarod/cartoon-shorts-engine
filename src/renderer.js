// renderer.js — composes every frame as SVG from the story timeline.
// window.init(timeline) then window.renderFrame(t) draws the frame at time t (seconds).
import { character, CAST } from "./characters.js";
import { initGeneric, renderGeneric } from "./generic.js";
import { LIGHT, defs, snow, stars, hills, pine, house, lampPost, moon, dinerBuilding, ground, interior, counterFront, letterBg, rnd } from "./backgrounds.js";

const stage = document.getElementById("stage");
let TL = null;
const W = 1080, H = 1920;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
const OUT = "#1d1a22";

window.init = (tl) => { TL = tl; if (tl.generic) initGeneric(tl); window.READY = true; };

function sceneAt(t) {
  const S = TL.scenes;
  for (let i = S.length - 1; i >= 0; i--) if (t >= S[i].start) return S[i];
  return S[0];
}

// ---------- backgrounds ----------
function sky(time) {
  let s = `<rect width="${W}" height="${H}" fill="url(#sky_${time})"/>`;
  if (time === "night" || time === "blizzard" || time === "evening") s += stars(time === "night" ? 1 : 4);
  if (time === "night") s += moon(860, 300);
  if (time === "sunrise" || time === "dawn") {
    const y = time === "sunrise" ? 900 : 980;
    s += `<circle cx="540" cy="${y}" r="520" fill="url(#glowWarm)" opacity="0.55"/><circle cx="540" cy="${y}" r="120" fill="#fff4cc"/>`;
  }
  return s;
}
function pinesRow(L, y, n, h, seed, col) {
  let s = "";
  for (let i = 0; i < n; i++) s += pine(rnd(i, seed) * 1200 - 60, y + rnd(i, seed + 1) * 40, h * (0.75 + rnd(i, seed + 2) * 0.5), col || "#1f3d3a", "#e9eef8");
  return s;
}

function exteriorBack(bg, time, t, sc) {
  const L = LIGHT[time];
  let s = sky(time);
  if (bg === "street_winter_night" || bg === "porch_sunrise") {
    s += hills(L, 820);
    s += pinesRow(L, 900, 9, 200, 3);
    s += house(-40, 1180, 300, 330, L, { winRows: 2 });
    s += house(820, 1180, 310, 360, L, { winRows: 2 });
    s += ground(L, 1230);
    // porch of a small house on the left? The "one porch light" = diner porch.
    s += `<g transform="translate(0 -40) scale(1)">${dinerSmall(L, t, sc.porch)}</g>`;
  } else if (bg === "town_dusk") {
    s += hills(L, 760);
    s += pinesRow(L, 860, 10, 180, 5, "#2c3a4a");
    s += house(-60, 1160, 280, 300, L, { winRows: 2 });
    s += house(250, 1160, 240, 380, L, { winRows: 2, col: "#6b4a55" });
    s += house(520, 1160, 260, 320, L, { winRows: 2 });
    s += house(810, 1160, 320, 400, L, { winRows: 2, col: "#5d4a66" });
    // clock tower
    s += `<rect x="470" y="560" width="110" height="300" fill="${L.bld2}" stroke="${OUT}" stroke-width="5"/><path d="M450 560 L525 470 L600 560 Z" fill="#5a3340" stroke="${OUT}" stroke-width="5"/><circle cx="525" cy="640" r="36" fill="#f6efe0" stroke="${OUT}" stroke-width="5"/><path d="M525 640 L525 616 M525 640 L542 648" stroke="#333" stroke-width="5"/>`;
    s += ground(L, 1230);
    s += lampPost(150, 1250, 330, true);
    s += lampPost(940, 1250, 330, true);
  } else if (bg === "street_snow") {
    s += hills(L, 800);
    s += pinesRow(L, 900, 9, 210, 8);
    s += house(-50, 1180, 320, 340, L, { winRows: 2 });
    s += house(800, 1180, 330, 380, L, { winRows: 2 });
    s += ground(L, 1230);
    s += lampPost(540, 1240, 360, true);
    // lost watch glinting in the snow
    if (sc.id === 6) {
      const gl = 0.5 + 0.5 * Math.sin(t * 6);
      s += `<g transform="translate(700 1290) rotate(20)"><circle r="20" fill="#f5d36b" stroke="#8a6a1e" stroke-width="4"/><circle r="13" fill="#fff8e0"/><circle r="${40 + gl * 14}" fill="url(#glowWarm)" opacity="${0.5 * gl}"/></g>`;
    }
  } else if (bg.startsWith("diner_exterior")) {
    s += hills(L, 700);
    s += pinesRow(L, 760, 8, 170, 11);
    s += house(-80, 1000, 260, 300, L, {});
    s += house(900, 1000, 260, 320, L, {});
    s += ground(L, 1256);
    const porch = bg === "diner_exterior_dawn" ? "off" : "off";
    s += dinerBuilding(L, t, porch, time !== "dusk" && time !== "dawn");
    s += lampPost(70, 1300, 380, time !== "dawn");
    if (sc.footprints) {
      for (let i = 0; i < 7; i++) { s += `<ellipse cx="${600 + i * 62}" cy="${1330 + i * 48}" rx="15" ry="25" fill="#8f9cba" opacity="0.85" transform="rotate(${25} ${600 + i * 62} ${1330 + i * 48})"/>`;
      s += `<ellipse cx="${632 + i * 62}" cy="${1348 + i * 48}" rx="15" ry="25" fill="#8f9cba" opacity="0.85" transform="rotate(${25} ${632 + i * 62} ${1348 + i * 48})"/>`; }
    }
  } else if (bg === "street_sunrise_crowd") {
    s += hills(L, 740);
    s += pinesRow(L, 850, 9, 190, 6, "#33504c");
    s += house(-50, 1180, 300, 330, L, { winRows: 2 });
    s += house(830, 1180, 300, 360, L, { winRows: 2 });
    s += ground(L, 1256);
    s += dinerBuilding(L, t, "on", false);
    s += lampPost(70, 1300, 380, false);
  }
  return s;
}

// small porch of the house with the lamp (scene 1 & 17)
function dinerSmall(L, t, porch) {
  // A cozy house with a porch, centred
  const x = 300, w = 500, base = 1230, top = 720;
  let s = `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" fill="#6d4b45" stroke="${OUT}" stroke-width="6"/>`;
  s += `<path d="M${x - 40} ${top} L${x + w / 2} ${top - 190} L${x + w + 40} ${top} Z" fill="#4a3340" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M${x - 40} ${top} L${x + w / 2} ${top - 190} L${x + w + 40} ${top} L${x + w + 16} ${top - 2} L${x + w / 2} ${top - 160} L${x - 16} ${top - 2} Z" fill="${L.roof}"/>`;
  s += `<rect x="${x + 50}" y="${top + 80}" width="120" height="140" rx="6" fill="${L.win}" stroke="${OUT}" stroke-width="5"/>`;
  s += `<path d="M${x + 110} ${top + 80} L${x + 110} ${top + 220} M${x + 50} ${top + 150} L${x + 170} ${top + 150}" stroke="${OUT}" stroke-width="4"/>`;
  s += `<rect x="${x + 200}" y="${top + 230}" width="120" height="${base - top - 230}" rx="6" fill="#3b4a5a" stroke="${OUT}" stroke-width="5"/>`;
  // porch roof
  s += `<path d="M${x + 150} ${top + 200} L${x + 380} ${top + 200} L${x + 400} ${top + 240} L${x + 130} ${top + 240} Z" fill="#4a3340" stroke="${OUT}" stroke-width="5"/>`;
  s += `<rect x="${x + 150}" y="${top + 234}" width="250" height="10" fill="${L.roof}"/>`;
  s += `<rect x="${x + 150}" y="${top + 240}" width="12" height="${base - top - 240}" fill="#e8e2d6" stroke="${OUT}" stroke-width="3"/><rect x="${x + 366}" y="${top + 240}" width="12" height="${base - top - 240}" fill="#e8e2d6" stroke="${OUT}" stroke-width="3"/>`;
  // porch lamp
  const lx = x + 350, ly = top + 290;
  const on = porch === "on";
  s += `<path d="M${lx - 26} ${ly + 30} L${lx + 26} ${ly + 30} L${lx + 16} ${ly - 16} L${lx - 16} ${ly - 16} Z" fill="${on ? "#fff1b8" : "#3d4254"}" stroke="#2a2a30" stroke-width="5"/>`;
  if (on) {
    const fl = porch === "turning" ? 1 : 1;
    s += `<circle cx="${lx}" cy="${ly + 8}" r="330" fill="url(#glowWarm)" opacity="0.95"/>`;
    s += `<path d="M${lx - 26} ${ly + 30} L${lx + 26} ${ly + 30} L${lx + 200} ${base + 160} L${lx - 200} ${base + 160} Z" fill="#ffe29a" opacity="0.2"/>`;
  }
  s += `<rect x="${x + 170}" y="${base}" width="180" height="24" fill="#9aa3b5" stroke="${OUT}" stroke-width="4"/>`;
  return s;
}

// ---------- speech bubble ----------
function bubble(x, y, text, k, tailDx = 0) {
  // tailDx: horizontal offset of the tail TIP from the bubble centre, so the tail points at the speaker.
  if (k <= 0) return "";
  const sc = easeOut(k) * (1 + 0.08 * Math.sin(clamp(k) * Math.PI));
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) { if ((cur + " " + w).trim().length > 18) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
  lines.push(cur.trim());
  const fs = 58;
  const bw = Math.max(...lines.map(l => l.length)) * fs * 0.52 + 80;
  const bh = lines.length * (fs + 12) + 50;
  const tip = Math.max(-bw / 2 + 50, Math.min(bw / 2 - 50, tailDx));
  const base = Math.max(-bw / 2 + 70, Math.min(bw / 2 - 70, tip * 0.55));
  let s = `<g transform="translate(${x} ${y}) scale(${sc.toFixed(3)})" opacity="${clamp(k * 3)}">`;
  s += `<rect x="${-bw / 2}" y="${-bh}" width="${bw}" height="${bh}" rx="34" fill="#fffdf7" stroke="${OUT}" stroke-width="6"/>`;
  s += `<path d="M${(base - 26).toFixed(1)} -4 L${tip.toFixed(1)} 58 L${(base + 26).toFixed(1)} -4 Z" fill="#fffdf7" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M${(base - 24).toFixed(1)} -8 L${(base + 24).toFixed(1)} -8" stroke="#fffdf7" stroke-width="8"/>`;
  lines.forEach((l, i) => s += `<text x="0" y="${-bh + 40 + fs + i * (fs + 12) - 12}" text-anchor="middle" font-family="'Nunito', 'Arial Rounded MT Bold', sans-serif" font-weight="800" font-size="${fs}" fill="#1d1a22">${l.replace(/&/g, "&amp;")}</text>`);
  return s + `</g>`;
}

// ---------- captions ----------
import { layoutCaption, escapeXml } from "./captions.js";
const _mc = document.createElement("canvas").getContext("2d");
function caption(t) {
  const c = TL.captions.find(c => t >= c.start && t < c.end);
  if (!c) return "";
  const words = c.words.map(w => w.t.replace(/"/g, "").trim().toUpperCase()).filter(Boolean);
  if (!words.length) return "";
  const L = layoutCaption(words, (w, fs) => { _mc.font = `${fs}px "Archivo Black"`; return _mc.measureText(w).width; });
  const fs = L.fs;
  const pop = easeOut((t - c.start) / 0.12);
  const baseY = 1470;
  let s = `<g transform="translate(540 ${baseY}) scale(${(0.9 + 0.1 * pop).toFixed(3)}) translate(-540 ${-baseY})">`;
  for (const ln of L.lines) for (const it of ln.items) {
    const i = it.i, wd = c.words[i];
    const active = t >= wd.s - 0.03 && t < (i + 1 < c.words.length ? c.words[i + 1].s - 0.03 : c.end);
    const fill = active ? "#ffd23f" : "#ffffff";
    const asc = active ? 1.07 : 1;
    s += `<g transform="translate(${it.cx.toFixed(1)} ${ln.y.toFixed(1)}) scale(${asc})"><text x="0" y="0" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${fs}" fill="${fill}" stroke="#111018" stroke-width="${(fs * 0.2).toFixed(1)}" stroke-linejoin="round" style="paint-order:stroke">${escapeXml(words[i])}</text></g>`;
  }
  return s + `</g>`;
}

// ---------- actors ----------
function drawActors(sc, t, gt) {
  const dur = sc.end - sc.start;
  const p = clamp(t / dur);
  let s = "";
  const speaking = (gt) => {
    for (const [a, b] of sc.speech) if (gt >= a && gt <= b + 0.05) return 0.35 + 0.65 * Math.abs(Math.sin(gt * 22));
    return 0;
  };
  for (const a of sc.actors) {
    let x = a.x, y = a.y;
    if (a.from && a.to) {
      const k = ease(p * 1.1);
      x += lerp(a.from[0], a.to[0], k); y += lerp(a.from[1], a.to[1], k);
    }
    if (a.enter) {
      const k = easeOut(t / 0.9);
      x += (1 - k) * a.enter[0];
    }
    let visible = true;
    if (a.exitAt !== undefined && p > a.exitAt) {
      const k = ease((p - a.exitAt) / 0.3);
      x += k * a.exit[0];
      if (k >= 1) visible = false;
    }
    if (!visible) continue;
    // blink: every ~3s, 0.12s long, offset per character
    const off = a.who.charCodeAt(0) * 0.37;
    const blink = ((gt + off) % 3.1) < 0.13;
    let expr = a.face || "neutral";
    let pose = a.pose;
    if (sc.id === 7 && a.who === "milo" && p > a.exitAt) pose = "walk";
    if (sc.id === 17 && a.who === "clara") { expr = (sc.lightOn && gt >= sc.lightOn) ? "warm" : "sad"; }
    // mouth: speaking if this actor owns the bubble, or narrator-neutral slight movement none
    let mo = 0;
    if (sc.bubble && sc.bubble.who === a.who) mo = speaking(gt);
    if (sc.id === 10 && a.who === "clara" && p > 0.5) expr = "warm";
    if (sc.id === 14 && a.who === "clara" && p > 0.5) expr = "shocked";
    s += character(a.who, { x, y, scale: a.scale, pose, expr, flip: a.flip, t, blink, mouthOpen: mo, shiver: a.shiver, coatGift: a.coatGift,
      walkPhase: (a.pose === "walk" || pose === "walk") ? t * 7 : 0 });
  }
  return s;
}

function bubblesFor(sc, t, gt) {
  if (!sc.bubble) return "";
  const k = (gt - sc.bubble.time) / 0.25;
  const owner = sc.actors.find(a => a.who === sc.bubble.who);
  if (!owner) return "";
  // follow the speaker if they move during the scene
  let ox = owner.x;
  if (owner.from && owner.to) { const kk = ease(clamp(t / (sc.end - sc.start)) * 1.1); ox += lerp(owner.from[0], owner.to[0], kk); }
  const headTop = owner.y - (owner.who === "milo" ? 560 : 640) * (owner.scale || 1);
  // shift the bubble sideways, away from the other characters, then aim the tail back at the speaker
  const others = sc.actors.filter(a => a !== owner);
  const avgOther = others.length ? others.reduce((q, a) => q + a.x, 0) / others.length : 540;
  const side = ox >= avgOther ? 1 : -1;
  const shift = (sc.bubble.offset ?? 110) * side;
  const bx = clamp(ox + shift, 300, 780);
  const tailDx = ox - bx; // tip lands over the speaker's head
  return bubble(bx, headTop - 70, sc.bubble.text, k, tailDx);
}

// ---------- frame ----------
window.renderFrame = (gt) => {
  if (TL.generic) return renderGeneric(gt);
  const sc = sceneAt(gt);
  const t = gt - sc.start;
  const dur = sc.end - sc.start;
  const p = clamp(t / dur);
  const cam = sc.camera || { from: [1, 0, 0], to: [1, 0, 0] };
  const ck = ease(p);
  let z = lerp(cam.from[0], cam.to[0], ck), cx = lerp(cam.from[1], cam.to[1], ck), cy = lerp(cam.from[2], cam.to[2], ck);
  if (sc.shake) { cx += Math.sin(gt * 45) * 9; cy += Math.cos(gt * 38) * 6; }
  let world = "";
  const bg = sc.bg;
  // porch light logic
  const scx = { ...sc };
  if (sc.id === 17) {
    const onT = sc.lightOnAbs;
    scx.porch = gt >= onT ? "on" : "off";
    sc.lightOn = onT;
  } else scx.porch = "off";

  if (bg.startsWith("diner_interior")) {
    const kind = bg === "diner_interior" ? "interior" : bg.replace("diner_", "");
    world += interior(kind, t, {});
    if (sc.windowArthur) {
      // Arthur visible through the window, outside in the snow
      world += `<g clip-path="inset(0)">${character("arthur", { x: 760, y: 800, scale: 0.42, pose: "stand", expr: "sad", t, shiver: true, blink: false })}</g>`;
      for (let i = 0; i < 30; i++) {
        const xx = 650 + rnd(i, 9) * 360, yy = 370 + ((rnd(i, 4) * 400 + t * 160) % 400);
        if (xx > 650 && xx < 1010) world += `<circle cx="${xx}" cy="${yy}" r="4" fill="#fff" opacity="0.8"/>`;
      }
    }
    world += drawActors(sc, t, gt);
    world += counterFront(kind, { counterItems: sc.counterItems });
    if (sc.id === 12) {
      const k = easeOut(t / 1.0);
      const px = 440 + 110 * k;
      world += `<g transform="translate(${px} 1112)"><ellipse rx="86" ry="18" fill="#f7f3ea" stroke="${OUT}" stroke-width="5"/><ellipse rx="60" ry="11" fill="none" stroke="#d9cfbd" stroke-width="3"/><ellipse cx="-18" cy="-12" rx="32" ry="15" fill="#c8873e" stroke="#8a5a2a" stroke-width="3"/><ellipse cx="-18" cy="-17" rx="18" ry="7" fill="#e0a55a"/><circle cx="26" cy="-11" r="13" fill="#6aa84f" stroke="#3f6b2c" stroke-width="3"/><circle cx="46" cy="-7" r="9" fill="#d9534f"/>
        <path d="M-30 -30 q-8 -18 2 -34 q8 -14 0 -30" stroke="#fff" stroke-width="5" fill="none" opacity="${0.35 + 0.25 * Math.sin(t * 3)}" stroke-linecap="round"/><path d="M10 -32 q8 -16 -2 -32 q-8 -14 2 -30" stroke="#fff" stroke-width="5" fill="none" opacity="${0.35 + 0.25 * Math.cos(t * 2.7)}" stroke-linecap="round"/></g>`;
    }
    world += bubblesFor(sc, t, gt);
  } else if (bg === "letter_closeup") {
    let prog = p;
    if (sc.letter === "notice" && sc.stampTime) prog = clamp((gt - sc.stampTime + 0.45 * dur * 0.2) / dur) * 0 + (gt >= sc.stampTime ? 0.7 : 0.2);
    world += letterBg(t, sc.letter, sc.letter === "note" ? clamp(p * 1.15) : prog);
  } else if (bg === "diner_door_night") {
    const L = LIGHT.blizzard;
    world += sky("blizzard");
    world += ground(L, 1290);
    const open = ease((p - 0.3) / 0.3);
    // diner wall
    world += `<rect x="0" y="380" width="1080" height="910" fill="#b5483a"/><rect x="0" y="380" width="1080" height="910" fill="#000" opacity="0.3"/>`;
    world += `<rect x="0" y="560" width="1080" height="16" fill="#e8e2d6" opacity="0.7"/>`;
    world += `<rect x="0" y="1210" width="1080" height="18" fill="#e8e2d6" opacity="0.7"/>`;
    world += `<path d="M-20 380 L60 290 L1020 290 L1100 380 Z" fill="#7a8a99" stroke="${OUT}" stroke-width="6"/><rect x="-20" y="366" width="1120" height="18" fill="#f2f6fc"/>`;
    // side window
    world += `<rect x="30" y="640" width="170" height="260" rx="10" fill="#ffc861" stroke="${OUT}" stroke-width="6"/>`;
    // doorway with warm interior
    world += `<rect x="236" y="470" width="380" height="820" rx="8" fill="#3a2418" stroke="${OUT}" stroke-width="8"/>`;
    world += `<rect x="250" y="484" width="352" height="806" fill="#ffcf78"/>`;
    world += `<rect x="250" y="484" width="352" height="806" fill="url(#glowWarm)" opacity="0.6"/>`;
    world += `<rect x="250" y="1120" width="352" height="170" fill="#8a5a3c"/>`;
    // Clara standing in the doorway (inside), revealed as the door opens
    world += character("clara", { x: 420, y: 1250, scale: 1.05, pose: p > 0.6 ? "talk" : "stand", expr: "warm", t, blink: ((gt) % 3.1) < 0.13, mouthOpen: 0 });
    // door panel hinged on the left, swinging open toward viewer-left (narrows)
    const dw = 352 * (1 - open * 0.88);
    world += `<rect x="250" y="484" width="${dw.toFixed(1)}" height="806" fill="#3d6b7a" stroke="${OUT}" stroke-width="7"/>`;
    if (dw > 90) world += `<rect x="270" y="520" width="${(dw - 40).toFixed(1)}" height="330" rx="6" fill="#ffe0a0" stroke="${OUT}" stroke-width="5"/>`;
    if (dw > 60) world += `<circle cx="${(250 + dw - 22).toFixed(1)}" cy="900" r="9" fill="#f2d27a" stroke="${OUT}" stroke-width="3"/>`;
    // light spill on the snow once open
    world += `<path d="M250 1290 L${602} 1290 L${760 + open * 120} 1700 L${100 - open * 60} 1700 Z" fill="#ffd98a" opacity="${(0.08 + 0.3 * open).toFixed(2)}"/>`;
    world += `<circle cx="426" cy="900" r="${300 + open * 200}" fill="url(#glowWarm)" opacity="${(0.15 + 0.35 * open).toFixed(2)}"/>`;
    // bell above door
    const ring = open > 0.02 && open < 0.98 ? 1 : 0;
    world += `<g transform="translate(426 440) rotate(${(Math.sin(t * 22) * 22 * ring).toFixed(1)})"><path d="M-28 32 Q-28 -10 0 -14 Q28 -10 28 32 Z" fill="#f2c14e" stroke="${OUT}" stroke-width="5"/><circle cy="38" r="6" fill="#8a6a1e"/></g>`;
    // porch lamp (off) on the right wall
    world += `<path d="M800 760 L860 760 L848 700 L812 700 Z" fill="#3d4254" stroke="#2a2a30" stroke-width="5"/>`;
    world += `<rect x="200" y="1290" width="480" height="30" fill="#9aa3b5" stroke="${OUT}" stroke-width="5"/><rect x="200" y="1284" width="480" height="10" fill="#f2f6fc"/>`;
    // Arthur outside on the right
    const arthur = sc.actors.find(a => a.who === "arthur");
    world += character("arthur", { x: arthur.x + (open > 0.9 ? -40 * (open - 0.9) * 10 : 0), y: arthur.y, scale: arthur.scale, pose: "stand", expr: open > 0.8 ? "shocked" : "sad", flip: true, t, shiver: open < 0.8, blink: ((gt + 1.1) % 3.1) < 0.13 });
  } else {
    world += exteriorBack(bg, sc.time, t, scx);
    world += drawActors(sc, t, gt);
    // foreground snow bank
    const L = LIGHT[sc.time];
    world += `<path d="M-50 1700 Q300 1620 600 1690 T1150 1660 L1150 1950 L-50 1950 Z" fill="${L.ground}" opacity="0.0"/>`;
  }
  if (sc.snow) world += snow(gt, sc.snow, 1);

  let s = defs();
  s += `<g transform="translate(${540 + cx} ${960 + cy}) scale(${z}) translate(-540 -960)">${world}</g>`;
  // title card
  if (sc.title) {
    const k = easeOut(gt / 0.6) * (1 - ease(clamp((gt - 4.2) / 0.7)));
    s += `<g opacity="${k}" transform="translate(540 330)">${(Array.isArray(sc.title) ? sc.title : [String(sc.title)]).slice(0, 2).map((line, i) => `<text x="0" y="${i * 96}" text-anchor="middle" font-family="'Bungee', sans-serif" font-size="${i ? 60 : 74}" fill="${i ? '#ffd23f' : '#fff4d6'}" stroke="#1a1530" stroke-width="${i ? 14 : 16}" stroke-linejoin="round" style="paint-order:stroke">${String(line).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text>`).join("")}</g>`;
  }
  if (sc.flashback) {
    // small inset memory: burning clinic silhouette
    const k = easeOut((p - 0.1) / 0.2);
    s += `<g opacity="${0.0}"></g>`;
  }
  if (sc.endCard) {
    const k = easeOut((gt - (sc.end - 3.2)) / 0.6);
    if (k > 0) s += `<g opacity="${k}" transform="translate(540 ${300 - (1 - k) * 30})"><rect x="-440" y="-90" width="880" height="180" rx="40" fill="#1a1530" opacity="0.78"/><text x="0" y="-8" text-anchor="middle" font-family="'Nunito', sans-serif" font-weight="900" font-size="62" fill="#fff">${String(Array.isArray(sc.endCard) ? (sc.endCard[0] ?? "") : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text><text x="0" y="64" text-anchor="middle" font-family="'Nunito', sans-serif" font-weight="900" font-size="62" fill="#ffd23f">${String(Array.isArray(sc.endCard) ? (sc.endCard[1] ?? "") : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text></g>`;
  }
  s += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  s += caption(gt);
  // scene fade transitions
  const fin = clamp(t / 0.18), fout = clamp((sc.end - gt) / 0.18);
  const fade = Math.min(fin, fout);
  if (fade < 1 && sc.id !== 1 || (sc.id === 1 && fout < 1)) s += `<rect width="${W}" height="${H}" fill="#0b0a12" opacity="${(1 - fade) * 0.85}"/>`;
  if (sc.id === 1) s += `<rect width="${W}" height="${H}" fill="#0b0a12" opacity="${1 - clamp(gt / 0.4)}"/>`;
  stage.innerHTML = s;
};
window.READY = window.READY || false;

// ---------- Optional safe-area guide overlay (preview only; off unless window.SAFE_GUIDES is true) ----------
// Shows the areas that short-video apps usually cover with buttons and text:
// top ~150px, bottom ~400px, right ~140px (action buttons) and left ~60px.
const _renderFrameBase = window.renderFrame;
window.renderFrame = (gt) => {
  const out = _renderFrameBase(gt);
  if (!window.SAFE_GUIDES) return out;
  const g = `<g id="safe-guides" pointer-events="none" font-family="'Nunito', sans-serif" font-weight="800" font-size="30">` +
    `<path d="M0 0 H1080 V150 H0 Z M0 1520 H1080 V1920 H0 Z M940 150 H1080 V1520 H940 Z M0 150 H60 V1520 H0 Z" fill="#ff2d55" opacity="0.22" fill-rule="evenodd"/>` +
    `<rect x="60" y="150" width="880" height="1370" fill="none" stroke="#ff2d55" stroke-width="5" stroke-dasharray="22 14"/>` +
    `<rect x="100" y="220" width="800" height="1240" fill="none" stroke="#34c759" stroke-width="4" stroke-dasharray="10 12"/>` +
    `<text x="540" y="130" text-anchor="middle" fill="#ffffff" stroke="#000" stroke-width="6" style="paint-order:stroke">unsafe: top app bar</text>` +
    `<text x="540" y="1560" text-anchor="middle" fill="#ffffff" stroke="#000" stroke-width="6" style="paint-order:stroke">unsafe: caption / username area</text>` +
    `</g>`;
  stage.innerHTML = stage.innerHTML + g;
  return out;
};
