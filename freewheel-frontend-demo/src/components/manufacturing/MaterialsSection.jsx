import { materials } from "../../data/manufacturing";

/* 05 — Materials: surface swatch (or photo), name and applications */
function MaterialsSection() {
  return (
    <section className="mfg-section mfg-materials" aria-labelledby="mfg-mat-title">
      <header className="mfg-head" data-mfg-reveal>
        <span className="mfg-label">MATERIALS & ENGINEERING / 005</span>
        <h2 id="mfg-mat-title">MATERIALS THAT DRIVE PERFORMANCE.</h2>
        <p>Every material is chosen for the job — weight, strength, corrosion resistance and how the part will be made.</p>
      </header>

      <ul className="mfg-mat-grid">
        {materials.map((m) => (
          <li key={m.id} className="mfg-mat" data-mfg-reveal>
            <div className={`mfg-mat-swatch mfg-tex--${m.texture}`}>
              {m.image && <img src={m.image} alt={`${m.name} close-up`} loading="lazy" />}
              <span>{m.name.toUpperCase()}</span>
            </div>
            <div className="mfg-mat-body">
              <h3>{m.name}</h3>
              <p>{m.uses}</p>
              {m.note && <p className="mfg-mat-note">{m.note}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default MaterialsSection;
