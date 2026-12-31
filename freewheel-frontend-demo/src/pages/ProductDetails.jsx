import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductByHandle, formatMoney } from "../lib/shopify";
import { useCart } from "../context/CartContext";
import placeholder from "../assets/images/divisions-workshop.webp";
import "../components/shop/shop.css";

function ProductDetails() {
  const { handle } = useParams();
  const { addItem, busy, error: cartError } = useCart();

  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [selected, setSelected] = useState({});
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    getProductByHandle(handle)
      .then((p) => {
        if (cancelled) return;
        if (!p) return setStatus("notfound");
        setProduct(p);
        // Preselect the first available variant's options
        const first = p.variants.find((v) => v.available) || p.variants[0];
        setSelected(Object.fromEntries(first.selectedOptions.map((o) => [o.name, o.value])));
        setImageIndex(0);
        setQuantity(1);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => { cancelled = true; };
  }, [handle]);

  const variant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find((v) =>
        v.selectedOptions.every((o) => selected[o.name] === o.value)
      ) || product.variants[0]
    );
  }, [product, selected]);

  if (status === "loading") return <main className="pdp-page"><div className="pdp-loading">Loading…</div></main>;
  if (status !== "ready") {
    return (
      <main className="pdp-page">
        <div className="shop-message">
          <h2>{status === "notfound" ? "Product not found." : "Couldn't load this product."}</h2>
          <Link to="/shop" className="pdp-back">← Back to shop</Link>
        </div>
      </main>
    );
  }

  const images = product.images.length ? product.images : [{ url: placeholder, alt: product.title, placeholder: true }];
  const mainImage = variant?.image ? { url: variant.image, alt: product.title } : images[imageIndex];
  const hasOptions = product.options.length > 0 && !(product.options.length === 1 && product.options[0].values.length === 1);

  const handleAdd = () => {
    addItem({
      variantId: variant.id,
      quantity,
      productTitle: product.title,
      variantTitle: variant.title,
      handle: product.handle,
      image: variant.image || product.images[0]?.url || null,
      price: variant.price,
    }).catch(() => {});
  };

  return (
    <main className="pdp-page">
      <Link to="/shop" className="pdp-back">← Back to shop</Link>

      <div className="pdp-layout">
        <div className="pdp-gallery">
          <div className="pdp-main-image">
            <img src={mainImage.url} alt={mainImage.alt} className={mainImage.placeholder ? "is-placeholder" : ""} />
          </div>
          {images.length > 1 && (
            <div className="pdp-thumbs">
              {images.map((img, i) => (
                <button
                  key={img.url}
                  className={i === imageIndex ? "is-active" : ""}
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                >
                  <img src={img.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          <span className="product-card-category">{product.category}</span>
          <h1>{product.title}</h1>

          <div className="pdp-price">
            <span>{formatMoney(variant.price)}</span>
            {variant.compareAtPrice && Number(variant.compareAtPrice.amount) > Number(variant.price.amount) && (
              <s>{formatMoney(variant.compareAtPrice)}</s>
            )}
          </div>

          {hasOptions && product.options.map((opt) => (
            <fieldset key={opt.name} className="pdp-option">
              <legend>{opt.name}</legend>
              <div>
                {opt.values.map((value) => {
                  const match = product.variants.find((v) =>
                    v.selectedOptions.every((o) =>
                      o.name === opt.name ? o.value === value : selected[o.name] === o.value
                    )
                  );
                  return (
                    <button
                      key={value}
                      className={`${selected[opt.name] === value ? "is-active" : ""} ${match && !match.available ? "is-unavailable" : ""}`}
                      onClick={() => setSelected({ ...selected, [opt.name]: value })}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="pdp-buy">
            <div className="qty">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity">+</button>
            </div>
            <button className="btn-primary" disabled={!variant.available || busy} onClick={handleAdd}>
              {!variant.available ? "SOLD OUT" : busy ? "ADDING…" : "ADD TO CART"}
            </button>
          </div>
          {cartError && <p className="form-error">{cartError}</p>}

          <div className="pdp-description" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
