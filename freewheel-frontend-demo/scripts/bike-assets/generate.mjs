/* =================================================================
   FWF TECHNICAL HUB — GLB ASSET GENERATOR

   Builds every bike component as an independent, named 3D asset and
   exports them (grouped by category) as optimised GLB files plus a
   manifest with attachment points.

   Run:  npm run build:bike-assets
   Out:  public/models/commencal-supreme-dh/*.glb + manifest.json

   Blender is not required. three.js' GLTFExporter writes standard
   glTF 2.0 binaries that open in Blender (File → Import → glTF) for
   further modelling, and can be re-exported to the same file names.
================================================================= */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import * as P from "./parts.mjs";
import { indexed } from "./geometry.mjs";

if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class {
    readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend?.(); }); }
    readAsDataURL(b) { b.arrayBuffer().then((r) => { this.result = "data:application/octet-stream;base64," + Buffer.from(r).toString("base64"); this.onloadend?.(); }); }
  };
}

const MODEL = "commencal-supreme-dh";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = path.join(ROOT, "public/models", MODEL);

/* ---------------- default PBR materials (named = customisation zones) ---------------- */
const MATS = {
  paint_frame: ["#141414", 0.3, 0.35],
  decal: ["#f2f2f2", 0.1, 0.5],
  anodised_black: ["#131314", 0.6, 0.4],
  alloy: ["#a9acb2", 0.9, 0.3],
  alloy_dark: ["#3c3e43", 0.8, 0.38],
  chrome: ["#dcdfe3", 1, 0.12],
  rubber: ["#0f0f0f", 0, 0.9],
  accent_gold: ["#c9a227", 1, 0.25],
  fork_stanchion: ["#a0a4aa", 1, 0.18],
  fork_lowers: ["#121212", 0.4, 0.45],
  fork_crown: ["#1a1a1b", 0.55, 0.4],
  shock_body: ["#2a2c30", 0.7, 0.35],
  shock_spring: ["#26282c", 0.6, 0.35],
  shock_can: ["#b5b8bd", 0.9, 0.25],
  rim: ["#111112", 0.5, 0.45],
  spoke: ["#b9bcc1", 1, 0.25],
  hub: ["#161617", 0.7, 0.35],
  tyre_rubber: ["#141414", 0, 0.95],
  drivetrain_black: ["#171717", 0.6, 0.4],
  drivetrain_steel: ["#9a9da3", 1, 0.28],
  crank_finish: ["#151515", 0.5, 0.4],
  brake_caliper: ["#1b1c1e", 0.6, 0.4],
  brake_lever: ["#1b1c1e", 0.6, 0.4],
  rotor_steel: ["#c3c7cc", 1, 0.3],
  bar_finish: ["#121212", 0.55, 0.42],
  grip_rubber: ["#151515", 0, 0.85],
  saddle_cover: ["#101010", 0, 0.7],
  pedal_body: ["#1c1c1d", 0.65, 0.38],
  plastic_black: ["#0e0e0e", 0, 0.6],
};

function material(name, override) {
  const [color, metalness, roughness] = override?.[name] || MATS[name] || ["#888888", 0.5, 0.5];
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, name });
}

/* ---------------- asset catalogue: id → [file, builder, material overrides] ---------------- */
const ASSETS = [
  ["commencal-supreme-dh-frame", "frame", () => P.frame()],

  ["fox-40-factory", "fork", () => P.fork({ stanchR: 0.02, legZ: 0.079, lowerR: 0.0285, style: "fox" }), { fork_stanchion: ["#b4894a", 1, 0.22] }],
  ["rockshox-boxxer-ultimate", "fork", () => P.fork({ stanchR: 0.0175, legZ: 0.072, lowerR: 0.0255, style: "rockshox" })],
  ["ohlins-dh38", "fork", () => P.fork({ stanchR: 0.019, legZ: 0.076, lowerR: 0.027, style: "ohlins" })],

  ["fox-dhx2-factory", "shock", () => P.shock({ spring: "coil", reservoir: "piggy" })],
  ["rockshox-super-deluxe-coil", "shock", () => P.shock({ spring: "coil", reservoir: "none", bodyR: 0.023 })],
  ["ohlins-ttx22m", "shock", () => P.shock({ spring: "coil", reservoir: "side" })],
  ["fox-float-x2-factory", "shock", () => P.shock({ spring: "air", reservoir: "piggy" })],

  ["dt-swiss-fr-560", "wheels", () => P.rim({ depth: 0.024 }), { rim: ["#1a1a1b", 0.7, 0.35] }],
  ["stans-flow-ex3", "wheels", () => P.rim({ depth: 0.021, width: 0.015 }), { rim: ["#1a1a1b", 0.7, 0.35] }],
  ["santa-cruz-reserve-30-dh", "wheels", () => P.rim({ depth: 0.032, carbon: true }), { rim: ["#0d0d0d", 0.2, 0.55] }],
  ["hope-pro-5-front", "wheels", () => P.hub({ flangeR: 0.031, bodyR: 0.022 })],
  ["hope-pro-5-rear", "wheels", () => P.hub({ rear: true, flangeR: 0.031, bodyR: 0.022 })],
  ["dt-swiss-350-front", "wheels", () => P.hub({ flangeR: 0.026, bodyR: 0.016 }), { hub: ["#c9ccd1", 0.9, 0.3] }],
  ["dt-swiss-350-rear", "wheels", () => P.hub({ rear: true, flangeR: 0.026, bodyR: 0.016 }), { hub: ["#c9ccd1", 0.9, 0.3] }],
  ["industry-nine-hydra-front", "wheels", () => P.hub({ flangeR: 0.028, bodyR: 0.019 })],
  ["industry-nine-hydra-rear", "wheels", () => P.hub({ rear: true, flangeR: 0.028, bodyR: 0.019 })],
  ["spokes-32", "wheels", () => P.spokes({})],

  ["maxxis-assegai", "tyres", () => P.tyre({ rows: [{ beta: 8, w: 0.012, d: 0.012, h: 0.005, n: 62 }, { beta: 28, w: 0.012, d: 0.011, h: 0.005, n: 62, offset: 0.5 }, { beta: 52, w: 0.014, d: 0.012, h: 0.006, n: 62 }] })],
  ["maxxis-minion-dhf", "tyres", () => P.tyre({ rows: [{ beta: 0, w: 0.009, d: 0.022, h: 0.005, n: 52 }, { beta: 12, w: 0.01, d: 0.01, h: 0.005, n: 52, offset: 0.5 }, { beta: 50, w: 0.016, d: 0.013, h: 0.006, n: 52 }] })],
  ["maxxis-minion-dhr2", "tyres", () => P.tyre({ rows: [{ beta: 7, w: 0.008, d: 0.014, h: 0.005, n: 56 }, { beta: 49, w: 0.016, d: 0.012, h: 0.006, n: 56, offset: 0.5 }] })],
  ["schwalbe-magic-mary", "tyres", () => P.tyre({ rows: [{ beta: 9, w: 0.011, d: 0.011, h: 0.007, n: 44 }, { beta: 30, w: 0.011, d: 0.01, h: 0.007, n: 44, offset: 0.5 }, { beta: 53, w: 0.013, d: 0.011, h: 0.007, n: 44 }] })],
  ["schwalbe-big-betty", "tyres", () => P.tyre({ rows: [{ beta: 5, w: 0.008, d: 0.01, h: 0.0045, n: 72 }, { beta: 22, w: 0.008, d: 0.009, h: 0.0045, n: 72, offset: 0.5 }, { beta: 48, w: 0.011, d: 0.011, h: 0.0055, n: 72 }] })],

  ["sram-x01-dh-crank", "drivetrain", () => P.crankset({ style: "sram" })],
  ["shimano-saint-crank", "drivetrain", () => P.crankset({ style: "saint" }), { crank_finish: ["#8a8e95", 0.9, 0.3] }],
  ["sram-x-sync-34", "drivetrain", () => P.chainring({ teeth: 34 })],
  ["sram-x-sync-36", "drivetrain", () => P.chainring({ teeth: 36 })],
  ["sram-xg-795", "drivetrain", () => P.cassette({ teeth: [10, 11, 12, 13, 15, 18, 24] })],
  ["shimano-10s-dh", "drivetrain", () => P.cassette({ teeth: [11, 12, 13, 14, 15, 17, 19, 21, 23, 25] })],
  ["sram-x01-dh-rd", "drivetrain", () => P.derailleur({ style: "sram", cage: 0.055 })],
  ["shimano-saint-rd-m820", "drivetrain", () => P.derailleur({ style: "shimano", cage: 0.065 })],
  ["sram-x01-dh-shifter", "drivetrain", () => P.shifter({ style: "sram" })],
  ["shimano-saint-sl-m820", "drivetrain", () => P.shifter({ style: "shimano" })],

  ["shimano-saint-br-m820-caliper", "brakes", () => P.caliper({ style: "shimano" }), { brake_caliper: ["#45484d", 0.7, 0.35] }],
  ["sram-maven-ultimate-caliper", "brakes", () => P.caliper({ style: "maven" })],
  ["sram-code-rsc-caliper", "brakes", () => P.caliper({ style: "code" })],
  ["hope-tech-4-v4-caliper", "brakes", () => P.caliper({ style: "hope" }), { brake_caliper: ["#b6b9be", 0.9, 0.3] }],
  ["shimano-saint-br-m820-lever", "brakes", () => P.lever({ style: "shimano" })],
  ["sram-maven-ultimate-lever", "brakes", () => P.lever({ style: "maven" })],
  ["sram-code-rsc-lever", "brakes", () => P.lever({ style: "sram-code" })],
  ["hope-tech-4-v4-lever", "brakes", () => P.lever({ style: "hope" }), { brake_lever: ["#b6b9be", 0.9, 0.3] }],
  ["sram-hs2", "brakes", () => P.rotor({ style: "hs2" })],
  ["shimano-rt-mt800", "brakes", () => P.rotor({ style: "mt800" })],
  ["hope-floating", "brakes", () => P.rotor({ style: "floating" })],

  ["renthal-fatbar-35", "cockpit", () => P.handlebar({ rise: 0.03 })],
  ["renthal-fatbar-carbon-35", "cockpit", () => P.handlebar({ rise: 0.03 }), { bar_finish: ["#0c0c0c", 0.2, 0.3] }],
  ["renthal-integra-35", "cockpit", () => P.stem({ style: "integra" })],
  ["race-face-atlas-dm", "cockpit", () => P.stem({ style: "atlas" })],
  ["odi-elite-pro", "cockpit", () => P.grip({ pattern: "single" })],
  ["odi-ruffian", "cockpit", () => P.grip({ pattern: "ribs" })],
  ["renthal-traction-lock-on", "cockpit", () => P.grip({ pattern: "waffle" })],

  ["sdg-bel-air-3", "seating", () => P.saddle({ length: 0.275, width: 0.14, nose: 0.03 })],
  ["wtb-volt", "seating", () => P.saddle({ length: 0.28, width: 0.142, nose: 0.036, thick: 0.03 })],
  ["thomson-elite", "seating", () => P.seatpost({ style: "thomson" }), { alloy_dark: ["#a9acb2", 0.9, 0.3] }],
  ["race-face-chester", "seating", () => P.seatpost({ style: "chester" })],

  ["crankbrothers-mallet-dh", "accessories", () => P.pedal({ style: "clip" })],
  ["crankbrothers-stamp-7", "accessories", () => P.pedal({ style: "flat", w: 0.11, l: 0.1 })],
  ["oneup-aluminium-flat", "accessories", () => P.pedal({ style: "flat", w: 0.105, l: 0.1, t: 0.014 })],
  ["e13-lg1-race", "accessories", () => P.chainGuide({ style: "lg1" })],
  ["oneup-v2-chain-guide", "accessories", () => P.chainGuide({ style: "oneup" })],
  ["mudhugger-front", "accessories", () => P.mudguard()],
];

/* ---------------- build + export ---------------- */
const files = {};
const manifest = {
  model: MODEL,
  generator: "scripts/bike-assets/generate.mjs",
  note: "Original procedural geometry — not manufacturer CAD.",
  units: "metres",
  hardPoints: P.HP,
  constants: { shockLength: P.SHOCK_LENGTH, barHalfWidth: P.BAR_HALF },
  assets: {},
};

for (const [id, category, build, override] of ASSETS) {
  // Tyres are the heaviest assets: one file each so only the fitted pair is downloaded
  const file = category === "tyres" ? `tyre-${id}` : category;
  const { meshes, points } = build();
  const group = new THREE.Group();
  group.name = id;
  const matCache = {};
  for (const { name, mat, geo: raw } of meshes) {
    const geo = raw.index ? raw : indexed(raw);
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, (matCache[mat] ||= material(mat, override)));
    mesh.name = `${id}__${name}`;
    mesh.userData = { part: name, zone: mat };
    group.add(mesh);
  }
  group.userData = { assetId: id, category: file };
  (files[file] ||= new THREE.Scene()).add(group);
  manifest.assets[id] = { file: `${file}.glb`, points, meshes: meshes.map((x) => x.name) };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const exporter = new GLTFExporter();
let total = 0;
for (const [file, scene] of Object.entries(files)) {
  const glb = await exporter.parseAsync(scene, { binary: true });
  fs.writeFileSync(path.join(OUT_DIR, `${file}.glb`), Buffer.from(glb));
  total += glb.byteLength;
  console.log(`${file}.glb`.padEnd(18), `${(glb.byteLength / 1024).toFixed(0)} KB`, `${scene.children.length} assets`);
}
fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`\n${ASSETS.length} assets · ${(total / 1024 / 1024).toFixed(2)} MB → ${path.relative(ROOT, OUT_DIR)}`);
