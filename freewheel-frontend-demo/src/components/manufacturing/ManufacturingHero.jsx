import { hero } from "../../data/manufacturing";
import ChainringBlueprint from "./ChainringBlueprint";

/* 01 — Hero: division statement over a technical drawing / photo */
function ManufacturingHero() {
  return (
    <section className="mfg-hero" aria-labelledby="mfg-hero-title">
      <div className="mfg-hero-visual" data-mfg-hero-visual aria-hidden={!hero.image}>
        {hero.image ? <img src={hero.image} alt="" /> : <ChainringBlueprint />}
      </div>
      <div className="mfg-hero-shade" aria-hidden="true" />

      <div className="mfg-hero-content">
        <span className="mfg-label" data-mfg-hero>{hero.label}</span>
        <h1 id="mfg-hero-title" data-mfg-hero>
          {hero.heading.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="mfg-hero-statement" data-mfg-hero>{hero.statement}</p>
        <p className="mfg-hero-desc" data-mfg-hero>{hero.description}</p>

        <ul className="mfg-hero-highlights" data-mfg-hero>
          {hero.highlights.map((h, i) => (
            <li key={h}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {h}
            </li>
          ))}
        </ul>
      </div>

      <a href="#mfg-intro" className="mfg-scroll" aria-label="Scroll to the next section">
        <span>SCROLL</span>
        <i />
      </a>
    </section>
  );
}

export default ManufacturingHero;
