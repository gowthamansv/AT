import { technicalHubRoadmap } from "../../data/customization";

/* Future FWF Technical Hub — announced as in development, no preview shown */
function TechnicalHubTeaser() {
  return (
    <section className="cz-section cz-hub" aria-labelledby="cz-hub-title">
      <div className="cz-hub-inner" data-cz-reveal>
        <div className="cz-hub-copy">
          <span className="cz-label">FWF TECHNICAL HUB / IN DEVELOPMENT</span>
          <h2 id="cz-hub-title">YOUR BICYCLE. IN THREE DIMENSIONS.</h2>
          <p>
            We are developing the FWF Technical Hub — an interactive configuration studio built on original 3D models of real
            bicycles. Until it launches, our technicians plan every customization with you directly.
          </p>
          <span className="cz-hub-status">STATUS · IN DEVELOPMENT</span>
        </div>
        <ul className="cz-hub-list">
          {technicalHubRoadmap.map((f, i) => (
            <li key={f.title}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <strong>{f.title}</strong>
                <p>{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default TechnicalHubTeaser;
