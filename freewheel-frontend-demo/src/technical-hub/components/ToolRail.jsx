import { useEffect, useState } from "react";
import { ZoomIn, ZoomOut, Crosshair, Rotate3d, ArrowLeftRight, Camera, Maximize, Minimize, Sun, Moon, Undo2, Redo2, RotateCcw } from "lucide-react";
import { useConfigurator } from "../store/configuratorStore";
import { useToast } from "../store/toastStore";
import { VIEW_BUTTONS } from "../three/cameraPresets";
import { downloadFile } from "../services/buildService";

function Tool({ icon: Icon, label, onClick, active, disabled, warn }) {
  return (
    <button type="button" className={`th-tool ${active ? "is-active" : ""} ${warn ? "is-warn" : ""}`} onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={active ?? undefined} data-tip={label}>
      <Icon size={16} />
    </button>
  );
}

/* Right-hand tool column: camera views, zoom, compare, screenshot, fullscreen, studio, history */
function ToolRail({ stageRef }) {
  const s = useConfigurator();
  const toast = useToast((t) => t.show);
  const [full, setFull] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const on = () => setFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 3000);
    return () => clearTimeout(t);
  }, [confirmReset]);

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stageRef.current?.requestFullscreen?.().catch(() => toast("Fullscreen is not available in this browser"));
  };

  const screenshot = () => {
    const url = s.captureFn?.();
    if (!url) return toast("3D view not ready yet");
    downloadFile(`${s.buildName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, url);
    toast("Screenshot downloaded", "ok");
  };

  const reset = () => {
    if (!confirmReset) return setConfirmReset(true);
    s.resetToBase();
    setConfirmReset(false);
    toast("Reset to the FWF base build — undo is available");
  };

  return (
    <div className="th-rail" role="toolbar" aria-label="Viewer tools">
      <div className="th-rail-group th-views">
        {VIEW_BUTTONS.map((v) => (
          <button key={v.id} type="button" className="th-tool th-tool--text" onClick={() => s.camera({ type: "view", view: v.id })} data-tip={`${v.label} view`}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="th-rail-group">
        <Tool icon={ZoomIn} label="Zoom in" onClick={() => s.camera({ type: "zoom", amount: 0.5 })} />
        <Tool icon={ZoomOut} label="Zoom out" onClick={() => s.camera({ type: "zoom", amount: -0.5 })} />
        <Tool icon={Crosshair} label="Reset camera" onClick={() => s.camera({ type: "view", view: "perspective" })} />
        <Tool icon={Rotate3d} label="Turntable" active={s.turntable} onClick={s.toggleTurntable} />
      </div>
      <div className="th-rail-group">
        <Tool icon={ArrowLeftRight} label={s.compare ? "Show my build" : "Before / after (base build)"} active={s.compare} onClick={s.toggleCompare} />
        <Tool icon={Camera} label="Screenshot" onClick={screenshot} />
        <Tool icon={full ? Minimize : Maximize} label={full ? "Exit fullscreen" : "Fullscreen"} onClick={fullscreen} />
        <Tool icon={s.studio === "dark" ? Sun : Moon} label={s.studio === "dark" ? "Light studio" : "Dark studio"} onClick={s.toggleStudio} />
      </div>
      <div className="th-rail-group">
        <Tool icon={Undo2} label="Undo" onClick={s.undo} disabled={!s.past.length} />
        <Tool icon={Redo2} label="Redo" onClick={s.redo} disabled={!s.future.length} />
        <Tool icon={RotateCcw} label={confirmReset ? "Click again to reset" : "Reset to original bike"} onClick={reset} warn={confirmReset} />
      </div>
    </div>
  );
}

export default ToolRail;
