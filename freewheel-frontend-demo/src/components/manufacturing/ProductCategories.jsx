import { useState } from "react";
import { ChevronDown, ArrowRight } from "lucide-react";
import { productCategories } from "../../data/manufacturing";
import TechVisual from "./TechVisual";

/* "MTB & DOWNHILL ACCESSORIES" → "MTB & Downhill Accessories" for the enquiry form */
const readable = (t) =>
  t.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()).replace(/\bMtb\b/, "MTB").replace(/\b3d\b/, "3D");

function CategoryPanel({ category, open, onToggle, onEnquire }) {
  const { id, number, title, icon, description, image, products } = category;
  const listId = `mfg-cat-list-${id}`;
  return (
    <article className={`mfg-cat ${open ? "is-open" : ""}`} data-mfg-reveal>
      <TechVisual image={image} icon={icon} alt={title} label={`CAT · ${number}`} className="mfg-cat-visual" />
      <div className="mfg-cat-body">
        <div className="mfg-cat-meta">
          <span>{number}</span>
          <span>{products.length} PRODUCTS</span>
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
        <p className="mfg-cat-preview">
          {products.slice(0, 4).join(" · ")}
          {products.length > 4 && <em> +{products.length - 4} more</em>}
        </p>

        <div className="mfg-cat-actions">
          <button type="button" className="mfg-cat-toggle" onClick={onToggle} aria-expanded={open} aria-controls={listId}>
            {open ? "HIDE PRODUCTS" : `VIEW ALL ${products.length} PRODUCTS`}
            <ChevronDown size={15} />
          </button>
          <button type="button" className="mfg-link" onClick={() => onEnquire(readable(title))}>
            ENQUIRE <ArrowRight size={13} />
          </button>
        </div>

        <div className="mfg-cat-list-wrap" id={listId} hidden={!open}>
          <ul className="mfg-cat-list">
            {products.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="mfg-cat-note">Made to order — enquire for availability, materials and lead time.</p>
        </div>
      </div>
    </article>
  );
}

/* 04 — What we manufacture: eight image-led category panels with expandable lists */
function ProductCategories({ onEnquire }) {
  const [openId, setOpenId] = useState(null);
  return (
    <section className="mfg-section mfg-categories" aria-labelledby="mfg-cat-title">
      <header className="mfg-head" data-mfg-reveal>
        <span className="mfg-label">PRODUCT RANGE / 004</span>
        <h2 id="mfg-cat-title">WHAT WE MANUFACTURE</h2>
        <p>Eight product families covering the bicycle, the rider, the workshop and the race paddock — developed and made to order.</p>
      </header>

      <div className="mfg-cat-grid">
        {productCategories.map((c) => (
          <CategoryPanel
            key={c.id}
            category={c}
            open={openId === c.id}
            onToggle={() => setOpenId((o) => (o === c.id ? null : c.id))}
            onEnquire={onEnquire}
          />
        ))}
      </div>
    </section>
  );
}

export default ProductCategories;
