import { intro } from "../../data/manufacturing";
import TechVisual from "./TechVisual";

/* 02 — Introduction */
function ManufacturingIntro() {
  return (
    <section className="mfg-section mfg-intro" id="mfg-intro" aria-labelledby="mfg-intro-title">
      <div className="mfg-intro-copy" data-mfg-reveal>
        <span className="mfg-label">{intro.label}</span>
        <h2 id="mfg-intro-title">{intro.heading}</h2>
        <p>{intro.text}</p>
        <p className="mfg-intro-highlight" aria-label={intro.highlight.join(" ")}>
          {intro.highlight.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </p>
      </div>
      <div className="mfg-intro-media" data-mfg-reveal>
        <TechVisual image={intro.image} icon="Cog" label="PRECISION MACHINING" alt="Precision machining" className="mfg-tv--tall" />
      </div>
    </section>
  );
}

export default ManufacturingIntro;
