import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import { useConfigurator } from "../store/configuratorStore";
import { categoryById } from "../data/componentCatalogue";
import { CAMERA_PRESETS } from "./cameraPresets";

/* Pull back on narrow (portrait) viewports so the whole bike fits */
function framed({ pos, target }, aspect, panelOpen) {
  let k = aspect < 1.3 ? Math.min(2.1, 1.3 / aspect) : 1;
  // When the bottom strip is open, pull back a little and aim lower so the part sits above it
  const t = panelOpen ? [target[0], target[1] - 0.14 * k, target[2]] : target;
  if (panelOpen) k *= 1.18;
  return [...pos.map((p, i) => t[i] + (p - target[i]) * k), ...t];
}

/*
  360° orbit (drag / touch), zoom (wheel / pinch), pan (right-drag / two fingers),
  animated preset views, automatic focus on the part being customised, turntable.
*/
function CameraRig() {
  const ref = useRef(null);
  const aspect = useThree((s) => s.size.width / s.size.height);
  const command = useConfigurator((s) => s.cameraCommand);
  const turntable = useConfigurator((s) => s.turntable);
  const activeCategory = useConfigurator((s) => s.activeCategory);
  const panel = useConfigurator((s) => s.panel);

  const go = (preset, animate = true) =>
    ref.current?.setLookAt(...framed(CAMERA_PRESETS[preset] || CAMERA_PRESETS.perspective, aspect, Boolean(useConfigurator.getState().panel)), animate);

  useEffect(() => {
    go("perspective", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect]);

  // Fly to the component being customised (3DTuning-style)
  useEffect(() => {
    if (activeCategory) go(categoryById[activeCategory]?.focus || "perspective");
    else if (panel === "paint") go("perspective");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, panel]);

  useEffect(() => {
    const c = ref.current;
    if (!c || !command) return;
    if (command.type === "view") go(command.view);
    if (command.type === "zoom") c.dolly(command.amount, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command]);

  useFrame((_, delta) => {
    if (turntable && ref.current) ref.current.azimuthAngle += delta * 0.3;
  });

  return <CameraControls ref={ref} makeDefault minDistance={0.6} maxDistance={7} maxPolarAngle={Math.PI / 2 - 0.03} smoothTime={0.5} />;
}

export default CameraRig;
