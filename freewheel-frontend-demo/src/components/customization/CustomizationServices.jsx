import { ArrowRight } from "lucide-react";
import { customizationServices } from "../../data/customization";
import blueprint from "../../assets/images/divisions-workshop.webp";

/* Seven customization services, each with photo slot, description and scope */
function CustomizationServices({ onEnquire }) {
  return (
    <section className="cz-section cz-services" id="customization-services" aria-labelledby="cz-services-title">
      <header className="cz-section-head" data-cz-reveal>
        <span className="cz-label">CUSTOMIZATION SERVICES / 002</span>
        <h2 id="cz-services-title">EVERY SYSTEM. YOUR SPECIFICATION.</h2>
        <p>Choose one upgrade or rebuild the whole machine. Every change is planned around your frame, your components and your riding.</p>
      </header>

      <div className="cz-service-grid">
        {customizationServices.map((s) => (
          <article key={s.id} className={`cz-service ${s.id === "builds" ? "cz-service--wide" : ""}`} data-cz-reveal>
            <div className="cz-service-media">
              <img src={s.image || blueprint} alt={s.image ? s.title : ""} className={s.image ? "" : "is-placeholder"} loading="lazy" />
            </div>
            <div className="cz-service-body">
              <span className="cz-service-number">{s.number}</span>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <ul>
                {s.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <button type="button" className="cz-link" onClick={() => onEnquire(s.id)}>
                ENQUIRE ABOUT THIS <ArrowRight size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CustomizationServices;
