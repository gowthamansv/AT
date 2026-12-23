/* Geometry helpers for the FWF bike asset generator (plain three.js, Node-safe). */
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const V2 = (x, y) => new THREE.Vector2(x, y);
export const V3 = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0);

/* Normalise every geometry to non-indexed position/normal/uv so they can be merged */
export function clean(g) {
  let out = g.index ? g.toNonIndexed() : g;
  // Untextured parts: keep position + normal only (smaller GLBs)
  for (const k of Object.keys(out.attributes)) if (!["position", "normal"].includes(k)) out.deleteAttribute(k);
  if (!out.attributes.normal) out.computeVertexNormals();
  return out;
}

/* Oval cylinder from a → b. rIn = radius in the bike plane, rLat = lateral (z) radius */
export function tube(a, b, rIn, rLat = rIn, seg = 18) {
  const A = a.isVector3 ? a : V3(...a);
  const B = b.isVector3 ? b : V3(...b);
  const dir = new THREE.Vector3().subVectors(B, A);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(1, 1, 1, seg, 1, false);
  g.scale(rIn, len, rLat);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return clean(g);
}

/* Tapered cylinder a → b */
export function cone(a, b, r1, r2, seg = 18) {
  const A = a.isVector3 ? a : V3(...a);
  const B = b.isVector3 ? b : V3(...b);
  const dir = new THREE.Vector3().subVectors(B, A);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(r2, r1, len, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return clean(g);
}

export function sphere(p, r, seg = 14) {
  const g = new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2));
  g.translate(p[0], p[1], p[2] ?? 0);
  return clean(g);
}

export function box(w, h, d, p = [0, 0, 0], rotZ = 0, rotX = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rotX) g.rotateX(rotX);
  if (rotZ) g.rotateZ(rotZ);
  g.translate(p[0], p[1], p[2] ?? 0);
  return clean(g);
}

/* Disc/axle cylinder whose axis is world Z */
export function zcyl(r, depth, p = [0, 0, 0], seg = 28, rInner = 0) {
  let g;
  if (rInner > 0) {
    const s = new THREE.Shape();
    s.absarc(0, 0, r, 0, Math.PI * 2, false);
    const h = new THREE.Path();
    h.absarc(0, 0, rInner, 0, Math.PI * 2, true);
    s.holes.push(h);
    g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: seg });
    g.translate(0, 0, -depth / 2);
  } else {
    g = new THREE.CylinderGeometry(r, r, depth, seg);
    g.rotateX(Math.PI / 2);
  }
  g.translate(p[0], p[1], p[2] ?? 0);
  return clean(g);
}

/* Revolve a (radius, z) profile around the Z axis */
export function revolveZ(points, seg = 64) {
  const g = new THREE.LatheGeometry(points.map(([r, z]) => V2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return clean(g);
}

/* Flat shape (x, y) extruded along Z, centred on z */
export function extrude(shape, depth, z = 0, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 12,
  });
  g.translate(0, 0, z - depth / 2);
  return clean(g);
}

export function curveTube(points, r, closed = false, seg = 80, radial = 10) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : V3(...p))), closed, "catmullrom", 0.3);
  return clean(new THREE.TubeGeometry(curve, seg, r, radial, closed));
}

export function torusZ(R, r, p = [0, 0, 0], arc = Math.PI * 2, rot = 0, radial = 12, tubular = 64) {
  const g = new THREE.TorusGeometry(R, r, radial, tubular, arc);
  if (rot) g.rotateZ(rot);
  g.translate(p[0], p[1], p[2] ?? 0);
  return clean(g);
}

/* Box placed on a surface point with an orthonormal basis (tangent, normal, binormal) */
export function orientedBox(w, h, d, origin, t, n, b) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  const m = new THREE.Matrix4().makeBasis(t, n, b);
  m.setPosition(origin);
  g.applyMatrix4(m);
  return clean(g);
}

/* Merge, then re-index shared vertices (hard edges keep separate normals) */
export function merge(list) {
  const geos = list.flat().filter(Boolean).map((g) => (g.index ? g.toNonIndexed() : g));
  return mergeVertices(mergeGeometries(geos, false), 1e-5);
}

/* Index a single geometry */
export const indexed = (g) => mergeVertices(clean(g), 1e-5);

/* Rotate a 2D point (x, y) by angle */
export const rot2 = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/* Toothed ring shape (chainrings / cogs) */
export function toothedShape(teeth, rPitch, rInner, toothH = 0.0042) {
  const s = new THREE.Shape();
  const steps = teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const phase = i % 4;
    const r = phase === 1 || phase === 2 ? rPitch + toothH * 0.6 : rPitch - toothH * 0.5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  const h = new THREE.Path();
  h.absarc(0, 0, rInner, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

export const pitchRadius = (teeth) => 0.0127 / (2 * Math.sin(Math.PI / teeth));
