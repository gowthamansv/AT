/* =================================================================
   MATERIAL ZONES
   Each GLB material is named after a customisation zone. Only meshes
   using that zone are changed — e.g. rim colour never touches tyres.
================================================================= */
import * as THREE from "three";
import { findOption, groupById } from "../data/componentCatalogue";

export const FINISH = {
  gloss: { metalness: 0.25, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 },
  matte: { metalness: 0.15, roughness: 0.78, clearcoat: 0, clearcoatRoughness: 0.5 },
  satin: { metalness: 0.2, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 },
  metallic: { metalness: 0.78, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 },
};

const colourOf = (selections, groupId) => {
  const sel = selections[groupId];
  if (!sel) return null;
  if (sel.optionId === "custom") return sel.custom;
  return findOption(groupId, sel.optionId)?.hex || null;
};

/* Everything the materials need, derived from the configuration */
export function lookFromSelections(selections) {
  const paint = colourOf(selections, "framePaint") || "#141414";
  const decal = findOption("graphics", selections.graphics?.optionId)?.decal || { visible: true, hex: "#f2f2f2" };
  const tonal = new THREE.Color(paint).offsetHSL(0, 0, new THREE.Color(paint).getHSL({}).l > 0.5 ? -0.12 : 0.1);
  return {
    paint,
    finish: selections.frameFinish?.optionId || "gloss",
    decal: { visible: decal.visible !== false, hex: decal.tonal ? `#${tonal.getHexString()}` : decal.hex },
    zones: {
      fork_lowers: colourOf(selections, "forkColour"),
      shock_spring: colourOf(selections, "springColour"),
      rim: colourOf(selections, "rimColour"),
      crank_finish: colourOf(selections, "crankColour"),
    },
  };
}

/* Replace / recolour zone materials on one cloned part */
export function applyLook(object, look, paintCache) {
  object.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.material.name;
    if (name === "paint_frame") {
      if (!o.material.isMeshPhysicalMaterial) {
        const pm = new THREE.MeshPhysicalMaterial({ name });
        paintCache.add(pm);
        o.material = pm;
      }
      o.material.color.set(look.paint);
      Object.assign(o.material, FINISH[look.finish] || FINISH.gloss);
      o.material.needsUpdate = true;
    } else if (name === "decal") {
      o.visible = look.decal.visible;
      o.material.color.set(look.decal.hex);
    } else if (look.zones[name]) {
      o.material.color.set(look.zones[name]);
    }
  });
}

/* Groups → zone map (used to know which colour groups exist) */
export const colourGroupZones = Object.values(groupById)
  .filter((g) => g.type === "colour")
  .map((g) => ({ groupId: g.id, zone: g.zone }));
