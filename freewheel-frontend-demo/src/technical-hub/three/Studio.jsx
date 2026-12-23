import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";

const THEMES = {
  dark: { bg: "#0a0a0b", floor: "#0b0b0c", platform: "#121214", panel: "#8f8f92", fog: [9, 20], mix: 1.1 },
  light: { bg: "#d6d7d9", floor: "#dcdde0", platform: "#c9cacd", panel: "#ffffff", fog: [10, 22], mix: 0.5 },
};

const LOW_POWER = typeof window !== "undefined" && (window.matchMedia("(max-width: 768px)").matches || (navigator.hardwareConcurrency || 8) <= 4);

/* Light panel on a stand — part of the photo-studio set */
function Softbox({ angle, radius = 7.5, height = 2.3, color }) {
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return (
    <group position={[x, 0, z]} rotation={[0, -angle - Math.PI / 2, 0]}>
      <mesh position={[0, height, 0]}>
        <planeGeometry args={[1.1, 1.4]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, height, -0.06]}>
        <boxGeometry args={[1.18, 1.48, 0.1]} />
        <meshStandardMaterial color="#111" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, height / 2 - 0.2, -0.1]}>
        <cylinderGeometry args={[0.015, 0.015, height + 0.2, 8]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
}

/* Professional photo-studio environment: reflective floor, platform, light panels */
function Studio({ theme = "dark" }) {
  const t = THEMES[theme] || THEMES.dark;
  return (
    <>
      <color attach="background" args={[t.bg]} />
      <fog attach="fog" args={[t.bg, ...t.fog]} />

      <ambientLight intensity={theme === "dark" ? 0.25 : 0.6} />
      <directionalLight position={[2.5, 5, 3]} intensity={2.4} />
      <directionalLight position={[-3, 3, -2.5]} intensity={0.9} color="#c8d2e0" />
      <spotLight position={[-3, 2, -3.5]} angle={0.55} penumbra={1} intensity={theme === "dark" ? 7 : 2} color="#e10600" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[4.2, 1.9, 0]} rotation-y={-Math.PI / 2} scale={[1.2, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.8} position={[-4.2, 1.9, 0]} rotation-y={Math.PI / 2} scale={[1.2, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 1.9, 4.2]} rotation-y={Math.PI} scale={[1.2, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 1.9, -4.2]} scale={[1.2, 1.5, 1]} />
      </Environment>

      {[0.9, 2.3, 3.9, 5.4].map((a) => (
        <Softbox key={a} angle={a} color={t.panel} />
      ))}

      {/* turntable platform */}
      <mesh position={[0, 0.011, 0]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.45, 0.022, 96]} />
        <meshStandardMaterial color={t.platform} metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.0232, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[1.43, 1.45, 96]} />
        <meshBasicMaterial color="#e10600" toneMapped={false} />
      </mesh>

      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <circleGeometry args={[14, 64]} />
        {LOW_POWER ? (
          <meshStandardMaterial color={t.floor} metalness={0.3} roughness={0.6} />
        ) : (
          <MeshReflectorMaterial
            resolution={512}
            blur={[300, 80]}
            mixBlur={1}
            mixStrength={t.mix}
            roughness={0.9}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.2}
            color={t.floor}
            metalness={0.6}
            mirror={0}
          />
        )}
      </mesh>

      <ContactShadows position={[0, 0.0238, 0]} scale={3.2} blur={2.2} far={1.3} opacity={theme === "dark" ? 0.9 : 0.6} resolution={LOW_POWER ? 512 : 1024} />
    </>
  );
}

export default Studio;
