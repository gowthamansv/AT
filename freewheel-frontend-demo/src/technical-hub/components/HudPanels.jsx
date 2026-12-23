import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, List, Save, Share2, Send, Wrench, Palette } from "lucide-react";
import { useConfigurator, countChanges } from "../store/configuratorStore";
import { evaluateCompatibility, STATUS_LABEL } from "../utils/compatibility";
import { calculateBuildPrice } from "../utils/pricing";
import { useToast } from "../store/toastStore";

/* Top-left: model + build card (always visible build summary) */
export function BuildCard({ model }) {
  const buildName = useConfigurator((s) => s.buildName);
  const setBuildName = useConfigurator((s) => s.setBuildName);
  const selections = useConfigurator((s) => s.selections);
  const compare = useConfigurator((s) => s.compare);
  const openDrawer = useConfigurator((s) => s.openDrawer);
  const compat = useMemo(() => evaluateCompatibility(selections), [selections]);
  const price = calculateBuildPrice(selections);
  const changes = countChanges(selections);

  return (
    <section className="th-buildcard" aria-label="Build">
      <Link to="/customization" className="th-back"><ArrowLeft size={13} /> MODELS</Link>
      <span className="th-label">{model.manufacturer.toUpperCase()} · {model.name.toUpperCase()}</span>
      <input className="th-buildname" value={buildName} onChange={(e) => setBuildName(e.target.value)} onBlur={(e) => !e.target.value.trim() && setBuildName("MY SUPREME DH")} aria-label="Build name" spellCheck={false} />
      <dl className="th-buildstats">
        <div><dt>EST. PRICE</dt><dd>{price.label}</dd></div>
        <div><dt>CHANGES</dt><dd>{changes}</dd></div>
        <div>
          <dt>COMPATIBILITY</dt>
          <dd>
            <button type="button" className={`th-status th-status--${compat.status}`} onClick={() => openDrawer("summary")}>
              {STATUS_LABEL[compat.status]}
              {compat.incompatible.length > 0 && ` (${compat.incompatible.length})`}
            </button>
          </dd>
        </div>
      </dl>
      <button type="button" className="th-btn th-btn--accent th-quote-btn" onClick={() => openDrawer("quote")}>
        <Send size={14} /> REQUEST A QUOTATION
      </button>
      {compare && <p className="th-compare-flag">SHOWING FWF BASE BUILD</p>}
    </section>
  );
}

/* Top-right: parts used, save, share */
export function TopActions() {
  const openDrawer = useConfigurator((s) => s.openDrawer);
  const drawer = useConfigurator((s) => s.drawer);
  return (
    <div className="th-topactions">
      <button type="button" className={`th-btn th-btn--glass ${drawer === "summary" ? "is-active" : ""}`} onClick={() => openDrawer("summary")}><List size={14} /> PARTS USED</button>
      <button type="button" className={`th-btn th-btn--glass ${drawer === "save" ? "is-active" : ""}`} onClick={() => openDrawer("save")}><Save size={14} /> SAVE</button>
      <button type="button" className={`th-btn th-btn--glass ${drawer === "share" ? "is-active" : ""}`} onClick={() => openDrawer("share")}><Share2 size={14} /> SHARE</button>
    </div>
  );
}

/* Bottom-left: PARTS / PAINT */
export function Dock() {
  const panel = useConfigurator((s) => s.panel);
  const openPanel = useConfigurator((s) => s.openPanel);
  return (
    <div className="th-dock" role="group" aria-label="Customise">
      <button type="button" className={panel === "parts" ? "is-active" : ""} onClick={() => openPanel("parts")} aria-pressed={panel === "parts"}>
        <Wrench size={18} /> <span>PARTS</span>
      </button>
      <button type="button" className={panel === "paint" ? "is-active" : ""} onClick={() => openPanel("paint")} aria-pressed={panel === "paint"}>
        <Palette size={18} /> <span>PAINT</span>
      </button>
    </div>
  );
}

export function Toasts() {
  const toasts = useToast((t) => t.toasts);
  return (
    <div className="th-toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`th-toast th-toast--${t.tone}`}>{t.text}</div>
      ))}
    </div>
  );
}
