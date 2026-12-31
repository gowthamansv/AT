import { useLayoutEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowDown, ArrowRight } from "lucide-react";
import { formatMoney } from "../../lib/shopify";
import blueprint from "../../assets/images/divisions-workshop.webp";
import "./shop-hero.css";

/*
  Shop hero: brand statement, live catalogue stats, category shortcuts
  and a featured product — all derived from the loaded product list.
*/
function ShopHero({ products, status, demo, onShopAll, onCategory }) {
  const root = useRef(null);

  const categories = useMemo(() => {
    const counts = {};
    products.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [products]);

  // Featured: first item on sale, otherwise the first available product
  const featured = useMemo(
    () => products.find((p) => p.available && p.compareAtPrice) || products.find((p) => p.available) || null,
    [products]
  );

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-sh-visual]", { opacity: 0, x: 50, duration: 1.3 })
        .from("[data-sh]", { opacity: 0, y: 30, duration: 0.9, stagger: 0.1 }, 0.1);
    }, root);
    return () => ctx.revert();
  }, []);

  const ready = status === "ready";

  return (
    <section className="sh" ref={root} aria-labelledby="sh-title">
      <div className="sh-grid">
        <div className="sh-copy">
          <span className="sh-label" data-sh>FWF ONLINE STORE / 001</span>
          <h1 id="sh-title" data-sh>
            <span>EQUIP YOUR RIDE.</span>
            <span>PERFORMANCE PARTS &amp; GEAR.</span>
          </h1>
          <p className="sh-desc" data-sh>
            Components, wheels, tools and riding essentials for every discipline — browse the Freewheel Factory catalogue
            and order online.
          </p>

          <div className="sh-actions" data-sh>
            <button type="button" className="sh-btn sh-btn--primary" onClick={onShopAll}>
              SHOP ALL PRODUCTS <ArrowDown size={15} />
            </button>
            <Link to="/services" className="sh-btn">NEED IT FITTED?</Link>
          </div>

          <div className="sh-cats" data-sh>
            <span className="sh-cats-label">SHOP BY CATEGORY</span>
            <div className="sh-cats-list">
              {ready
                ? categories.map(([name, count]) => (
                    <button key={name} type="button" onClick={() => onCategory(name)}>
                      {name} <em>{count}</em>
                    </button>
                  ))
                : Array.from({ length: 4 }).map((_, i) => <span key={i} className="sh-cat-skeleton" />)}
            </div>
          </div>
        </div>

        <div className="sh-visual" data-sh-visual>
          <div className="sh-frame">
            <span className="sh-corner sh-corner--tl" />
            <span className="sh-corner sh-corner--tr" />
            <span className="sh-corner sh-corner--bl" />
            <span className="sh-corner sh-corner--br" />
            <img src={blueprint} alt="" aria-hidden="true" />
          </div>

          {ready && (
            <dl className="sh-stats">
              <div><dt>PRODUCTS</dt><dd>{String(products.length).padStart(2, "0")}</dd></div>
              <div><dt>CATEGORIES</dt><dd>{String(categories.length).padStart(2, "0")}</dd></div>
            </dl>
          )}

          {featured && (
            <Link to={`/shop/${featured.handle}`} className="sh-featured">
              <span className="sh-featured-label">{featured.compareAtPrice ? "ON SALE" : "FEATURED"}</span>
              <strong>{featured.title}</strong>
              <span className="sh-featured-price">
                {formatMoney(featured.price)}
                {featured.compareAtPrice && <s>{formatMoney(featured.compareAtPrice)}</s>}
              </span>
              <ArrowRight size={16} className="sh-featured-arrow" />
            </Link>
          )}
        </div>
      </div>

      <div className="sh-strip" data-sh>
        <Link to="/services">
          <span>WORKSHOP</span> Book professional installation and servicing <ArrowRight size={13} />
        </Link>
        <Link to="/customization">
          <span>CUSTOMIZATION</span> Planning an upgrade or full build? <ArrowRight size={13} />
        </Link>
        {demo && (
          <p className="sh-demo">
            Demo catalogue — connect Shopify in <code>.env.local</code> to show live products.
          </p>
        )}
      </div>
    </section>
  );
}

export default ShopHero;
