import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { formatMoney, isDemoMode } from "../../lib/shopify";
import placeholder from "../../assets/images/divisions-workshop.webp";
import "./shop.css";

function CartDrawer() {
  const { cart, isOpen, closeCart, updateQuantity, removeItem, busy, error } = useCart();
  const lines = cart?.lines || [];

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  const checkout = () => {
    // Shopify hosts checkout; the cart's checkoutUrl takes the shopper there.
    if (cart?.checkoutUrl) window.location.href = cart.checkoutUrl;
  };

  return (
    <>
      <div className={`cart-overlay ${isOpen ? "is-open" : ""}`} onClick={closeCart} />
      <aside className={`cart-drawer ${isOpen ? "is-open" : ""}`} aria-hidden={!isOpen} aria-label="Shopping cart">
        <header className="cart-header">
          <h2>CART ({cart?.totalQuantity || 0})</h2>
          <button onClick={closeCart} aria-label="Close cart">✕</button>
        </header>

        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link to="/shop" onClick={closeCart} className="btn-primary">BROWSE THE SHOP</Link>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {lines.map((l) => (
                <li key={l.id} className="cart-line">
                  <img src={l.image || placeholder} alt="" className={l.image ? "" : "is-placeholder"} />
                  <div className="cart-line-info">
                    <Link to={`/shop/${l.handle}`} onClick={closeCart}>{l.productTitle}</Link>
                    {l.variantTitle && l.variantTitle !== "Default Title" && <span>{l.variantTitle}</span>}
                    <div className="qty is-small">
                      <button disabled={busy} onClick={() => updateQuantity(l.id, l.quantity - 1).catch(() => {})} aria-label="Decrease">−</button>
                      <span>{l.quantity}</span>
                      <button disabled={busy} onClick={() => updateQuantity(l.id, l.quantity + 1).catch(() => {})} aria-label="Increase">+</button>
                    </div>
                  </div>
                  <div className="cart-line-end">
                    <span>{formatMoney(l.lineTotal)}</span>
                    <button disabled={busy} onClick={() => removeItem(l.id).catch(() => {})}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="cart-footer">
              {error && <p className="form-error">{error}</p>}
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <span>{formatMoney(cart.subtotal)}</span>
              </div>
              <p className="cart-note">Shipping and taxes calculated at checkout.</p>
              <button className="btn-primary" disabled={busy || isDemoMode} onClick={checkout}>
                {isDemoMode ? "CHECKOUT (CONNECT SHOPIFY)" : "CHECKOUT"}
              </button>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}

export default CartDrawer;
