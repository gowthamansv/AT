import { ArrowDown } from "lucide-react";
import VideoMedia from "../media/VideoMedia";
import { hero, heroMedia } from "../../data/customization";

/* Full-height cinematic hero: video (or poster) + readability overlay */
function CustomizationHero({ onExplore }) {
  return (
    <section className="cz-hero" aria-labelledby="cz-hero-title">
      <div className="cz-hero-media" data-cz-media>
        <VideoMedia source={heroMedia} variant="background" />
      </div>
      <div className="cz-hero-overlay" aria-hidden="true" />

      <div className="cz-hero-content">
        <span className="cz-label" data-cz-hero>{hero.label}</span>
        <h1 id="cz-hero-title" data-cz-hero>
          {hero.heading.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="cz-hero-desc" data-cz-hero>{hero.description}</p>
        <div className="cz-hero-actions" data-cz-hero>
          <button type="button" className="cz-btn cz-btn--primary" onClick={onExplore}>
            {hero.cta} <ArrowDown size={15} />
          </button>
          <span className="cz-hero-tagline">{hero.tagline}</span>
        </div>
      </div>
    </section>
  );
}

export default CustomizationHero;
