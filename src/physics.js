// physics.js — Analytical spring physics, squash-and-stretch, breathing, blinks & follow-through.
// Closed-form damped harmonic oscillator (no stateful stepping required -> 100% deterministic at any t).

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;

export function easeInOutCubic(k) {
  k = clamp(k);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}
export function easeOutCubic(k) {
  return 1 - Math.pow(1 - clamp(k), 3);
}
export function easeOutBack(k, s = 1.45) {
  k = clamp(k);
  return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
}

/**
 * Closed-form damped harmonic spring from 0 -> 1 starting at t = 0.
 * Defaults give a crisp studio pop with subtle overshoot.
 */
export function spring(t, { stiffness = 180, damping = 16, mass = 1, from = 0, to = 1 } = {}) {
  if (t <= 0) return from;
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  let x;
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * w0 * t);
    x = 1 - env * (Math.cos(wd * t) + (zeta * w0 / wd) * Math.sin(wd * t));
  } else if (Math.abs(zeta - 1) < 1e-4) {
    x = 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  } else {
    const s = Math.sqrt(zeta * zeta - 1);
    const r1 = -w0 * (zeta - s), r2 = -w0 * (zeta + s);
    x = 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  }
  return from + (to - from) * x;
}

/** Velocity of the spring at time t (useful for squash-and-stretch). */
export function springVelocity(t, opts = {}) {
  const dt = 0.008;
  return (spring(t + dt, opts) - spring(Math.max(0, t - dt), opts)) / (2 * dt);
}

/** Area-preserving squash-and-stretch factors from normalized velocity (-1..1). */
export function squashStretch(vel, intensity = 0.08) {
  const v = clamp(vel, -1.5, 1.5) * intensity;
  const sy = 1 + v;
  const sx = 1 / Math.max(0.75, sy);
  return { sx, sy };
}

/** Subtle organic breathing idle motion (chest rise & micro-scale). */
export function breathCycle(t, seed = 0, rate = 1.65) {
  const ph = t * rate + seed * 1.9;
  const wave = 0.5 + 0.5 * Math.sin(ph);
  return {
    dy: wave * 3.2,
    sx: 1 + (wave - 0.5) * 0.014,
    sy: 1 - (wave - 0.5) * 0.012,
    headTilt: Math.sin(ph * 0.5 + seed) * 1.4,
  };
}

/** Walk-cycle vertical bob and lean. */
export function walkBob(phase) {
  const bob = Math.abs(Math.sin(phase)) * 12;
  const tilt = Math.sin(phase) * 2.2;
  return { bob, tilt };
}

/** Gentle secondary sway for coats, scarves, hair, and hanging props. */
export function sway(t, freq = 1.8, amp = 3.5, seed = 0) {
  return Math.sin(t * freq + seed) * amp + Math.sin(t * freq * 0.47 + seed * 2.1) * (amp * 0.4);
}

/**
 * Deterministic natural eye blink (returns 0 = open, 1 = fully closed).
 * Uses asymmetric 3.3s-4.6s intervals per character seed, with occasional double-blinks.
 */
export function seededBlink(gt, seed = 0) {
  const period = 3.4 + ((Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1) * 1.3);
  const local = ((gt + seed * 1.73) % period + period) % period;
  const cycleIdx = Math.floor((gt + seed * 1.73) / period);
  const doubleBlink = (Math.abs(Math.sin((cycleIdx + seed) * 78.233) * 12345.67) % 1) < 0.22;

  const blinkCurve = (dt) => {
    if (dt < 0 || dt > 0.16) return 0;
    return Math.sin((dt / 0.16) * Math.PI);
  };
  let b = blinkCurve(local);
  if (doubleBlink) b = Math.max(b, blinkCurve(local - 0.22));
  return clamp(b);
}
