import { Link } from "react-router-dom";
import { hero, CONTACT_URL } from "../../data/services";
import ServiceImage from "./ServiceImage";

/* Text LEFT | Image RIGHT */
function ServicesHero({ onExplore }) {
  return (
    <section className="svc-hero">
      <div className="svc-hero-copy">
        <span className="svc-label" data-hero>{hero.label}</span>
        <h1 data-hero>{hero.heading}</h1>
        <p className="svc-hero-sub" data-hero>{hero.subheading}</p>
        <p className="svc-hero-desc" data-hero>{hero.description}</p>

        <div className="svc-ctas" data-hero>
          <button className="svc-btn svc-btn--primary" onClick={onExplore}>
            EXPLORE OUR SERVICES
          </button>
          <Link to={CONTACT_URL} className="svc-btn svc-btn--ghost">
            CONTACT OUR TEAM
          </Link>
        </div>
      </div>

      <div className="svc-hero-media" data-hero-media>
        <ServiceImage src={hero.image} alt="Freewheel Factory rider support" />
      </div>
    </section>
  );
}

export default ServicesHero;
