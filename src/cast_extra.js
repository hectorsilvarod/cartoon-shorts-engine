// cast_extra.js — Additional cast definitions (Studio Engine v2.0).
// Unified with characters.js illustrated renderer for consistent studio quality across all characters.
import { renderCharacterV2 } from "./characters.js";

export const EXTRA = {
  nell:   { name: "Nell", kid: false, skin: "#f1c7a5", hair: "#6b3a22", eyes: "#4a3324", top: "#7f9c79", pants: "#414863", shoes: "#3b2a22", legs: "pants", outfit: "apron", apron: "#f6efe0", hairStyle: "braid" },
  fen:    { name: "Old Fen", kid: false, skin: "#e6b892", hair: "#dedee2", eyes: "#48545e", top: "#7a5230", pants: "#433b32", shoes: "#2e241c", legs: "pants", outfit: "coat", patches: true, hairStyle: "side", headwear: "flatcap", cap: "#583c26", stubble: true, cane: true },
  pruitt: { name: "Mr. Pruitt", kid: false, skin: "#e4b793", hair: "#36302d", eyes: "#3b424c", top: "#363b45", pants: "#282b33", shoes: "#1a1a1f", legs: "pants", outfit: "overcoat", hairStyle: "short", headwear: "bowler", mustache: true, clipboard: true },
  tilly:  { name: "Tilly", kid: true, skin: "#f3c9a6", hair: "#7a4a26", eyes: "#4b3828", top: "#f0be2e", pants: "#38689e", shoes: "#cf3a3a", legs: "pants", outfit: "raincoat", hairStyle: "pigtails" },
  boy:    { name: "Boy (flashback)", kid: true, skin: "#eec39e", hair: "#6b4a2a", eyes: "#4a382a", top: "#8a7a5a", pants: "#4a4238", shoes: "#2e241c", legs: "pants", outfit: "shirt", hairStyle: "messy" },
  gus:    { name: "Gus", kid: false, skin: "#c98b5e", hair: "#b8bcc4", eyes: "#3f2e22", top: "#5c6370", pants: "#343e4f", shoes: "#3a2c24", legs: "pants", outfit: "vest", vest: "#f08524", hairStyle: "side", headwear: "beanie", cap: "#66462d", mustache: true, broom: true },
  willa:  { name: "Willa", kid: true, skin: "#8d583a", hair: "#261a15", eyes: "#2e1f18", top: "#7a5ca8", pants: "#353b59", shoes: "#eef0f5", legs: "pants", outfit: "puffer", backpack: "#91dbc0", hairStyle: "puffs" },
  jonah:  { name: "Jonah", kid: true, skin: "#f0c29c", hair: "#c49a52", eyes: "#3c546e", top: "#c6382e", pants: "#2b3757", shoes: "#23252c", legs: "pants", outfit: "varsity", sleeves: "#f0e8d5", hairStyle: "short", headwear: "backcap", cap: "#233963" },
  hale:   { name: "Mr. Hale", kid: false, skin: "#d9a880", hair: "#5a4a40", eyes: "#3f332a", top: "#c7a474", pants: "#2d3345", shoes: "#1c1c1f", legs: "pants", outfit: "shirt", headwear: "drivercap", cap: "#243a63", glasses: true, hairStyle: "short" },
  hazel:  { name: "Hazel", kid: false, skin: "#f0c9ab", hair: "#c9ccd1", eyes: "#4a5360", top: "#6d3b5d", pants: "#4a3a4a", shoes: "#3a2a30", legs: "skirt", outfit: "cardigan", hairStyle: "bun", glassesChain: true },
  june:   { name: "June", kid: false, skin: "#e8b995", hair: "#b9bcc2", eyes: "#4a5640", top: "#6b7a3a", pants: "#3d4656", shoes: "#e0a526", legs: "pants", outfit: "rainjacket", hairStyle: "curls" },
  theo:   { name: "Theo", kid: false, skin: "#f0c49e", hair: "#3a2a22", eyes: "#3c322b", top: "#4f73a6", pants: "#3a3f4a", shoes: "#4a3326", legs: "pants", outfit: "denim", hairStyle: "short", headwear: "beanie", cap: "#a8502f" },
  lena:       { name: "Lena", kid: false, skin: "#d9a077", hair: "#241a17", eyes: "#3a2a22", top: "#1fa39a", pants: "#2f3a55", shoes: "#e8e2d6", legs: "pants", outfit: "jacket", hairStyle: "ponytail" },
  older_lena: { name: "Older Lena", kid: false, skin: "#d9a077", hair: "#2b211e", eyes: "#3a2a22", top: "#6d3b5d", pants: "#3b3140", shoes: "#2a2228", legs: "pants", outfit: "coat", hairStyle: "ponytail", silverStreak: true },
  ruth:       { name: "Ruth", kid: false, skin: "#b97a52", hair: "#c4c6cc", eyes: "#3f332a", top: "#c9a13b", pants: "#4a4258", shoes: "#5a3a2a", legs: "skirt", outfit: "cardigan", hairStyle: "curls" },
  calder:     { name: "Mr. Calder", kid: false, skin: "#e6bb98", hair: "#4a3a30", eyes: "#3a4552", top: "#3b4252", pants: "#2a2e38", shoes: "#1c1c1f", legs: "pants", outfit: "coat", hairStyle: "short", glasses: true },
  marco:        { name: "Marco", kid: false, skin: "#e8b58e", hair: "#5a3a24", eyes: "#3b2c22", top: "#e0b030", pants: "#3b4666", shoes: "#4a3326", legs: "pants", outfit: "hoodie", hairStyle: "messy", oneSock: true },
  marco_tie:    { name: "Marco (tie on forehead)", kid: false, skin: "#e8b58e", hair: "#5a3a24", eyes: "#3b2c22", top: "#e0b030", pants: "#3b4666", shoes: "#4a3326", legs: "pants", outfit: "hoodie", hairStyle: "messy", oneSock: true, foreheadTie: true, glitterChin: true },
  marco_brush:  { name: "Marco (brushing)", kid: false, skin: "#e8b58e", hair: "#5a3a24", eyes: "#3b2c22", top: "#e0b030", pants: "#3b4666", shoes: "#4a3326", legs: "pants", outfit: "hoodie", hairStyle: "messy", oneSock: true, glitterChin: true },
  marco_dressed:{ name: "Marco (dressed)", kid: false, skin: "#e8b58e", hair: "#5a3a24", eyes: "#3b2c22", top: "#f4efe4", pants: "#2f3650", shoes: "#2a211c", legs: "pants", outfit: "dressshirt", hairStyle: "messy", neckTie: true },
  bea:          { name: "Bea", kid: true, skin: "#f1c4a0", hair: "#3a2418", eyes: "#3b2c22", top: "#d7263d", pants: "#3a4a78", shoes: "#f4f1ea", legs: "pants", outfit: "puffer", backpack: "#f2c230", hairStyle: "pigtails", untied: true },
  jules:        { name: "Jules", kid: false, skin: "#d8a27c", hair: "#2a1d18", eyes: "#3a2a22", top: "#24345c", pants: "#2b3148", shoes: "#1e1a1a", legs: "pants", outfit: "coat", hairStyle: "bun" },
  pax:           { name: "Pax", kid: false, skin: "#d9a078", hair: "#3b2a20", eyes: "#3a2e25", top: "#334766", pants: "#2a3346", shoes: "#231f1e", legs: "pants", outfit: "vest", vest: "#f47a20", hairStyle: "short", headwear: "drivercap", cap: "#255799" },
  cole:          { name: "Cole", kid: false, skin: "#efc09c", hair: "#3e2c22", eyes: "#3c4654", top: "#7c8494", pants: "#2e384d", shoes: "#262a34", legs: "pants", outfit: "hoodie", hairStyle: "messy" },
  inez:          { name: "Inez", kid: false, skin: "#e3b38f", hair: "#382a26", eyes: "#3c2e26", top: "#3d7a5a", pants: "#384152", shoes: "#2d2624", legs: "pants", outfit: "cardigan", hairStyle: "bun" },
  hooded_figure: { name: "Hooded Figure", kid: false, skin: "#0e1322", hair: "#151a2e", eyes: "#0e1322", top: "#181e33", pants: "#121728", shoes: "#0c101d", legs: "pants", outfit: "hoodie", headwear: "hood", cap: "#181e33", silhouette: true },
  devon:        { name: "Devon", kid: false, skin: "#e3b38e", hair: "#2a201c", eyes: "#3b2c22", top: "#1e8f8a", pants: "#17706c", shoes: "#eef2f6", legs: "pants", outfit: "shirt", hairStyle: "bun" },
  greg:         { name: "Greg", kid: false, skin: "#efc09c", hair: "#4a392c", eyes: "#3b424c", top: "#f5f4ef", pants: "#2c313d", shoes: "#1d1d22", legs: "pants", outfit: "dressshirt", hairStyle: "short", neckTie: true },
  tessa:        { name: "Tessa", kid: false, skin: "#d69b75", hair: "#221d24", eyes: "#3a2a22", top: "#333845", pants: "#252b3b", shoes: "#e6ebf2", legs: "pants", outfit: "hoodie", hairStyle: "ponytail", scarf: "#9be53c" },
  shopper1:     { name: "Shopper 1", kid: false, skin: "#c98e64", hair: "#2b221c", eyes: "#3a2a22", top: "#d99d2b", pants: "#32415c", shoes: "#2c2a2e", legs: "pants", outfit: "jacket", hairStyle: "short" },
  shopper2:     { name: "Shopper 2", kid: false, skin: "#efc4a2", hair: "#3d2c24", eyes: "#3c4654", top: "#5b647d", pants: "#2c3344", shoes: "#e8e4dc", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#b394d4", hairStyle: "messy" },
  jules_pj:     { name: "Jules (pajamas)", kid: false, skin: "#d8a27c", hair: "#2a1d18", eyes: "#3a2a22", top: "#b9a6dc", pants: "#a892d0", shoes: "#f0d6e4", legs: "pants", outfit: "pajamas", hairStyle: "bun" },
  sam:          { name: "Sam", kid: false, skin: "#e8bc98", hair: "#3c2f27", eyes: "#3b3028", top: "#6b7380", pants: "#2d3544", shoes: "#e8e6e1", legs: "pants", outfit: "hoodie", hairStyle: "short", glasses: true },
  victor:       { name: "Victor", kid: false, skin: "#efc09a", hair: "#1f1d22", eyes: "#2e3540", top: "#7c1d34", pants: "#222630", shoes: "#15161a", legs: "pants", outfit: "coat", hairStyle: "side", neckTie: true },
  staff1:       { name: "Office Staff 1", kid: false, skin: "#cfa07c", hair: "#2b2420", eyes: "#3a2e26", top: "#4a5c78", pants: "#263042", shoes: "#1e2028", legs: "pants", outfit: "shirt", hairStyle: "short" },
  staff2:       { name: "Office Staff 2", kid: false, skin: "#eabfa0", hair: "#3b2c24", eyes: "#3b3028", top: "#5b657a", pants: "#2c3240", shoes: "#22242c", legs: "pants", outfit: "cardigan", hairStyle: "bun" },
  nora:         { name: "Nora", kid: false, skin: "#e3b18d", hair: "#221a1c", eyes: "#3a2c26", top: "#6b6b3a", pants: "#3b3f4c", shoes: "#2b2622", legs: "pants", outfit: "trench", hairStyle: "bob" },
  remy:         { name: "Remy", kid: false, skin: "#e2b38f", hair: "#2c221d", eyes: "#332822", top: "#6a7280", pants: "#2d3546", shoes: "#e8e4dc", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#d9a52b", hairStyle: "short" },
  remy_gym:     { name: "Gym Remy", kid: false, skin: "#e2b38f", hair: "#2c221d", eyes: "#332822", top: "#4a5a70", pants: "#242c3b", shoes: "#d94343", legs: "pants", outfit: "hoodie", headwear: "sweatband", cap: "#d93b3b", hairStyle: "messy" },
  remy_guitar:  { name: "Guitar Remy", kid: false, skin: "#e2b38f", hair: "#2c221d", eyes: "#332822", top: "#5c6678", pants: "#2d3546", shoes: "#e8e4dc", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#c89524", hairStyle: "short" },
  remy_spanish: { name: "Spanish Remy", kid: false, skin: "#e2b38f", hair: "#2c221d", eyes: "#332822", top: "#626b7a", pants: "#2d3546", shoes: "#e8e4dc", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#d9a52b", hairStyle: "short" },
  remy_savings: { name: "Savings Remy", kid: false, skin: "#e2b38f", hair: "#2c221d", eyes: "#332822", top: "#586270", pants: "#2d3546", shoes: "#e8e4dc", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#d9a52b", hairStyle: "short" },
  remy_2027:    { name: "Remy 2027", kid: false, skin: "#e8be9c", hair: "#2c221d", eyes: "#332822", top: "#f3e2b8", pants: "#384359", shoes: "#fffaf0", legs: "pants", outfit: "hoodie", headwear: "beanie", cap: "#f0be43", hairStyle: "short" },
    eli:          { name: "Eli", kid: false, skin: "#e8c3a2", hair: "#8d847a", eyes: "#3d4650", top: "#f4ecd9", pants: "#3a4150", shoes: "#2a2522", legs: "pants", outfit: "waistcoat", vest: "#5b6878", hairStyle: "short", glasses: true },
  dez:          { name: "Dez", kid: false, skin: "#d9a279", hair: "#b6bcc6", eyes: "#3b2c22", top: "#46515e", pants: "#2b303a", shoes: "#1f1d1c", legs: "pants", outfit: "coat", headwear: "flatcap", cap: "#7a2232", mustache: true, hairStyle: "short" },
  grant_vale:   { name: "Grant Vale", kid: false, skin: "#eac09d", hair: "#22252d", eyes: "#2e3947", top: "#1e2e4f", pants: "#182030", shoes: "#14151a", legs: "pants", outfit: "overcoat", hairStyle: "short", neckTie: true },
  tasha:        { name: "Tasha", kid: false, skin: "#8d583a", hair: "#6a3c9e", eyes: "#2e1f18", top: "#2d6a7a", pants: "#26303d", shoes: "#222024", legs: "pants", outfit: "shirt", headwear: "headset", hairStyle: "braid" },
  pip:          { name: "Pip", kid: true, skin: "#f2c6a2", hair: "#4a301e", eyes: "#3b2c22", top: "#2b4d8f", pants: "#2b4d8f", shoes: "#f4d35e", legs: "pants", outfit: "pajamas", hairStyle: "tuft" },
  pip_hat:      { name: "Pip (party hat)", kid: true, skin: "#f2c6a2", hair: "#4a301e", eyes: "#3b2c22", top: "#2b4d8f", pants: "#2b4d8f", shoes: "#f4d35e", legs: "pants", outfit: "pajamas", hairStyle: "tuft", headwear: "partyhat", cap: "#ff4e6a" },
  marco_ny:     { name: "Marco (NYE Dad)", kid: false, skin: "#e6b38c", hair: "#422c1f", eyes: "#3a2b22", top: "#2e6b47", pants: "#33415c", shoes: "#3c2a21", legs: "pants", outfit: "shirt", hairStyle: "messy", darkCircles: true },
  jada:         { name: "Jada", kid: false, skin: "#c88a62", hair: "#231916", eyes: "#34241c", top: "#e8b838", pants: "#2f3952", shoes: "#3b2a24", legs: "pants", outfit: "cardigan", hairStyle: "bun" },
};

export const isExtra = (who) => Object.prototype.hasOwnProperty.call(EXTRA, who);

export function extraCharacter(who, opts = {}) {
  const spec = EXTRA[who] || EXTRA.gus;
  return renderCharacterV2(who, spec, opts);
}
