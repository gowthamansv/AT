import { Component, Suspense, use, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useProgress } from "@react-three/drei";
import { useConfigurator } from "../store/configuratorStore";
import BikeAssembly from "./BikeAssembly";
import CameraRig from "./CameraRig";
import Studio from "./Studio";
import { loadManifest, preloadModel } from "./assetLibrary";

class CanvasErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="th-stage-message" role="alert">
          <strong>3D VIEW UNAVAILABLE</strong>
          <span>{String(this.state.error.message || this.state.error)}</span>
          <button type="button" className="th-btn" onClick={() => location.reload()}>RELOAD</button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* Registers a screenshot function the toolbar can call */
function ScreenshotBridge() {
  const { gl, scene, camera } = useThree();
  const setCaptureFn = useConfigurator((s) => s.setCaptureFn);
  useEffect(() => {
    setCaptureFn(() => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/png");
    });
    return () => setCaptureFn(null);
  }, [gl, scene, camera, setCaptureFn]);
  return null;
}

function Bike({ base }) {
  const manifest = use(loadManifest(base));
  useEffect(() => preloadModel(base, manifest), [base, manifest]);
  return <BikeAssembly base={base} manifest={manifest} />;
}

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div className="th-loading" aria-live="polite">
      <span>LOADING COMPONENTS</span>
      <div className="th-loading-bar"><i style={{ width: `${Math.round(progress)}%` }} /></div>
    </div>
  );
}

function ConfiguratorCanvas({ base }) {
  const studio = useConfigurator((s) => s.studio);
  return (
    <CanvasErrorBoundary>
      <Canvas className="th-canvas" shadows={false} dpr={[1, 2]} camera={{ position: [2.4, 1.3, 2.7], fov: 32, near: 0.05, far: 60 }} gl={{ antialias: true }}>
        <Studio theme={studio} />
        <CameraRig />
        <ScreenshotBridge />
        <Suspense fallback={null}>
          <Bike base={base} />
        </Suspense>
      </Canvas>
      <LoadingOverlay />
    </CanvasErrorBoundary>
  );
}

export default ConfiguratorCanvas;
