import { capabilities } from "../../data/manufacturing";
import TechVisual from "./TechVisual";

/* 03 — Manufacturing capabilities */
function CapabilityGrid() {
  return (
    <section className="mfg-section mfg-capabilities" aria-labelledby="mfg-cap-title">
      <header className="mfg-head" data-mfg-reveal>
        <span className="mfg-label">CAPABILITIES / 003</span>
        <h2 id="mfg-cap-title">OUR MANUFACTURING CAPABILITIES</h2>
        <p>The machines and processes behind every FWF component — from first cut to final finish.</p>
      </header>

      <ul className="mfg-cap-grid">
        {capabilities.map((c, i) => (
          <li key={c.id} className="mfg-cap" data-mfg-reveal>
            <TechVisual image={c.image} icon={c.icon} alt={c.title} label={String(i + 1).padStart(2, "0")} className="mfg-cap-visual" />
            <div className="mfg-cap-body">
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default CapabilityGrid;
