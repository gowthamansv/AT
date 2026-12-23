import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { modelBySlug } from "../data/bicycleModels";
import { useConfigurator } from "../store/configuratorStore";
import { useToast } from "../store/toastStore";
import { decodeBuild } from "../services/buildService";
import ConfiguratorCanvas from "../three/ConfiguratorCanvas";
import { BuildCard, Dock, Toasts, TopActions } from "../components/HudPanels";
import ToolRail from "../components/ToolRail";
import PartsStrip from "../components/PartsStrip";
import PaintStrip from "../components/PaintStrip";
import SpecCard from "../components/SpecCard";
import { QuoteDrawer, SaveDrawer, ShareDrawer, SummaryDrawer } from "../components/Drawers";
import "../TechnicalHub.css";

/* Immersive full-screen 3D configurator for one bicycle model */
function Configurator() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const model = modelBySlug(slug);
  const stageRef = useRef(null);
  const initModel = useConfigurator((s) => s.initModel);
  const panel = useConfigurator((s) => s.panel);
  const drawer = useConfigurator((s) => s.drawer);
  const undo = useConfigurator((s) => s.undo);
  const redo = useConfigurator((s) => s.redo);
  const toast = useToast((t) => t.show);

  // Load the model (and a shared build from ?build=… if present)
  useEffect(() => {
    if (!model || model.status !== "available") return;
    const shared = params.get("build") && decodeBuild(params.get("build"));
    initModel(model.slug, shared?.selections);
    if (shared) {
      if (shared.name) useConfigurator.getState().setBuildName(shared.name);
      toast("Shared build loaded", "ok");
      setParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  // Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      } else if (e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  useEffect(() => {
    document.body.classList.add("th-lock");
    return () => document.body.classList.remove("th-lock");
  }, []);

  if (!model || model.status !== "available") {
    return (
      <main className="th-library th-notfound">
        <h1>MODEL NOT AVAILABLE</h1>
        <p>This bicycle does not have a 3D configurator yet.</p>
        <Link to="/customization" className="th-btn th-btn--accent">BACK TO MODELS</Link>
      </main>
    );
  }

  return (
    <main className="th-stage" ref={stageRef}>
      <ConfiguratorCanvas base={model.assetBase} />

      <BuildCard model={model} />
      <TopActions />
      <ToolRail stageRef={stageRef} />

      {panel === "parts" && <PartsStrip base={model.assetBase} />}
      {panel === "paint" && <PaintStrip />}
      <Dock />

      <SpecCard base={model.assetBase} />
      {drawer === "summary" && <SummaryDrawer model={model} />}
      {drawer === "save" && <SaveDrawer model={model} />}
      {drawer === "share" && <ShareDrawer model={model} />}
      {drawer === "quote" && <QuoteDrawer model={model} />}

      <p className="th-model-note">{model.modelNote}</p>
      <Toasts />
    </main>
  );
}

export default Configurator;
