import { Suspense, use, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useConfigurator } from "../store/configuratorStore";
import { BASE_BUILD } from "../data/componentCatalogue";
import { cloneAsset, loadAsset } from "./assetLibrary";
import { computePlacements } from "./placements";
import { applyLook, lookFromSelections } from "./materials";

/*
  Assembles the bicycle from independent GLB components.
  Each placed part is its own clone; swapping a product unmounts that
  part and mounts the new asset at the same attachment point.
*/

function Part({ base, manifest, placement, look, flashSlot }) {
  const template = use(loadAsset(base, manifest, placement.assetId));
  const paintCache = useRef(new Set());
  const { object, dispose } = useMemo(() => cloneAsset(template), [template]);
  const flash = useRef(0);

  useEffect(
    () => () => {
      dispose();
      paintCache.current.forEach((m) => m.dispose());
    },
    [dispose]
  );

  useLayoutEffect(() => applyLook(object, look, paintCache.current), [object, look]);

  // Brief red pulse on parts of the category the customer just opened
  useEffect(() => {
    if (flashSlot.slot === placement.slot) flash.current = flashSlot.at;
  }, [flashSlot, placement.slot]);

  useFrame(() => {
    const t = (performance.now() - flash.current) / 1000;
    const k = flash.current && t < 1.8 ? Math.max(0, Math.sin(t * Math.PI * 1.7)) * 0.35 * (1 - t / 1.8) : 0;
    if (!k && !object.userData.flashing) return;
    object.userData.flashing = k > 0;
    object.traverse((o) => {
      if (o.isMesh) {
        o.material.emissive.set("#e10600");
        o.material.emissiveIntensity = k;
      }
    });
  });

  return (
    <group position={placement.pos} rotation={[0, 0, placement.rotZ]} scale={placement.scale}>
      <primitive object={object} />
    </group>
  );
}

function Chain({ points }) {
  const geo = useMemo(() => {
    if (!points) return null;
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), true, "centripetal");
    return new THREE.TubeGeometry(curve, 220, 0.0042, 6, true);
  }, [points]);
  useEffect(() => () => geo?.dispose(), [geo]);
  if (!geo) return null;
  return (
    <mesh geometry={geo} castShadow name="Chain">
      <meshStandardMaterial color="#8d9096" metalness={0.9} roughness={0.35} />
    </mesh>
  );
}

function BikeAssembly({ base, manifest }) {
  const selections = useConfigurator((s) => s.selections);
  const compare = useConfigurator((s) => s.compare);
  const activeCategory = useConfigurator((s) => s.activeCategory);
  const shown = compare ? BASE_BUILD : selections;

  const { parts, chain, pitch, pivot } = useMemo(() => computePlacements(manifest, shown), [manifest, shown]);
  const look = useMemo(() => lookFromSelections(shown), [shown]);

  const [flashSlot, setFlashSlot] = useState({ slot: null, at: 0 });
  useEffect(() => {
    if (activeCategory) setFlashSlot({ slot: activeCategory, at: performance.now() });
  }, [activeCategory]);

  return (
    <group position={[pivot[0], 0.022, 0]} rotation={[0, 0, pitch]}>
      <group position={[-pivot[0], 0, 0]} name="COMMENCAL_SUPREME_DH">
        {parts.map((p) => (
          <Suspense key={`${p.key}:${p.assetId}`} fallback={null}>
            <Part base={base} manifest={manifest} placement={p} look={look} flashSlot={flashSlot} />
          </Suspense>
        ))}
        <Chain points={chain} />
      </group>
    </group>
  );
}

export default BikeAssembly;
