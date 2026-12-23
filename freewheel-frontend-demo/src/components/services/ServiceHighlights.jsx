import { highlights } from "../../data/services";
import ServiceImage from "./ServiceImage";

/* Four signature services — premium highlight panels in a 1×4 row */
function ServiceHighlights() {
  return (
    <section className="svc-highlights">
      <header className="svc-section-head" data-reveal>
        <span className="svc-label">SIGNATURE SERVICES / 003</span>
        <h2>BEYOND THE WORKSHOP.</h2>
        <p>The services that make Freewheel Factory more than a service centre.</p>
      </header>

      <div className="svc-highlight-grid">
        {highlights.map((h) => (
          <article key={h.number} className="svc-highlight" data-reveal>
            <ServiceImage src={h.image} alt={h.title} />
            <div className="svc-highlight-shade" />
            <div className="svc-highlight-body">
              <span className="svc-highlight-number">{h.number}</span>
              <h3>{h.title}</h3>
              <p>{h.description}</p>
              <p className="svc-highlight-value">{h.value}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ServiceHighlights;
