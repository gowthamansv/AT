/* Camera presets (no three.js import, so the UI can list them cheaply).
   Bike faces +X, drive side is +Z, ground at y = 0. */
export const CAMERA_PRESETS = {
  perspective: { pos: [2.4, 1.3, 2.7], target: [0, 0.55, 0] },
  right: { pos: [0, 0.7, 3.4], target: [0, 0.55, 0] },
  left: { pos: [0, 0.7, -3.4], target: [0, 0.55, 0] },
  front: { pos: [3.3, 0.95, 0], target: [0, 0.6, 0] },
  rear: { pos: [-3.3, 0.95, 0], target: [0, 0.6, 0] },
  // focus views used when a component category is opened
  overview: { pos: [2.4, 1.3, 2.7], target: [0, 0.55, 0] },
  suspension: { pos: [1.55, 1.15, 2.0], target: [0.18, 0.68, 0] },
  wheels: { pos: [0.3, 0.62, 3.1], target: [0, 0.42, 0] },
  drivetrain: { pos: [0.05, 0.85, 2.05], target: [-0.32, 0.47, 0.05] },
  brakes: { pos: [0.5, 0.85, -2.7], target: [0.0, 0.48, 0] },
  cockpit: { pos: [1.35, 1.75, 1.2], target: [0.3, 1.0, 0] },
  seat: { pos: [0.6, 1.45, 1.75], target: [-0.28, 0.85, 0] },
};

export const VIEW_BUTTONS = [
  { id: "perspective", label: "3D" },
  { id: "right", label: "Right" },
  { id: "left", label: "Left" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
];
