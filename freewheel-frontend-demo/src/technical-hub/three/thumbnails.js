/* =================================================================
   COMPONENT THUMBNAILS
   Renders each component's real 3D asset into a small image with one
   shared offscreen renderer, so selection cards show the actual part.
================================================================= */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { cloneAsset, loadAsset, loadManifest } from "./assetLibrary";

const W = 240;
const H = 170;
const cache = new Map();
let ctx = null;
let queue = Promise.resolve();

function getContext() {
  if (ctx) return ctx;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(W, H, false);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  key.position.set(2, 3, 2);
  scene.add(key, new THREE.AmbientLight("#ffffff", 0.35));
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.01, 50);
  ctx = { renderer, scene, camera };
  return ctx;
}

/* Viewing direction per asset type (flat parts are seen face-on) */
const FACE_ON = /rim|spokes|hub|maxxis|schwalbe|hs2|rt-mt800|hope-floating|x-sync|xg-795|10s|mudhugger/;

async function render(base, assetId) {
  const manifest = await loadManifest(base);
  const template = await loadAsset(base, manifest, assetId);
  const { renderer, scene, camera } = getContext();
  const { object, dispose } = cloneAsset(template);
  scene.add(object);

  const box = new THREE.Box3().setFromObject(object);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const dir = FACE_ON.test(assetId) ? new THREE.Vector3(0.35, 0.25, 1) : new THREE.Vector3(0.9, 0.45, 1);
  const dist = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.05;
  camera.position.copy(sphere.center).addScaledVector(dir.normalize(), dist);
  camera.lookAt(sphere.center);
  camera.near = dist / 100;
  camera.far = dist * 10;
  camera.updateProjectionMatrix();

  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/png");
  scene.remove(object);
  dispose();
  return url;
}

export function getThumbnail(base, assetId) {
  const key = `${base}|${assetId}`;
  if (!cache.has(key)) {
    const p = (queue = queue.then(() => render(base, assetId)).catch(() => null));
    cache.set(key, p);
  }
  return cache.get(key);
}

/* Whole-bike preview image (library cards) built from the same placements as the configurator */
export function getBikePreview(base, selections) {
  const key = `${base}|bike|${JSON.stringify(selections)}`;
  if (!cache.has(key)) {
    const p = (queue = queue
      .then(async () => {
        const [{ computePlacements }, { applyLook, lookFromSelections }] = await Promise.all([import("./placements"), import("./materials")]);
        const manifest = await loadManifest(base);
        const { parts, chain, pitch, pivot } = computePlacements(manifest, selections);
        const look = lookFromSelections(selections);
        const { renderer, scene, camera } = getContext();
        const bike = new THREE.Group();
        const disposers = [];
        const paint = new Set();
        for (const pl of parts) {
          const template = await loadAsset(base, manifest, pl.assetId);
          const { object, dispose } = cloneAsset(template);
          applyLook(object, look, paint);
          object.position.set(...pl.pos);
          object.rotation.set(0, 0, pl.rotZ);
          object.scale.set(...pl.scale);
          bike.add(object);
          disposers.push(dispose);
        }
        if (chain) {
          const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chain.map((c) => new THREE.Vector3(...c)), true, "centripetal"), 200, 0.0042, 6, true);
          const mat = new THREE.MeshStandardMaterial({ color: "#8d9096", metalness: 0.9, roughness: 0.35 });
          bike.add(new THREE.Mesh(geo, mat));
          disposers.push(() => { geo.dispose(); mat.dispose(); });
        }
        const pivotGroup = new THREE.Group();
        pivotGroup.position.set(pivot[0], 0, 0);
        pivotGroup.rotation.z = pitch;
        bike.position.set(-pivot[0], 0, 0);
        pivotGroup.add(bike);
        scene.add(pivotGroup);
        camera.position.set(0.35, 0.75, 3.0);
        camera.near = 0.05;
        camera.far = 20;
        camera.lookAt(0, 0.52, 0);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
        const url = renderer.domElement.toDataURL("image/png");
        scene.remove(pivotGroup);
        disposers.forEach((d) => d());
        paint.forEach((m) => m.dispose());
        return url;
      })
      .catch(() => null));
    cache.set(key, p);
  }
  return cache.get(key);
}
