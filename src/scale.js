// scale.js — Studio Engine v2.5 Single Source of Truth for Proportions.
// Every set, piece of furniture, door, window and vehicle is sized from ONE ruler:
// the standing adult character height (ADULT_PX), mapped to a real adult (ADULT_H = 1.75 m).
// Ratios are real-world architectural ratios (meters / 1.75 m), so nothing can be
// stretched to "fill" a 9:16 frame ever again.

export const ADULT_H = 1.75;          // meters, standing adult
export const KID_H = 1.30;            // meters, ~9-year-old
export const ADULT_PX = 392;          // drawn standing adult height (feet -> top of head/hat) at scale 1
export const KID_PX = 300;            // drawn standing kid height at scale 1

export const PPM = ADULT_PX / ADULT_H; // pixels per meter at shotScale 1 (~224 px/m)
export function pxPerMeter(shotScale = 1) { return PPM * shotScale; }

// Real-world heights above the floor, in meters.
export const M = {
  seatCushion: 0.455,   // 0.26 * ADULT_H
  seatBackTop: 1.085,   // 0.62 * ADULT_H  (mid-shoulder of a seated adult)
  busCeiling: 2.135,    // 1.22 * ADULT_H  (real school bus interior ~1.93-1.96 m bare; stylized 2.1 m)
  windowSill: 0.84,     // 0.48 * ADULT_H
  windowTop: 1.68,      // 0.96 * ADULT_H
  door: 2.065,          // 1.18 * ADULT_H
  table: 0.805,         // 0.46 * ADULT_H
  counter: 0.945,       // 0.54 * ADULT_H
  chairSeat: 0.455,
  chairBack: 0.90,
  streetLamp: 4.6,
  houseDoor: 2.065,
  busExteriorRoof: 3.05,
  benchSeat: 0.45,
  benchBack: 0.86,
};

// Ratios relative to adult height (used by tests).
export const SEAT_CUSHION_H = 0.26 * ADULT_H;
export const SEAT_BACK_TOP = 0.62 * ADULT_H;
export const BUS_CEILING_H = 1.22 * ADULT_H;
export const WINDOW_SILL_H = 0.48 * ADULT_H;
export const WINDOW_TOP_H = 0.96 * ADULT_H;
export const DOOR_H = 1.18 * ADULT_H;
export const TABLE_H = 0.46 * ADULT_H;
export const COUNTER_H = 0.54 * ADULT_H;

// Canonical floor lines (screen Y) per set family. Actors' feet y should sit on these.
export const FLOOR = {
  bus_int: 1336,
  interior: 1340,
  exterior: 1330,
};

/** Screen Y of a point `meters` above `floorY`. */
export function yAt(floorY, meters, shotScale = 1) {
  return floorY - meters * pxPerMeter(shotScale);
}
/** Pixel length of `meters`. */
export function px(meters, shotScale = 1) { return meters * pxPerMeter(shotScale); }

// Drawn-character anatomy (local units, y up from feet) — must mirror characters.js.
export const RIG = {
  adult: { legH: 108, torsoH: 148, headUp: 62, headR: 54, top: 392 },
  kid:   { legH: 76,  torsoH: 116, headUp: 56, headR: 50, top: 300 },
};

/**
 * Exact placement for a seated character.
 *  - hipY: screen Y where the hips sit == seat cushion top (flush)
 *  - footY: screen Y of the boots == floorY (flat on floor)
 *  - seatBackTopY: top of the backrest (screen Y)
 *  - headTopY / shoulderY: screen Y of seated head top and shoulders
 */
export function seatCharacter(floorY, shotScale = 1, charScale = 1, kid = false) {
  const rig = kid ? RIG.kid : RIG.adult;
  const cushionY = yAt(floorY, M.seatCushion, shotScale);
  const seatBackTopY = yAt(floorY, M.seatBackTop, shotScale);
  const hipLocal = M.seatCushion * pxPerMeter(shotScale); // local units, since local*charScale... see below
  const hipY = cushionY;
  const footY = floorY;
  // local shoulder = hipLocal + torsoH ; convert local->screen: screen = floorY - local*charScale
  const hipL = (floorY - cushionY) / charScale;
  const shoulderY = floorY - (hipL + rig.torsoH) * charScale;
  const headTopY = floorY - (hipL + rig.torsoH + rig.headUp + rig.headR * 1.06) * charScale;
  const windowSillY = yAt(floorY, M.windowSill, shotScale);
  const windowTopY = yAt(floorY, M.windowTop, shotScale);
  const ceilingY = yAt(floorY, M.busCeiling, shotScale);
  return { hipY, hipLocal, cushionY, seatBackTopY, footY, shoulderY, headTopY, windowSillY, windowTopY, ceilingY };
}

/** Standing character landmarks. */
export function standCharacter(floorY, charScale = 1, kid = false) {
  const rig = kid ? RIG.kid : RIG.adult;
  return {
    footY: floorY,
    hipY: floorY - rig.legH * charScale,
    shoulderY: floorY - (rig.legH + rig.torsoH) * charScale,
    headTopY: floorY - rig.top * charScale,
  };
}

/** Per-character relative height multipliers (documentation + optional use). */
export const CHAR_HEIGHT = { gus: 1.04, arthur: 1.0, clara: 0.94, nell: 0.97, hazel: 0.96, willa: 0.78, milo: 0.78, tilly: 0.74, jonah: 0.84 };
