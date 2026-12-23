import { processStages } from "../../data/manufacturing";
import { MFG_ICONS } from "./icons";

/* 06 — Product development process timeline */
function ProcessTimeline() {
  return (
    <section className="mfg-section mfg-process" aria-labelledby="mfg-process-title">
      <header className="mfg-head" data-mfg-reveal>
        <span className="mfg-label">DEVELOPMENT PROCESS / 006</span>
        <h2 id="mfg-process-title">FROM ENGINEERING IDEA TO FINISHED PRODUCT.</h2>
      </header>

      <ol className="mfg-timeline">
        {processStages.map((s) => {
          const Icon = MFG_ICONS[s.icon] || MFG_ICONS.Cog;
          return (
            <li key={s.number} className="mfg-stage" data-mfg-reveal>
              <div className="mfg-stage-node">
                <span>{s.number}</span>
              </div>
              <Icon className="mfg-stage-icon" size={26} strokeWidth={1.1} aria-hidden="true" />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default ProcessTimeline;
