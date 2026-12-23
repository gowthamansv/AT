/* =================================================================
   3D ASSET LIBRARY
   Loads the model manifest and component GLBs once, caches them, and
   hands out independent clones (own materials) for each placed part.
================================================================= */
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
const manifestCache = new Map();
const fileCache = new Map();
const templateCache = new Map();

export function loadManifest(base) {
  if (!manifestCache.has(base)) {
    manifestCache.set(
      base,
      fetch(`${base}/manifest.json`).then((r) => {
        if (!r.ok) throw new Error(`Model manifest not found (${r.status})`);
        return r.json();
      })
    );
  }
  return manifestCache.get(base);
}

export function loadFile(url) {
  if (!fileCache.has(url)) {
    const p = loader.loadAsync(url);
    p.catch(() => fileCache.delete(url)); // allow retry after a network failure
    fileCache.set(url, p);
  }
  return fileCache.get(url);
}

/* Template node for an asset id (shared — never mutate; use cloneAsset) */
export function loadAsset(base, manifest, assetId) {
  const key = `${base}|${assetId}`;
  if (!templateCache.has(key)) {
    const entry = manifest.assets[assetId];
    if (!entry) return Promise.reject(new Error(`Unknown asset ${assetId}`));
    templateCache.set(
      key,
      loadFile(`${base}/${entry.file}`).then((gltf) => {
        const node = gltf.scene.getObjectByName(assetId);
        if (!node) throw new Error(`Asset ${assetId} missing in ${entry.file}`);
        return node;
      })
    );
  }
  return templateCache.get(key);
}

/* Warm the cache with every category file except per-tyre files */
export function preloadModel(base, manifest) {
  const files = new Set(Object.values(manifest.assets).map((a) => a.file).filter((f) => !f.startsWith("tyre-")));
  files.forEach((f) => loadFile(`${base}/${f}`).catch(() => {}));
}

/* Independent copy: shared geometry, cloned materials (so zones can be recoloured per part) */
export function cloneAsset(template) {
  const copy = template.clone(true);
  const mats = new Map();
  copy.traverse((o) => {
    if (o.isMesh) {
      if (!mats.has(o.material.uuid)) {
        const m = o.material.clone();
        m.userData.baseColor = m.color.getHex();
        mats.set(o.material.uuid, m);
      }
      o.material = mats.get(o.material.uuid);
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  copy.position.set(0, 0, 0);
  copy.rotation.set(0, 0, 0);
  return { object: copy, dispose: () => mats.forEach((m) => m.dispose()) };
}
