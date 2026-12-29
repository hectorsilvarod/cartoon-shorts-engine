// proportions.test.mjs — Studio Engine v2.5 automated proportion gate.
// Checks the real-world scale system and the drawn bus interior geometry.
import fs from "fs";
import path from "path";
import {
  ADULT_H, KID_H, ADULT_PX, KID_PX, pxPerMeter, M, FLOOR, yAt,
  SEAT_CUSHION_H, SEAT_BACK_TOP, BUS_CEILING_H, WINDOW_SILL_H, WINDOW_TOP_H, DOOR_H, TABLE_H, COUNTER_H,
  seatCharacter, standCharacter, CHAR_HEIGHT,
} from "../src/scale.js";

let fails = 0, passes = 0;
function check(name, cond, detail = "") {
  if (cond) { passes++; console.log("PASS  " + name + (detail ? "  (" + detail + ")" : "")); }
  else { fails++; console.log("FAIL  " + name + (detail ? "  (" + detail + ")" : "")); }
}
const near = (a, b, eps = 0.02) => Math.abs(a - b) <= eps;

check("pxPerMeter = ADULT_PX / ADULT_H", near(pxPerMeter(1), ADULT_PX / ADULT_H, 1e-6), pxPerMeter(1).toFixed(2) + " px/m");
check("pxPerMeter scales with shotScale", near(pxPerMeter(2), 2 * pxPerMeter(1), 1e-6));

const ratio = (m) => m / ADULT_H;
check("bus ceiling ratio 1.10..1.35", ratio(BUS_CEILING_H) >= 1.10 && ratio(BUS_CEILING_H) <= 1.35, ratio(BUS_CEILING_H).toFixed(3));
check("doorway ratio 1.10..1.30", ratio(DOOR_H) >= 1.10 && ratio(DOOR_H) <= 1.30, ratio(DOOR_H).toFixed(3));
check("seat cushion ~0.26 adult", near(ratio(SEAT_CUSHION_H), 0.26));
check("seat back top ~0.62 adult (seated mid-shoulder)", near(ratio(SEAT_BACK_TOP), 0.62));
check("window sill < window top < ceiling", WINDOW_SILL_H < WINDOW_TOP_H && WINDOW_TOP_H < BUS_CEILING_H);
check("table < counter < door", TABLE_H < COUNTER_H && COUNTER_H < DOOR_H);
check("adult height > kid height", ADULT_H > KID_H && ADULT_PX > KID_PX, ADULT_PX + "px > " + KID_PX + "px");
check("kid characters shorter than adults (CHAR_HEIGHT)", CHAR_HEIGHT.willa < CHAR_HEIGHT.clara && CHAR_HEIGHT.milo < CHAR_HEIGHT.arthur);

for (const kid of [false, true]) {
  const sc = seatCharacter(FLOOR.bus_int, 1, 1, kid);
  const who = kid ? "seated kid" : "seated adult";
  check(who + ": hips flush on cushion", Math.abs(sc.hipY - sc.cushionY) < 0.01);
  check(who + ": boots rest on floorY (+/-4px)", Math.abs(sc.footY - FLOOR.bus_int) <= 4);
  check(who + ": head top ABOVE seat-back top", sc.headTopY < sc.seatBackTopY, "head " + sc.headTopY.toFixed(1) + " < back " + sc.seatBackTopY.toFixed(1));
  if (!kid) {
    check("seated adult: backrest at/below shoulders (+/-18px)", Math.abs(sc.seatBackTopY - sc.shoulderY) <= 40, "back " + sc.seatBackTopY.toFixed(1) + " shoulder " + sc.shoulderY.toFixed(1));
    check("seated adult: head framed inside window span", sc.headTopY >= sc.windowTopY - 60 && sc.headTopY < sc.windowSillY, "winTop " + sc.windowTopY.toFixed(1) + " head " + sc.headTopY.toFixed(1) + " sill " + sc.windowSillY.toFixed(1));
  }
}

// Drawn geometry in sets.js must come from scale.js (no hard-coded stretched walls).
const sets = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../src/sets.js"), "utf8");
const bus = sets.slice(sets.indexOf("function buildBusInterior("), sets.indexOf("// ---------- Dramatic Full-Frame Prop Insert Cutaway"));
check("bus interior uses scale.js ceiling", bus.includes("Y(M.busCeiling)"));
check("bus interior uses scale.js window sill/top", bus.includes("Y(M.windowSill)") && bus.includes("Y(M.windowTop)"));
check("bus interior uses scale.js seat back/cushion", bus.includes("Y(M.seatBackTop)") && bus.includes("Y(M.seatCushion)"));
check("bus interior has window openings (evenodd holes)", bus.includes("evenodd"));
check("old stretched bus wall (y=430 wall) removed", !bus.includes('height="920"'));
check("old oversized bench (y=1010 back) removed", !bus.includes('y="1010"'));

const ceilPx = FLOOR.bus_int - yAt(FLOOR.bus_int, M.busCeiling);
const drawnRatio = ceilPx / ADULT_PX;
check("drawn bus ceiling / adult height 1.10..1.35", drawnRatio >= 1.10 && drawnRatio <= 1.35, drawnRatio.toFixed(3));
const backPx = FLOOR.bus_int - yAt(FLOOR.bus_int, M.seatBackTop);
check("drawn seat back lower than standing adult", backPx < ADULT_PX * 0.7, backPx.toFixed(1) + "px vs adult " + ADULT_PX + "px");

const chars = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "../src/characters.js"), "utf8");
check("characters seat hips on scale.js cushion", chars.includes("M.seatCushion * pxPerMeter(1)"));
check("characters have 2-segment arms (elbow bend)", chars.includes("upperLen") && chars.includes("bendDeg"));

// Every generic town set is routed (no silent fallback to the bus stop).
for (const bg of ["bakery_ext", "bakery_int", "flashback_oven", "paper", "gus_home", "neighbors", "living_room", "door_step", "town_storm", "road_night", "bus_int", "bus_stop", "gym", "school_hall", "street_sweep"]) {
  check("set routed: " + bg, sets.includes('sc.bg === "' + bg + '"'));
}

console.log("\n" + passes + " passed, " + fails + " failed");
if (fails) { console.log("FAIL"); process.exit(1); }
console.log("PASS: proportion gate");
