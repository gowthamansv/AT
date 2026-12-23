/* =================================================================
   ATTACHMENT SYSTEM
   Turns a configuration into exact part placements using the frame's
   hard points and each part's own attachment points (from manifest.json).
   Replacing a part never moves the others: a new stem moves the bar,
   a new bar width moves grips/levers, a new rotor size moves calipers.
================================================================= */
import { findOption } from "../data/componentCatalogue";

const rot = (a, [x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
const ROTOR_Z = -0.066;
const MX_SCALE = 0.939; // 27.5" / 29" wheel diameter ratio

/* Point on the handlebar centre-line at |z| (bar local, unscaled) */
function barPoint(zAbs, rise) {
  const pts = [[0, 0, 0], [0.05, 0, 0], [0.13, -0.002, rise * 0.25], [0.24, -0.012, rise * 0.85], [0.33, -0.02, rise], [0.4, -0.025, rise]];
  for (let i = 1; i < pts.length; i++) {
    if (zAbs <= pts[i][0]) {
      const [z0, x0, y0] = pts[i - 1];
      const [z1, x1, y1] = pts[i];
      const t = (zAbs - z0) / (z1 - z0);
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
  }
  return [pts[5][1], pts[5][2]];
}

export function computePlacements(manifest, selections) {
  const hp = manifest.hardPoints;
  const A = manifest.assets;
  const sel = (g) => selections[g];
  const opt = (g) => (sel(g) ? findOption(g, sel(g).optionId) : null);
  const assetOf = (g) => opt(g)?.asset || null;
  const parts = [];
  const add = (slot, key, assetId, pos, rotZ = 0, scale = [1, 1, 1]) => {
    if (assetId && A[assetId]) parts.push({ slot, key, assetId, pos: [pos[0], pos[1], pos[2] ?? 0], rotZ, scale });
  };

  const fa = hp.frontAxle;
  const ra = hp.rearAxle;
  const bb = hp.bb;

  /* Frame */
  add("frame", "frame", assetOf("frame"), [0, 0, 0]);

  /* Fork → stem → handlebar → grips / levers / shifter */
  const fork = assetOf("fork");
  add("suspension", "fork", fork, fa, hp.headTilt);
  const steererTop = A[fork]?.points.steererTop || [0, 0.735];
  const stemPos = add2(fa, rot(hp.headTilt, steererTop));
  const stem = assetOf("stem");
  add("cockpit", "stem", stem, stemPos, hp.headTilt);
  const barPos = add2(stemPos, rot(hp.headTilt, A[stem]?.points.barClamp || [0.041, 0.03]));
  const bar = assetOf("handlebar");
  const width = parseInt(sel("handlebar")?.variants?.width, 10) || 800;
  const ws = width / 800;
  const rise = A[bar]?.points.end?.[1] ?? 0.03;
  add("cockpit", "handlebar", bar, barPos, 0, [1, 1, ws]);
  const half = (width / 1000) / 2;
  const onBar = (zw) => {
    const [x, y] = barPoint(Math.abs(zw) / ws, rise);
    return [barPos[0] + x, barPos[1] + y, zw];
  };
  const grip = assetOf("grips");
  add("cockpit", "gripR", grip, onBar(half), 0);
  add("cockpit", "gripL", grip, onBar(-half), 0, [1, 1, -1]);
  const lever = assetOf("levers");
  add("brakes", "leverR", lever, onBar(half - 0.165), 0);
  add("brakes", "leverL", lever, onBar(-(half - 0.165)), 0, [1, 1, -1]);
  add("drivetrain", "shifter", assetOf("shifter"), onBar(half - 0.205), 0);
  const mud = assetOf("mudguard");
  add("accessories", "mudguard", mud, fa, hp.headTilt);

  /* Rear shock between frame mounts */
  const sf = hp.shockFront;
  const sr = hp.shockRear;
  add("suspension", "shock", assetOf("shock"), sf, Math.atan2(sr[1] - sf[1], sr[0] - sf[0]) - Math.PI / 2);

  /* Seatpost → saddle */
  const post = assetOf("seatpost");
  add("seating", "seatpost", post, hp.seatTop, hp.seatAngle);
  const clamp = A[post]?.points.saddleClamp || [0, 0.112];
  add("seating", "saddle", assetOf("saddle"), add2(hp.seatTop, rot(hp.seatAngle, clamp)), 0);

  /* Crankset, chainring, pedals, chain guide */
  const crank = assetOf("crankset");
  add("crankset", "crankset", crank, bb);
  add("drivetrain", "chainring", assetOf("chainring"), bb);
  const pedal = assetOf("pedals");
  if (A[crank]) {
    const pr = A[crank].points.pedalR;
    const pl = A[crank].points.pedalL;
    add("accessories", "pedalR", pedal, [bb[0] + pr[0], bb[1] + pr[1], pr[2]]);
    add("accessories", "pedalL", pedal, [bb[0] + pl[0], bb[1] + pl[1], pl[2]], 0, [1, 1, -1]);
  }
  add("accessories", "chainguide", assetOf("chainguide"), bb);

  /* Wheels */
  const mx = sel("rims")?.variants?.wheelSize?.includes("27.5");
  const rs = mx ? MX_SCALE : 1;
  const rim = assetOf("rims");
  const spokes = assetOf("spokes");
  const hubs = opt("hubs")?.assets || {};
  add("wheels", "rimF", rim, fa);
  add("wheels", "spokesF", spokes, fa);
  add("wheels", "tyreF", assetOf("tyreFront"), fa);
  add("wheels", "hubF", hubs.front, fa);
  add("wheels", "rimR", rim, ra, 0, [rs, rs, 1]);
  add("wheels", "spokesR", spokes, ra, 0, [rs, rs, 1]);
  add("wheels", "tyreR", assetOf("tyreRear"), ra, 0, [rs, rs, 1]);
  add("wheels", "hubR", hubs.rear, ra);
  add("drivetrain", "cassette", assetOf("cassette"), ra);
  add("drivetrain", "derailleur", assetOf("derailleur"), ra);

  /* Brakes: rotor size drives rotor scale and caliper position */
  for (const [pos, axle, angle] of [["front", fa, hp.frontCaliperAngle], ["rear", ra, hp.rearCaliperAngle]]) {
    const size = parseInt(sel(`${pos}Rotor`)?.variants?.size, 10) || 203;
    const k = size / 200;
    add("brakes", `${pos}Rotor`, assetOf(`${pos}Rotor`), [axle[0], axle[1], ROTOR_Z], 0, [k, k, 1]);
    const radial = 0.1 * k - 0.004;
    add("brakes", `${pos}Caliper`, assetOf(`${pos}Caliper`), [axle[0] + Math.cos(angle) * radial, axle[1] + Math.sin(angle) * radial, ROTOR_Z], angle - Math.PI / 2);
  }

  /* Chain path: chainring → over the high-pivot idler → cassette → derailleur → back */
  let chain = null;
  const ringR = A[assetOf("chainring")]?.points.radius;
  const cas = A[assetOf("cassette")]?.points;
  const rd = A[assetOf("derailleur")]?.points;
  const idler = A[assetOf("frame")]?.points.idler;
  if (ringR && cas && rd && idler) {
    const rc = (cas.maxR + cas.minR) / 2;
    const zR = 0.055;
    const zC = 0.04;
    const zJ = rd.upperJockey[2];
    chain = [
      [bb[0] + 0.01, bb[1] + ringR + 0.003, zR],
      [idler[0] + 0.022, idler[1] + 0.03, (zR + zC) / 2 + 0.008],
      [idler[0] - 0.022, idler[1] + 0.03, (zR + zC) / 2 + 0.006],
      [ra[0] + 0.012, ra[1] + rc + 0.003, zC],
      [ra[0] - rc - 0.003, ra[1], zC],
      [ra[0] + rd.upperJockey[0] - 0.012, ra[1] + rd.upperJockey[1], zJ],
      [ra[0] + rd.lowerJockey[0], ra[1] + rd.lowerJockey[1] - 0.013, zJ],
      [ra[0] + rd.lowerJockey[0] + 0.014, ra[1] + rd.lowerJockey[1], zJ],
      [bb[0] - 0.01, bb[1] - ringR - 0.003, zR],
      [bb[0] + ringR + 0.003, bb[1], zR],
    ];
  }

  /* Mixed wheels: pitch the bike about the front contact patch so the rear tyre stays on the ground */
  const pitch = mx ? Math.asin((0.38 * (1 - MX_SCALE)) / (fa[0] - ra[0])) : 0;

  return { parts, chain, pitch, pivot: [fa[0], 0] };
}
