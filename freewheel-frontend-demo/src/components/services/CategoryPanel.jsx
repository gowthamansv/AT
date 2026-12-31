import { Link } from "react-router-dom";
import { bookingLink } from "../../data/services";
import fallbackWorkshop from "../../assets/images/divisions-workshop.webp";

/*
  Large full-width category panel:
  dimmed photo in the background, details + services on the LEFT,
  BOOK SERVICE in the bottom-RIGHT corner.
*/
function CategoryPanel({ category, total }) {
  const { number, title, description, services, image, slug } = category;

  return (
    <article className="svc-category" id={`category-${number}`} aria-labelledby={`cat-title-${number}`}>
      <div className="svc-category-bg" data-category-bg aria-hidden="true">
        <img
          src={image || fallbackWorkshop}
          alt=""
          className={image ? "" : "is-placeholder"}
          loading="lazy"
          decoding="async"
        />
      </div>
      <span className="svc-category-watermark" aria-hidden="true">{number}</span>

      <div className="svc-category-inner">
        <div className="svc-category-content" data-reveal>
          <div className="svc-category-meta">
            <span className="svc-category-number">{number}</span>
            <span>/ {String(total).padStart(2, "0")}</span>
            <span className="svc-category-count">{services.length} SERVICES</span>
          </div>

          <h3 id={`cat-title-${number}`}>{title}</h3>
          <p className="svc-category-desc">{description}</p>

          <h4>SERVICES OFFERED</h4>
          <ul className="svc-category-list">
            {services.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <Link
          to={bookingLink(slug)}
          className="svc-btn svc-btn--primary svc-category-book"
          aria-label={`Book service: ${title}`}
        >
          BOOK SERVICE
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

export default CategoryPanel;
