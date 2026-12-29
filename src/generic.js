// generic.js — Studio Engine v2.0 Cinematic Frame Composer.
// Features:
//  - Cinematic shot grammar (wide, medium, closeup_left, closeup_right, reaction_closeup, prop_insert)
//  - Analytical spring-damped camera moves + multi-plane parallax (far 0.35x, mid 0.85x, actors 1.0x)
//  - Automatic Depth-of-Field (DOF) background blur on close-ups
//  - Frame-accurate 30fps audio-driven 7-shape lip-sync + natural seeded blinks + eye gaze acting
//  - Subtle 2.5% procedural film grain, mood color grade, cinematic vignette & Studio Pop-In Captions v2

import { character } from "./characters.js";
import { defs, snow } from "./backgrounds.js";
import { layoutCaption, escapeXml } from "./captions.js";
import { drawSetLayers, setDefs, rain, setAtmosphereTimeline, resolveTimeOfDay } from "./sets.js";
import { clamp, lerp, easeInOutCubic, easeOutCubic, spring, seededBlink } from "./physics.js";

const W = 1080, H = 1920;
let TL = null;
export function initGeneric(tl) { TL = tl; setAtmosphereTimeline(tl); }

const _mc = document.createElement("canvas").getContext("2d");

// ---------- Studio Pop-In Captions v2 ----------
function captionV2(gt, isCloseup) {
  const c = (TL.captions || []).find(c => gt >= c.start && gt < c.end);
  if (!c) return "";
  const words = c.words.map(w => w.t.replace(/"/g, "").trim().toUpperCase()).filter(Boolean);
  if (!words.length) return "";
  const baseY = isCloseup ? 1560 : 1515;
  const L = layoutCaption(words, (w, fs) => { _mc.font = `${fs}px "Archivo Black"`; return _mc.measureText(w).width; }, { baseY });
  const fs = L.fs;
  const groupPop = spring(gt - c.start, { stiffness: 280, damping: 20, from: 0.9, to: 1.0 });

  let s = `<g transform="translate(540 ${baseY}) scale(${groupPop.toFixed(3)}) translate(-540 ${-baseY})">`;
  for (const ln of L.lines) {
    for (const it of ln.items) {
      const i = it.i, wd = c.words[i];
      const nextS = i + 1 < c.words.length ? c.words[i + 1].s - 0.025 : c.end;
      const active = gt >= wd.s - 0.025 && gt < nextS;
      const fill = active ? "#ffd644" : "#fcfaf5";
      const asc = active ? spring(Math.max(0, gt - (wd.s - 0.025)), { stiffness: 420, damping: 18, from: 1.0, to: 1.09 }) : 1.0;
      const txt = escapeXml(words[i]);
      const sw = (fs * 0.2).toFixed(1);
      // Soft drop-shadow + crisp outlined text
      s += `<g transform="translate(${it.cx.toFixed(1)} ${ln.y.toFixed(1)}) scale(${asc.toFixed(3)})">`;
      s += `<text x="0" y="7" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${fs}" fill="#0a0c14" opacity="0.48">${txt}</text>`;
      s += `<text x="0" y="0" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${fs}" fill="${fill}" stroke="#12111c" stroke-width="${sw}" stroke-linejoin="round" style="paint-order:stroke">${txt}</text>`;
      s += `</g>`;
    }
  }
  return s + `</g>`;
}

// ---------- Actor Position & Motion ----------
function actorPos(a, sc, t) {
  const dur = Math.max(0.01, sc.end - sc.start);
  const p = clamp(t / dur);
  let x = a.x, y = a.y;
  if (a.from && a.to) {
    const k = easeInOutCubic(p * 1.08);
    x += lerp(a.from[0], a.to[0], k);
    y += lerp(a.from[1], a.to[1], k);
  }
  if (a.enter) {
    const k = spring(t / (a.enterDur || 0.75), { stiffness: 140, damping: 18 });
    x += (1 - k) * a.enter[0];
    if (a.enter[1]) y += (1 - k) * a.enter[1];
  }
  let visible = true, exiting = false;
  if (a.exitAt !== undefined && p > a.exitAt) {
    const k = easeInOutCubic((p - a.exitAt) / (a.exitDur || 0.3));
    x += k * a.exit[0];
    if (a.exit[1]) y += k * a.exit[1];
    if (k >= 1) visible = false;
    exiting = true;
  }
  return { x, y, visible, exiting, p };
}

// ---------- 30fps Audio Envelope Lip-Sync Lookup ----------
function speakingState(sc, gt, who) {
  const ranges = (sc.speechBy && sc.speechBy[who]) || (sc.bubble && sc.bubble.who === who ? sc.speech : null);
  let inRange = false;
  if (ranges) {
    for (const [a, b] of ranges) {
      if (gt >= a - 0.03 && gt <= b + 0.06) { inRange = true; break; }
    }
  }
  if (!inRange) return { mouthOpen: 0, mouthShape: "closed" };

  // Prefer real 30fps audio envelope if present!
  const env = TL.audioEnvelope;
  if (env && env.frames && env.frames.length) {
    const fps = env.fps || 30;
    const idx = clamp(Math.round(gt * fps), 0, env.frames.length - 1);
    const [amp, shape] = env.frames[idx];
    return { mouthOpen: amp, mouthShape: shape || "closed" };
  }
  // Fallback deterministic viseme cycle
  const amp = 0.35 + 0.65 * Math.abs(Math.sin(gt * 19));
  const shapes = ["open_a", "open_o", "wide_e", "slight", "f_v"];
  return { mouthOpen: amp, mouthShape: shapes[Math.floor(gt * 11) % shapes.length] };
}

// ---------- Smart Camera Grammar ----------
function resolveCamera(sc, t, p) {
  const shot = sc.shot || null;
  let from = sc.camera?.from || [1.0, 0, 0];
  let to = sc.camera?.to || [1.04, 0, 0];
  let dof = false;

  if (shot === "wide") {
    from = sc.camera?.from || [1.28, 0, -150];
    to = sc.camera?.to || [1.34, 0, -165];
  } else if (shot === "medium") {
    from = sc.camera?.from || [1.55, 0, -210];
    to = sc.camera?.to || [1.62, 0, -225];
  } else if (shot === "closeup_left" || shot === "closeup_right" || shot === "reaction_closeup") {
    dof = true;
    const targetWho = sc.focusActor || (shot === "closeup_left" ? sc.actors?.[0]?.who : sc.actors?.[sc.actors.length - 1]?.who);
    const act = (sc.actors || []).find(a => a.who === targetWho) || sc.actors?.[0];
    if (act && !sc.camera) {
      const isKid = ["milo", "tilly", "willa", "jonah", "boy", "bea"].includes(act.who);
      const headScreenY = act.y - (isKid ? 205 : 260) * (act.scale || 1);
      // Center head & shoulders in the cinematic upper-middle sweet spot (y ~ 840), leaving bottom clear for captions!
      const dx = 540 - act.x;
      const zRef = shot === "reaction_closeup" ? 5.15 : 4.9;
      const dy = (660 - 960) / zRef + 960 - headScreenY;
      // v2.5: tighter emotional close-ups (head + chest), eyes on the upper-third line
      const z0 = shot === "reaction_closeup" ? 5.15 : 4.9;
      const z1 = shot === "reaction_closeup" ? 5.4 : 5.15;
      from = [z0, dx * 0.92, dy * 0.92];
      to = [z1, dx, dy];
    }
  } else if (shot === "prop_insert") {
    dof = false;
    from = sc.camera?.from || [1.04, 0, 0];
    to = sc.camera?.to || [1.14, 0, -18];
  }

  // Smooth spring-damped entrance + subtle cinematic drift
  const enterK = spring(t, { stiffness: 95, damping: 18 });
  const driftK = easeInOutCubic(p);
  let z = lerp(from[0], to[0], driftK) * (0.97 + 0.03 * enterK);
  let cx = lerp(from[1], to[1], driftK);
  let cy = lerp(from[2], to[2], driftK);
  if (dof) {
    // gentle cinematic handheld drift (deterministic, slow, small amplitude)
    cx += Math.sin(t * 0.9) * 5 + Math.sin(t * 2.3 + 1.7) * 2;
    cy += Math.cos(t * 0.7 + 0.6) * 4 + Math.sin(t * 1.9) * 1.5;
  } else {
    cx += Math.sin(t * 0.6) * 2;
    cy += Math.cos(t * 0.5) * 1.5;
  }
  // v2.5: episode timelines author near-1.0 cameras; pull bus interiors in so the
  // ceiling and empty aisle stop dominating the 9:16 frame.
  if (!shot && sc.bg === "bus_int" && z < 1.2) {
    z = z * 1.26;
    cy -= 145;
  }
  return { z, cx, cy, dof };
}

function camTransform(z, cx, cy, parallax = 1.0) {
  const pz = 1 + (z - 1) * (0.55 + 0.45 * parallax);
  const px = cx * parallax;
  const py = cy * parallax;
  return `translate(540 960) scale(${pz.toFixed(4)}) translate(${(-540 + px).toFixed(1)} ${(-960 + py).toFixed(1)})`;
}

// ---------- Draw Actors ----------
function drawActors(sc, t, gt, light) {
  let s = "";
  const actors = sc.actors || [];
  for (const a of actors) {
    const { x, y, visible, exiting, p } = actorPos(a, sc, t);
    if (!visible) continue;
    const seed = a.who.charCodeAt(0) * 0.37 + (a.who.charCodeAt(1) || 0) * 0.11;
    const blink = seededBlink(gt, seed);
    let expr = a.face || a.expr || "neutral";  // "face" is the original key; "expr" is accepted as an alias
    if (a.faceAfter !== undefined && p > a.faceAfter) expr = a.faceTo;
    else if (a.exprAfter !== undefined && p > a.exprAfter) expr = a.exprTo;
    let pose = a.pose || "stand";
    if (exiting && a.exitPose) pose = a.exitPose;
    if (a.poseAfter !== undefined && p > a.poseAfter) pose = a.poseTo;

    // Smart gaze: look toward the other actor, or camera/prop if specified
    let gaze = a.gaze || "camera";
    if (!a.gaze && actors.length > 1) {
      const other = actors.find(o => o !== a);
      if (other) gaze = other.x < x ? "left" : "right";
    }
    const sp = speakingState(sc, gt, a.who);
    let op = a.opacity ?? 1;
    if (a.fadeOut) {
      const [f0, f1] = a.fadeOut;
      if (p > f0) op *= clamp(1 - (p - f0) / Math.max(0.05, f1 - f0), 0, 1);
    }
    if (op <= 0.01) continue;
    s += character(a.who, {
      x, y, scale: a.scale || 1, pose, expr, flip: a.flip,
      t, gt, blink, mouthOpen: sp.mouthOpen, mouthShape: sp.mouthShape,
      gaze, shiver: a.shiver, prop: a.prop, tear: a.tear,
      walkPhase: pose === "walk" ? t * 7.2 : 0,
      rimColor: light.rimColor, rimDir: light.rimDir,
      opacity: op, aura: a.aura || null,
    });
  }
  return s;
}

// ---------- Title / End Cards ----------
function cardV2(lines, k, y, size = 66) {
  if (k <= 0) return "";
  const pop = spring(k * 0.55, { stiffness: 180, damping: 18 });
  const h = lines.length * (size + 18) + 56;
  let s = `<g opacity="${clamp(k).toFixed(3)}" transform="translate(540 ${(y - (1 - pop) * 28).toFixed(1)}) scale(${(0.92 + 0.08 * pop).toFixed(3)})">`;
  s += `<rect x="-440" y="${-h / 2}" width="880" height="${h}" rx="34" fill="#121629" opacity="0.82" stroke="#ffd644" stroke-width="3" stroke-opacity="0.45"/>`;
  lines.forEach((l, i) => {
    const ly = -h / 2 + 34 + size * 0.78 + i * (size + 18);
    const txt = typeof l === "string" ? l : l.t;
    const col = typeof l === "string" ? (i === lines.length - 1 && lines.length > 1 ? "#ffd644" : "#fcfaf5") : l.c;
    s += `<text x="0" y="${ly}" text-anchor="middle" font-family="'Archivo Black', sans-serif" font-size="${size}" fill="${col}" stroke="#0d101f" stroke-width="4" style="paint-order:stroke">${escapeXml(txt)}</text>`;
  });
  return s + `</g>`;
}

// ---------- Main Frame Render ----------
export function renderGeneric(gt) {
  const S = TL.scenes;
  let sc = S[0];
  for (let i = S.length - 1; i >= 0; i--) if (gt >= S[i].start) { sc = S[i]; break; }
  const t = gt - sc.start;
  const dur = Math.max(0.01, sc.end - sc.start);
  const p = clamp(t / dur);

  const cam = resolveCamera(sc, t, p);
  const layers = drawSetLayers(sc, t, p, gt);
  const light = layers.light;

  let out = `${defs()}<defs>${setDefs()}</defs>`;

  // 1. Far parallax layer (sky, mountains, pines) — softly blurred during close-ups
  out += `<g transform="${camTransform(cam.z, cam.cx, cam.cy, 0.35)}"${cam.dof ? ' filter="url(#dofBlur)"' : ""}>${layers.far}</g>`;

  // 2. Midground set layer (buildings, bus, interior walls/seats) — DOF blurred on close-ups!
  out += `<g transform="${camTransform(cam.z, cam.cx, cam.cy, 0.85)}"${cam.dof ? ' filter="url(#dofBlur)"' : ""}>${layers.mid}</g>`;

  // 3. Actors layer — ALWAYS 100% razor-sharp!
  if (sc.shot !== "prop_insert" && sc.bg !== "prop_insert") {
    out += `<g transform="${camTransform(cam.z, cam.cx, cam.cy, 1.0)}">${drawActors(sc, t, gt, light)}</g>`;
  }

  // 4. Foreground parallax & environmental particles (snow, dust motes, rain)
  out += `<g transform="${camTransform(cam.z, cam.cx, cam.cy, 1.12)}">${layers.fore}${layers.particles}`;
  if (sc.rain) out += rain(gt, sc.rain);
  if (sc.snow) out += snow(gt, sc.snow, sc.wind ?? 1, light.dark);
  out += `</g>`;

  // 5. Post-processing: subtle mood color grade + vignette + 2.5% procedural film grain
  out += `<rect width="${W}" height="${H}" fill="${light.grade}" opacity="${light.gradeOp}"/>`;
  // v2.6 optional dusk-to-night shift: cool the grade slightly as night falls (only when sc.timeShift is set)
  const tod26 = resolveTimeOfDay(sc, p);
  if (tod26 != null) out += `<rect width="${W}" height="${H}" fill="#0b1a44" opacity="${(0.16 * tod26).toFixed(3)}"/>`;
  out += `<rect width="${W}" height="${H}" fill="url(#vignetteV2)"/>`;
  out += `<rect width="${W}" height="${H}" filter="url(#filmGrain)" opacity="0.42"/>`;

  // 6. Optional title / end card
  if (sc.titleCard && t < (sc.titleDur || 2.8)) {
    const k = Math.min(easeOutCubic(t / 0.35), easeOutCubic(((sc.titleDur || 2.8) - t) / 0.35));
    out += cardV2(sc.titleCard, k, 320, 62);
  }
  if (sc.endCard) {
    const k = easeOutCubic(Math.min(1, t / 0.45));
    out += cardV2(sc.endCard, k, 340, 44);
  }

  // 7. Studio Pop-In Captions v2 (always off faces, crisp above grain & vignette)
  out += captionV2(gt, cam.dof);

  // 8. Soft scene-cut micro-fade (first 0.14s) for silky editorial flow
  if (t < 0.14 && sc.transition !== "hard") {
    const f = (1 - t / 0.14) * 0.45;
    out += `<rect width="${W}" height="${H}" fill="#0a0d18" opacity="${f.toFixed(3)}"/>`;
  }

  document.getElementById("stage").innerHTML = out;
  return out;
}
