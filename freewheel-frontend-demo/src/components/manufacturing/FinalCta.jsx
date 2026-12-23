import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { finalCta } from "../../data/manufacturing";

/* 08 — Closing call to action */
function FinalCta() {
  return (
    <section className="mfg-final" aria-labelledby="mfg-final-title">
      <div className="mfg-final-inner" data-mfg-reveal>
        <h2 id="mfg-final-title">
          {finalCta.heading.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h2>
        <p>{finalCta.text}</p>
        <Link to="/services" className="mfg-btn mfg-btn--primary">
          {finalCta.cta} <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}

export default FinalCta;
