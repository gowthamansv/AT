import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, formatMoney, isDemoMode } from "../lib/shopify";
import placeholder from "../assets/images/divisions-workshop.webp";
import ShopHero from "../components/shop/ShopHero";
import "../components/shop/shop.css";

const SORTS = {
  featured: { label: "Featured", fn: () => 0 },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.price.amount - b.price.amount },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.price.amount - a.price.amount },
  "title-asc": { label: "Name: A–Z", fn: (a, b) => a.title.localeCompare(b.title) },
};

function Shop() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    let cancelled = false;
    getProducts()
      .then((list) => {
        if (cancelled) return;
        setProducts(list);
        setStatus("ready");
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message);
        setStatus("error");
      });
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => category === "All" || p.category === category)
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [products, category, query, sort]);

  const scrollToProducts = () =>
    document.getElementById("shop-products")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const shopCategory = (c) => {
    setCategory(c);
    setQuery("");
    scrollToProducts();
  };

  return (
    <>
      <ShopHero
        products={products}
        status={status}
        demo={isDemoMode}
        onShopAll={() => shopCategory("All")}
        onCategory={shopCategory}
      />

    <main className="shop-page shop-page--after-hero">
      <div className="shop-toolbar" id="shop-products">
        <div className="shop-categories" role="tablist" aria-label="Categories">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              className={category === c ? "is-active" : ""}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="shop-controls">
          <input
            type="search"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {status === "loading" && (
        <div className="shop-grid">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="product-card is-skeleton" />)}
        </div>
      )}

      {status === "error" && (
        <div className="shop-message">
          <h2>Couldn't load products.</h2>
          <p>{error}</p>
        </div>
      )}

      {status === "ready" && visible.length === 0 && (
        <div className="shop-message">
          <h2>No products found.</h2>
          <p>Try another category or search term.</p>
        </div>
      )}

      {status === "ready" && visible.length > 0 && (
        <div className="shop-grid">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </main>
    </>
  );
}

function ProductCard({ product }) {
  return (
    <Link to={`/shop/${product.handle}`} className="product-card">
      <div className="product-card-image">
        <img
          src={product.image || placeholder}
          alt={product.imageAlt}
          loading="lazy"
          className={product.image ? "" : "is-placeholder"}
        />
        {!product.available && <span className="product-badge">SOLD OUT</span>}
        {product.available && product.compareAtPrice && <span className="product-badge is-sale">SALE</span>}
      </div>
      <div className="product-card-info">
        <span className="product-card-category">{product.category}</span>
        <h3>{product.title}</h3>
        <div className="product-card-price">
          <span>{formatMoney(product.price)}</span>
          {product.compareAtPrice && <s>{formatMoney(product.compareAtPrice)}</s>}
        </div>
      </div>
    </Link>
  );
}

export default Shop;
