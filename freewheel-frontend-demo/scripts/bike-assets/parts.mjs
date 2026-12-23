/* =================================================================
   FWF TECHNICAL HUB — MODULAR DOWNHILL BIKE PARTS

   Original, technically plausible geometry for a modern high-pivot
   downhill bicycle, inspired by the general layout of the category.
   It is NOT manufacturer CAD and does not reproduce any brand's exact
   frame geometry. Units: metres. X forward, Y up, Z = drive side.

   Every builder returns { meshes: [{ name, mat, geo }], points: {...} }
   where `points` are the part's own attachment points in its local space.
================================================================= */
import * as THREE from "three";
import {
  V3, tube, cone, sphere, box, zcyl, revolveZ, extrude, curveTube, torusZ,
  orientedBox, merge, rot2, toothedShape, pitchRadius,
} from "./geometry.mjs";

/* ---------------- frame hard points (global) ---------------- */
const HEAD_ANGLE = THREE.MathUtils.degToRad(63);
const U = [-Math.cos(HEAD_ANGLE), Math.sin(HEAD_ANGLE)];
const along = (p, d) => [p[0] + U[0] * d, p[1] + U[1] * d];

export const HP = {
  frontAxle: [0.64, 0.385],
  rearAxle: [-0.645, 0.385],
  bb: [-0.1, 0.35],
  headTilt: Math.PI / 2 - HEAD_ANGLE,
  htBottom: along([0.64, 0.385], 0.585),
  htTop: along([0.64, 0.385], 0.7),
  seatBase: [-0.11, 0.39],
  seatTop: [-0.29, 0.86],
  mainPivot: [-0.19, 0.6],
  stayTop: [-0.4, 0.72],
  rockerPivot: [-0.247, 0.745],
  shockFront: [0.05, 0.68],
  shockRear: [-0.19, 0.77],
  linkEnd: [-0.3, 0.79],
  dtMount: [0.05, 0.525],
};
HP.seatAngle = Math.atan2(HP.seatBase[0] - HP.seatTop[0], HP.seatTop[1] - HP.seatBase[1]);
HP.frontCaliperAngle = THREE.MathUtils.degToRad(125);
HP.rearCaliperAngle = Math.atan2(HP.stayTop[1] - HP.rearAxle[1], HP.stayTop[0] - HP.rearAxle[0]);

const out = (meshes, points = {}) => ({ meshes, points });
const m = (name, mat, geo) => ({ name, mat, geo });

/* ================================================================
   FRAME (front triangle + rear triangle + rocker + idler)
================================================================ */
export function frame() {
  const { htBottom, htTop, bb, seatBase, seatTop, mainPivot: MP, stayTop: ST, rearAxle: RA,
    rockerPivot: RP, shockRear: SR, linkEnd: LE, shockFront: SF, dtMount } = HP;

  const dtA = along(htBottom, 0.015);
  const dtB = [bb[0] + 0.04, bb[1] + 0.05];
  const ttA = along(htTop, -0.02);
  const ttB = [-0.255, 0.765];

  const front = merge([
    tube([...htBottom, 0], [...htTop, 0], 0.036, 0.036, 24),
    sphere([...along(htBottom, -0.005), 0], 0.036),
    tube([...dtA, 0], [...dtB, 0], 0.03, 0.037, 24),
    tube([...ttA, 0], [...ttB, 0], 0.021, 0.026, 20),
    tube([...seatBase, 0], [...seatTop, 0], 0.024, 0.024, 20),
    tube([...dtMount, 0], [...SF, 0], 0.014, 0.022),
    tube([bb[0] + 0.02, bb[1] + 0.02, 0], [...MP, 0], 0.03, 0.04, 20),
    zcyl(0.03, 0.083, [...bb, 0]),
    zcyl(0.034, 0.11, [...MP, 0]),
    tube([0.05, 0.72, 0], [-0.07, 0.66, 0], 0.01, 0.012), // gusset top-tube / strut
  ]);

  const stays = [-1, 1].flatMap((s) => [
    tube([MP[0], MP[1], s * 0.045], [RA[0] + 0.01, RA[1] + 0.005, s * 0.068], 0.022, 0.014, 18),
    tube([RA[0] + 0.01, RA[1] + 0.01, s * 0.064], [ST[0], ST[1], s * 0.05], 0.017, 0.012, 18),
    tube([ST[0], ST[1], s * 0.05], [MP[0] - 0.01, MP[1] + 0.02, s * 0.045], 0.016, 0.012, 18),
    zcyl(0.026, 0.012, [RA[0], RA[1], s * 0.073]),
  ]);
  const rear = merge([
    ...stays,
    tube([-0.33, 0.6, -0.055], [-0.33, 0.6, 0.055], 0.012, 0.012), // stay bridge
    tube([ST[0], ST[1], -0.05], [ST[0], ST[1], 0.05], 0.012, 0.012),
  ]);

  const rocker = merge(
    [-1, 1].flatMap((s) => [
      tube([RP[0], RP[1], s * 0.028], [SR[0], SR[1], s * 0.028], 0.012, 0.006),
      tube([SR[0], SR[1], s * 0.028], [LE[0], LE[1], s * 0.028], 0.012, 0.006),
      tube([LE[0], LE[1], s * 0.028], [RP[0], RP[1], s * 0.028], 0.012, 0.006),
    ])
  );

  const link = merge([-1, 1].map((s) => tube([LE[0], LE[1], s * 0.04], [ST[0], ST[1], s * 0.04], 0.01, 0.006)));

  const hardware = merge([
    ...[MP, RP, SR, LE, ST, SF].map((p) => zcyl(0.011, 0.13, [p[0], p[1], 0], 16)),
    zcyl(0.01, 0.16, [RA[0], RA[1], 0], 16), // rear axle
  ]);

  // High-pivot idler pulley on the drive side
  const idler = merge([
    extrude(toothedShape(16, pitchRadius(16), 0.008), 0.006, 0.062),
    zcyl(0.024, 0.006, [0, 0, 0.069], 24, 0.01),
  ]);
  idler.translate(MP[0] + 0.012, MP[1] + 0.015, 0);

  // Down-tube decal bands (visibility/colour driven by the Graphics option)
  const ang = Math.atan2(dtA[1] - dtB[1], dtA[0] - dtB[0]);
  const mid = [(dtA[0] + dtB[0]) / 2, (dtA[1] + dtB[1]) / 2];
  const decal = merge([-1, 1].map((s) => box(0.3, 0.022, 0.0012, [mid[0], mid[1], s * 0.0375], ang)));

  return out(
    [
      m("Frame_FrontTriangle", "paint_frame", front),
      m("Frame_RearTriangle", "paint_frame", rear),
      m("Frame_Rocker", "paint_frame", rocker),
      m("Frame_Link", "anodised_black", link),
      m("Frame_PivotHardware", "alloy_dark", hardware),
      m("Frame_Idler", "anodised_black", idler),
      m("Frame_Decals", "decal", decal),
    ],
    { idler: [MP[0] + 0.012, MP[1] + 0.015, 0.062] }
  );
}

/* ================================================================
   FRONT FORK (local: axle at origin, +Y = steering axis)
================================================================ */
export function fork({ stanchR, legZ, lowerR, crownH = 0.03, style = "fox" }) {
  const legs = [-legZ, legZ];
  const stanchions = merge(legs.map((z) => tube([0, 0.3, z], [0, 0.75, z], stanchR, stanchR, 24)));
  const seals = merge(legs.map((z) => tube([0, 0.325, z], [0, 0.345, z], lowerR + 0.002, lowerR + 0.002, 24)));
  const lowers = merge([
    ...legs.map((z) => cone([0, -0.015, z], [0, 0.33, z], lowerR * 0.78, lowerR, 24)),
    ...legs.map((z) => box(0.04, 0.035, 0.022, [0, -0.005, z])),
    box(0.03, 0.05, 0.014, [-0.032, 0.07, -legZ - 0.004]), // post mount
  ]);

  const crownW = legZ * 2 + 0.06;
  const crowns =
    style === "rockshox"
      ? merge([
          box(0.05, crownH + 0.006, crownW, [0, 0.718, 0]),
          box(0.058, crownH + 0.01, crownW, [0, 0.565, 0]),
          ...legs.map((z) => zcyl(stanchR + 0.009, 0.03, [0, 0.718, z], 24)),
        ])
      : style === "ohlins"
        ? merge([
            box(0.062, crownH, crownW, [0, 0.718, 0]),
            box(0.07, crownH + 0.012, crownW, [0, 0.565, 0]),
            ...legs.map((z) => cone([0, 0.75, z], [0, 0.765, z], stanchR, stanchR * 0.85)),
          ])
        : merge([
            box(0.066, crownH, crownW, [0.004, 0.718, 0]),
            box(0.072, crownH + 0.008, crownW, [0.004, 0.565, 0]),
            ...legs.map((z) => sphere([0.004, 0.718, z], stanchR + 0.008)),
          ]);
  const steerer = tube([0, 0.55, 0], [0, 0.735, 0], 0.0143, 0.0143);
  const axle = merge([zcyl(0.011, legZ * 2 + 0.035, [0, 0, 0], 20), ...(style === "rockshox" ? legs.map((z) => zcyl(0.02, 0.006, [0, 0, z * 1.16], 24)) : [])]);
  const caps = merge(legs.map((z) => tube([0, 0.75, z], [0, 0.756, z], stanchR * 0.8, stanchR * 0.8)));

  return out(
    [
      m("Fork_Stanchions", "fork_stanchion", stanchions),
      m("Fork_Lowers", "fork_lowers", lowers),
      m("Fork_Seals", "rubber", seals),
      m("Fork_Crowns", "fork_crown", crowns),
      m("Fork_Steerer", "alloy", steerer),
      m("Fork_Axle", "alloy_dark", axle),
      m("Fork_TopCaps", style === "ohlins" ? "accent_gold" : "alloy_dark", caps),
    ],
    { steererTop: [0, 0.735, 0], legZ }
  );
}

/* ================================================================
   REAR SHOCK (local: front eye at origin, +Y towards rear eye)
================================================================ */
export const SHOCK_LENGTH = Math.hypot(HP.shockRear[0] - HP.shockFront[0], HP.shockRear[1] - HP.shockFront[1]);

export function shock({ spring = "coil", reservoir = "piggy", bodyR = 0.02 }) {
  const L = SHOCK_LENGTH;
  const eyes = merge([zcyl(0.013, 0.03, [0, 0, 0]), zcyl(0.013, 0.03, [0, L, 0])]);
  const body = merge([
    tube([0, 0.012, 0], [0, L * 0.56, 0], bodyR, bodyR, 24),
    box(0.03, 0.02, 0.03, [0, 0.015, 0]),
    ...(reservoir === "piggy" ? [tube([bodyR + 0.015, L * 0.36, 0], [bodyR + 0.015, L * 0.62, 0], 0.014, 0.014), box(0.03, 0.02, 0.02, [bodyR / 2 + 0.007, L * 0.42, 0])] : []),
    ...(reservoir === "side" ? [tube([0.0, L * 0.34, bodyR + 0.016], [0.0, L * 0.6, bodyR + 0.016], 0.013, 0.013), box(0.02, 0.02, 0.03, [0, L * 0.4, bodyR / 2 + 0.008])] : []),
    box(0.034, 0.016, 0.034, [0, L - 0.015, 0]),
  ]);
  const shaft = tube([0, L * 0.5, 0], [0, L - 0.02, 0], 0.008, 0.008);

  const meshes = [
    m("Shock_Eyes", "alloy_dark", eyes),
    m("Shock_Body", "shock_body", body),
    m("Shock_Shaft", "chrome", shaft),
  ];

  if (spring === "coil") {
    const pts = [];
    const turns = 8;
    const y0 = L * 0.2;
    const y1 = L * 0.86;
    for (let i = 0; i <= turns * 24; i++) {
      const t = i / (turns * 24);
      const a = t * turns * Math.PI * 2;
      pts.push(V3(Math.cos(a) * 0.031, y0 + (y1 - y0) * t, Math.sin(a) * 0.031));
    }
    meshes.push(m("Shock_Spring", "shock_spring", merge([curveTube(pts, 0.0055, false, 260, 8), tube([0, y1 + 0.002, 0], [0, y1 + 0.008, 0], 0.037, 0.037, 24)])));
  } else {
    meshes.push(m("Shock_AirCan", "shock_can", merge([tube([0, L * 0.28, 0], [0, L * 0.8, 0], 0.033, 0.033, 28), tube([0, L * 0.8, 0], [0, L * 0.84, 0], 0.028, 0.028)])));
  }
  return out(meshes, { length: L });
}

/* ================================================================
   WHEELS — rims, hubs, spokes, tyres (local: axle at origin, wheel in XY)
================================================================ */
const BSD_R = 0.311; // 29" bead-seat radius
export function rim({ depth = 0.024, width = 0.0155, carbon = false }) {
  const inner = BSD_R - depth;
  const profile = carbon
    ? [[inner + 0.004, -width * 0.5], [BSD_R - 0.006, -width], [BSD_R + 0.002, -width - 0.001], [BSD_R + 0.002, width + 0.001], [BSD_R - 0.006, width], [inner + 0.004, width * 0.5], [inner, 0], [inner + 0.004, -width * 0.5]]
    : [[inner, -width * 0.75], [BSD_R - 0.003, -width], [BSD_R + 0.003, -width - 0.0015], [BSD_R + 0.003, width + 0.0015], [BSD_R - 0.003, width], [inner, width * 0.75], [inner - 0.002, 0], [inner, -width * 0.75]];
  return out([m("Rim", "rim", revolveZ(profile, 96))], { erd: inner });
}

export function hub({ rear = false, flangeR = 0.028, bodyR = 0.018 }) {
  const w = rear ? 0.0785 : 0.055;
  const fl = rear ? 0.046 : 0.036;
  const p = [[0.009, -w], [0.016, -w], [0.016, -fl - 0.006], [flangeR, -fl - 0.002], [flangeR, -fl + 0.002], [bodyR, -fl + 0.006], [bodyR, fl - 0.006], [flangeR, fl - 0.002], [flangeR, fl + 0.002], [0.016, fl + 0.006], [0.016, w], [0.009, w]];
  const meshes = [m(rear ? "Hub_Rear" : "Hub_Front", "hub", revolveZ(p, 48))];
  if (rear) meshes.push(m("Hub_Freehub", "alloy_dark", zcyl(0.0175, 0.034, [0, 0, 0.045])));
  return out(meshes);
}

export function spokes({ count = 32, erd = BSD_R - 0.024 }) {
  const geos = [];
  for (let i = 0; i < count; i++) {
    const phi = (i / count) * Math.PI * 2;
    const side = i % 2 ? 1 : -1;
    const cross = (i % 4 < 2 ? 1 : -1) * 0.42;
    geos.push(
      tube(
        [Math.cos(phi) * 0.027, Math.sin(phi) * 0.027, side * 0.034],
        [Math.cos(phi + cross) * (erd + 0.002), Math.sin(phi + cross) * (erd + 0.002), side * 0.003],
        0.0009,
        0.0009,
        5
      )
    );
  }
  return out([m("Spokes", "spoke", merge(geos))]);
}

/* Tyre: carcass + generated tread pattern. rows: [{ beta (deg), w, d, h, n, offset }] */
export function tyre({ section = 0.032, rows }) {
  const Rc = 0.38 - section;
  const carcass = torusZ(Rc, section, [0, 0, 0], Math.PI * 2, 0, 28, 128);
  const knobs = [];
  for (const row of rows) {
    for (const sign of row.beta === 0 ? [1] : [-1, 1]) {
      const beta = THREE.MathUtils.degToRad(row.beta * sign);
      for (let i = 0; i < row.n; i++) {
        const phi = ((i + (row.offset || 0)) / row.n) * Math.PI * 2;
        const n = V3(Math.cos(phi) * Math.cos(beta), Math.sin(phi) * Math.cos(beta), Math.sin(beta));
        const t = V3(-Math.sin(phi), Math.cos(phi), 0);
        const b = new THREE.Vector3().crossVectors(t, n).normalize();
        const p = V3(Math.cos(phi) * (Rc + section * Math.cos(beta)), Math.sin(phi) * (Rc + section * Math.cos(beta)), section * Math.sin(beta));
        knobs.push(orientedBox(row.w, row.h, row.d, p.addScaledVector(n, -0.0008), t, n, b));
      }
    }
  }
  return out([m("Tyre_Carcass", "tyre_rubber", carcass), m("Tyre_Tread", "tyre_rubber", merge(knobs))]);
}

/* ================================================================
   DRIVETRAIN
================================================================ */
const CRANK_ANGLE = THREE.MathUtils.degToRad(-32);
const CRANK_LEN = 0.165;

export function crankset({ style = "sram" }) {
  const tipR = rot2([CRANK_LEN, 0], CRANK_ANGLE);
  const tipL = [-tipR[0], -tipR[1]];
  const arm = (tip, z) =>
    style === "sram"
      ? merge([cone([0, 0, z], [tip[0], tip[1], z], 0.019, 0.012, 6), sphere([tip[0], tip[1], z], 0.013, 10)])
      : merge([tube([0, 0, z], [tip[0], tip[1], z], 0.013, 0.009, 10), zcyl(0.016, 0.02, [tip[0], tip[1], z], 20), zcyl(0.024, 0.02, [0, 0, z], 24)]);
  const arms = merge([arm(tipR, 0.074), arm(tipL, -0.074)]);
  const spindle = zcyl(0.0145, 0.16, [0, 0, 0], 20);
  const cups = merge([zcyl(0.021, 0.012, [0, 0, 0.048], 24), zcyl(0.021, 0.012, [0, 0, -0.048], 24)]);
  return out(
    [m("Crankset_Arms", "crank_finish", arms), m("Crankset_Spindle", "alloy_dark", spindle), m("Crankset_BBCups", "anodised_black", cups)],
    { pedalR: [tipR[0], tipR[1], 0.085], pedalL: [tipL[0], tipL[1], -0.085] }
  );
}

export function chainring({ teeth }) {
  const r = pitchRadius(teeth);
  return out(
    [
      m("Chainring", "drivetrain_black", extrude(toothedShape(teeth, r, r - 0.016), 0.003, 0.055)),
      m("Chainring_Mount", "alloy_dark", zcyl(r - 0.014, 0.004, [0, 0, 0.058], 32, 0.024)),
    ],
    { radius: r }
  );
}

export function cassette({ teeth }) {
  const geos = teeth
    .slice()
    .sort((a, b) => b - a)
    .map((t, i) => extrude(toothedShape(t, pitchRadius(t), 0.017, 0.003), 0.0018, 0.024 + i * 0.0039));
  return out([m("Cassette", "drivetrain_steel", merge(geos))], { maxR: pitchRadius(Math.max(...teeth)), minR: pitchRadius(Math.min(...teeth)) });
}

export function derailleur({ style = "sram", cage = 0.06 }) {
  const up = [0.004, -0.06, 0.058];
  const low = [0.012, -0.06 - cage, 0.058];
  const body = merge([
    box(0.026, 0.04, 0.02, [0.012, -0.022, 0.07], 0.5),
    box(0.04, 0.02, 0.016, [0.02, -0.045, 0.072], style === "sram" ? -0.2 : -0.35),
    zcyl(0.014, 0.022, [0.005, -0.005, 0.07], 20),
  ]);
  const cageGeo = merge([
    box(0.018, cage + 0.03, 0.003, [(up[0] + low[0]) / 2, (up[1] + low[1]) / 2, 0.066]),
    box(0.018, cage + 0.03, 0.003, [(up[0] + low[0]) / 2, (up[1] + low[1]) / 2, 0.05]),
  ]);
  const jockeys = merge([
    extrude(toothedShape(12, pitchRadius(12), 0.004, 0.0025), 0.004, up[2]).translate(up[0], up[1], 0),
    extrude(toothedShape(12, pitchRadius(12), 0.004, 0.0025), 0.004, low[2]).translate(low[0], low[1], 0),
  ]);
  return out(
    [m("Derailleur_Body", style === "sram" ? "anodised_black" : "alloy_dark", body), m("Derailleur_Cage", "alloy", cageGeo), m("Derailleur_Jockeys", "drivetrain_black", jockeys)],
    { upperJockey: up, lowerJockey: low }
  );
}

export function shifter({ style = "sram" }) {
  return out([
    m(
      "Shifter",
      "anodised_black",
      merge([
        torusZ(0.018, 0.004, [0, 0, 0]),
        box(0.045, 0.024, 0.022, [0.0, -0.025, 0.0], -0.3),
        box(0.035, 0.008, 0.012, [0.03, -0.036, 0.008], style === "sram" ? -0.1 : 0.25),
      ])
    ),
  ]);
}

/* ================================================================
   BRAKES
================================================================ */
export function caliper({ style = "shimano" }) {
  const w = style === "maven" ? 0.085 : style === "hope" ? 0.074 : 0.078;
  const h = style === "maven" ? 0.042 : 0.036;
  const body = merge([
    box(w, h, 0.016, [0, -0.004, 0.0145]),
    box(w, h, 0.016, [0, -0.004, -0.0145]),
    box(w * 0.92, 0.012, 0.045, [0, h / 2 - 0.004, 0]),
    ...(style === "shimano" ? [0, 1, 2, 3, 4].map((i) => box(0.003, 0.012, 0.045, [-w / 2 + 0.012 + i * 0.013, h / 2 + 0.006, 0])) : []),
    ...(style === "hope" ? [zcyl(0.017, 0.006, [-0.018, -0.004, 0.024], 24), zcyl(0.017, 0.006, [0.018, -0.004, 0.024], 24)] : []),
  ]);
  const mount = box(0.06, 0.012, 0.012, [0, h / 2 + 0.012, -0.018]);
  return out([m("Caliper_Body", "brake_caliper", body), m("Caliper_Mount", "alloy_dark", mount)]);
}

export function lever({ style = "shimano" }) {
  const reach = style === "hope" ? 0.088 : 0.095;
  return out([
    m(
      "Lever",
      "brake_lever",
      merge([
        torusZ(0.019, 0.005, [0, 0, 0]),
        box(0.045, 0.026, 0.028, [0.0, 0.006, 0.034], 0, 0),
        tube([0.012, 0.0, 0.05], [0.04, -0.012, 0.05 + reach], 0.006, 0.0035, 10),
        ...(style === "sram-code" ? [zcyl(0.01, 0.022, [0.02, 0.02, 0.03], 16)] : []),
      ])
    ),
  ]);
}

/* Rotor at 200 mm nominal (scaled to size at runtime) */
export function rotor({ style = "hs2" }) {
  const R = 0.1;
  const disc = new THREE.Shape();
  disc.absarc(0, 0, R, 0, Math.PI * 2, false);
  const inner = new THREE.Path();
  inner.absarc(0, 0, R - 0.017, 0, Math.PI * 2, true);
  disc.holes.push(inner);
  // braking-track holes
  const holes = style === "mt800" ? 18 : 24;
  for (let i = 0; i < holes; i++) {
    const a = (i / holes) * Math.PI * 2;
    const h = new THREE.Path();
    h.absarc(Math.cos(a) * (R - 0.0085), Math.sin(a) * (R - 0.0085), 0.0022, 0, Math.PI * 2, true);
    disc.holes.push(h);
  }
  const ring = extrude(disc, style === "hs2" ? 0.002 : 0.0018, 0);
  const spokeCount = style === "mt800" ? 5 : 6;
  const arms = [];
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * Math.PI * 2;
    const a2 = a + (style === "hs2" ? 0.35 : 0.1);
    arms.push(tube([Math.cos(a) * 0.028, Math.sin(a) * 0.028, 0], [Math.cos(a2) * (R - 0.015), Math.sin(a2) * (R - 0.015), 0], 0.0055, 0.0011, 6));
  }
  const carrier = merge([...arms, zcyl(0.032, style === "mt800" ? 0.004 : 0.002, [0, 0, 0], 32, 0.021)]);
  const meshes = [m("Rotor_Track", "rotor_steel", ring), m("Rotor_Carrier", style === "hs2" ? "rotor_steel" : style === "mt800" ? "anodised_black" : "alloy", carrier)];
  if (style === "floating") {
    const rivets = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      rivets.push(zcyl(0.003, 0.005, [Math.cos(a) * (R - 0.016), Math.sin(a) * (R - 0.016), 0], 10));
    }
    meshes.push(m("Rotor_Rivets", "alloy", merge(rivets)));
  }
  return out(meshes);
}

/* ================================================================
   COCKPIT (local: bar clamp centre at origin)
================================================================ */
export const BAR_HALF = 0.4;
export function handlebar({ rise = 0.03 }) {
  const side = (s) => [[0, 0, s * 0.05], [-0.002, rise * 0.25, s * 0.13], [-0.012, rise * 0.85, s * 0.24], [-0.02, rise, s * 0.33], [-0.025, rise, s * BAR_HALF]];
  const pts = [...side(-1).reverse(), ...side(1)];
  return out(
    [m("Handlebar", "bar_finish", merge([curveTube(pts, 0.0112, false, 120, 14), cone([0, 0, -0.07], [0, 0, 0.07], 0.0175, 0.0175, 24), cone([0, 0, 0.07], [-0.002, 0.004, 0.13], 0.0175, 0.0113, 24), cone([0, 0, -0.07], [-0.002, 0.004, -0.13], 0.0175, 0.0113, 24)]))],
    { end: [-0.025, rise, BAR_HALF] }
  );
}

export function stem({ reach = 0.05, style = "integra" }) {
  const clamp = [reach * 0.82, 0.03, 0];
  const body =
    style === "integra"
      ? merge([box(0.06, 0.018, 0.058, [reach * 0.35, 0.012, 0], 0.25), zcyl(0.024, 0.052, clamp, 28), ...[-1, 1].map((s) => box(0.04, 0.012, 0.012, [0, 0.012, s * 0.032]))])
      : merge([box(0.066, 0.024, 0.064, [reach * 0.35, 0.014, 0], 0.3), zcyl(0.026, 0.056, clamp, 6), ...[-1, 1].map((s) => box(0.046, 0.016, 0.014, [0, 0.012, s * 0.034]))]);
  const bolts = merge([-1, 1].flatMap((s) => [zcyl(0.004, 0.06, [clamp[0] + 0.022, clamp[1] + s * 0.012, 0], 8)]));
  return out([m("Stem", style === "integra" ? "anodised_black" : "alloy_dark", body), m("Stem_Bolts", "alloy", bolts)], { barClamp: clamp });
}

/* Grip, right side: outer end at origin, runs inward along -Z */
export function grip({ pattern = "ribs" }) {
  const L = 0.13;
  const core = tube([0, 0, -0.008], [0, 0, -L + 0.008], 0.0158, 0.0158, 20);
  const tex = [];
  const n = pattern === "waffle" ? 16 : pattern === "ribs" ? 22 : 12;
  for (let i = 0; i < n; i++) {
    const z = -0.014 - (i / (n - 1)) * (L - 0.03);
    tex.push(zcyl(0.0168, pattern === "ribs" ? 0.0018 : 0.004, [0, 0, z], 20));
  }
  const collars = merge([zcyl(0.0175, 0.007, [0, 0, -0.004], 24), ...(pattern !== "single" ? [zcyl(0.0175, 0.007, [0, 0, -L + 0.004], 24)] : [])]);
  return out([m("Grip", "grip_rubber", merge([core, ...tex])), m("Grip_Collars", "anodised_black", collars)]);
}

/* ================================================================
   SEATING
================================================================ */
export function saddle({ length = 0.275, width = 0.142, nose = 0.032, thick = 0.026 }) {
  const s = new THREE.Shape();
  const L = length / 2;
  s.moveTo(L, 0);
  s.bezierCurveTo(L, nose, L * 0.2, nose, -L * 0.25, width * 0.44);
  s.bezierCurveTo(-L * 0.7, width / 2, -L, width * 0.48, -L, 0);
  s.bezierCurveTo(-L, -width * 0.48, -L * 0.7, -width / 2, -L * 0.25, -width * 0.44);
  s.bezierCurveTo(L * 0.2, -nose, L, -nose, L, 0);
  const shell = new THREE.ExtrudeGeometry(s, { depth: thick * 0.5, bevelEnabled: true, bevelThickness: thick * 0.35, bevelSize: 0.01, bevelSegments: 4, curveSegments: 28 });
  shell.rotateX(-Math.PI / 2);
  shell.translate(0, 0.03, 0);
  const rails = merge([-1, 1].map((sd) => curveTube([[L * 0.8, 0.036, 0], [L * 0.45, 0.004, sd * 0.02], [-L * 0.5, 0.004, sd * 0.022], [-L * 0.85, 0.034, sd * 0.03]], 0.0035, false, 30, 6)));
  return out([m("Saddle_Shell", "saddle_cover", shell), m("Saddle_Rails", "alloy_dark", rails)]);
}

export function seatpost({ style = "thomson", r = 0.0158 }) {
  const post = tube([0, -0.12, 0], [0, 0.085, 0], r, r, 24);
  const head =
    style === "thomson"
      ? merge([box(0.05, 0.016, 0.04, [0, 0.098, 0]), box(0.03, 0.008, 0.05, [0, 0.11, 0])])
      : merge([box(0.06, 0.02, 0.036, [0, 0.098, 0]), zcyl(0.006, 0.05, [0, 0.108, 0], 10)]);
  return out([m("Seatpost", "alloy_dark", post), m("Seatpost_Clamp", "anodised_black", head)], { saddleClamp: [0, 0.112, 0] });
}

/* ================================================================
   ACCESSORIES
================================================================ */
/* Right pedal: spindle along +Z from the crank */
export function pedal({ style = "flat", w = 0.105, l = 0.1, t = 0.017 }) {
  const body =
    style === "clip"
      ? merge([box(l * 0.82, t, 0.08, [0, 0, 0.055]), zcyl(0.014, 0.05, [0, 0, 0.055], 16), box(0.02, t + 0.006, 0.06, [0, 0, 0.055])])
      : merge([box(l, t, w, [0, 0, w / 2 + 0.012]).translate(0, 0, 0), box(l * 0.6, t * 0.7, 0.02, [0, 0, w / 2 + 0.012])]);
  const pins = [];
  if (style !== "clip") {
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) for (const sy of [-1, 1]) pins.push(tube([sx * (l / 2 - 0.006), sy * t * 0.5, 0.018 + i * (w - 0.012) / 4], [sx * (l / 2 - 0.006), sy * (t * 0.5 + 0.004), 0.018 + i * (w - 0.012) / 4], 0.0015, 0.0015, 6));
  }
  const spindle = tube([0, 0, 0], [0, 0, 0.02], 0.0065, 0.0065, 12);
  const meshes = [m("Pedal_Body", "pedal_body", body), m("Pedal_Spindle", "chrome", spindle)];
  if (pins.length) meshes.push(m("Pedal_Pins", "alloy", merge(pins)));
  return out(meshes);
}

/* Chain guide on ISCG-05 (local: BB centre) */
export function chainGuide({ style = "lg1", ringR = pitchRadius(36) }) {
  const top = merge([box(0.05, 0.022, 0.024, [-0.05, ringR + 0.006, 0.055], 0.45), box(0.06, 0.012, 0.008, [-0.03, ringR - 0.01, 0.07], 0.4)]);
  const backplate = merge([zcyl(0.06, 0.004, [0, 0, 0.044], 32, 0.03)]);
  const meshes = [m("ChainGuide_Top", "anodised_black", top), m("ChainGuide_Backplate", "alloy_dark", backplate)];
  if (style === "lg1") meshes.push(m("ChainGuide_BashGuard", "anodised_black", torusZ(ringR + 0.017, 0.006, [0, 0, 0.068], Math.PI * 0.85, Math.PI * 1.05, 10, 40)));
  else meshes.push(m("ChainGuide_LowerSlider", "anodised_black", box(0.03, 0.014, 0.02, [0.012, -ringR - 0.006, 0.058], 0.2)));
  return out(meshes);
}

/* Front mudguard (fork local space) */
export function mudguard() {
  const g = torusZ(0.405, 0.007, [0, 0, 0], THREE.MathUtils.degToRad(80), THREE.MathUtils.degToRad(43), 8, 40);
  g.scale(1, 1, 5);
  return out([m("Mudguard", "plastic_black", g)]);
}
