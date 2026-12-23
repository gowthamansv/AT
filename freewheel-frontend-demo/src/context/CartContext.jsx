/* =================================
   CART CONTEXT
   Shopify mode: cart lives in Shopify (Cart API),
   only its id is kept in localStorage.
   Demo mode: cart is kept locally.
================================= */

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  isDemoMode,
  createCart,
  getCart,
  addCartLines,
  updateCartLines,
  removeCartLines,
} from "../lib/shopify";

const CartContext = createContext(null);
const CART_ID_KEY = "freewheel_cart_id";
const DEMO_CART_KEY = "freewheel_demo_cart";

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStorage(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* storage unavailable */ }
}

/* ---------- Demo cart (local only) ---------- */

function buildDemoCart(lines) {
  const currencyCode = lines[0]?.price.currencyCode || "INR";
  const subtotal = lines.reduce((s, l) => s + Number(l.price.amount) * l.quantity, 0);
  return {
    id: "demo-cart",
    checkoutUrl: null,
    totalQuantity: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: { amount: String(subtotal), currencyCode },
    lines: lines.map((l) => ({
      ...l,
      lineTotal: { amount: String(Number(l.price.amount) * l.quantity), currencyCode },
    })),
  };
}

function loadDemoLines() {
  try { return JSON.parse(readStorage(DEMO_CART_KEY)) || []; } catch { return []; }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // Restore cart on load
  useEffect(() => {
    if (isDemoMode) {
      setCart(buildDemoCart(loadDemoLines()));
      return;
    }
    const id = readStorage(CART_ID_KEY);
    if (!id) return;
    getCart(id)
      .then((c) => {
        if (c) setCart(c);
        else writeStorage(CART_ID_KEY, null); // expired / completed cart
      })
      .catch(() => writeStorage(CART_ID_KEY, null));
  }, []);

  const run = useCallback(async (fn) => {
    setBusy(true);
    setError(null);
    try {
      const next = await fn();
      setCart(next);
      return next;
    } catch (e) {
      setError(e.message);
      throw e;
    } finally {
      setBusy(false);
    }
  }, []);

  const saveDemo = (lines) => {
    writeStorage(DEMO_CART_KEY, JSON.stringify(lines));
    return buildDemoCart(lines);
  };

  /**
   * item: { variantId, quantity, productTitle, variantTitle, handle, image, price }
   * Only variantId + quantity are sent to Shopify; the rest is for demo mode.
   */
  const addItem = useCallback(
    (item) =>
      run(async () => {
        if (isDemoMode) {
          const lines = loadDemoLines();
          const existing = lines.find((l) => l.variantId === item.variantId);
          if (existing) existing.quantity += item.quantity;
          else lines.push({ ...item, id: `line-${item.variantId}` });
          return saveDemo(lines);
        }
        const line = { merchandiseId: item.variantId, quantity: item.quantity };
        if (cart?.id) return addCartLines(cart.id, [line]);
        const created = await createCart([line]);
        writeStorage(CART_ID_KEY, created.id);
        return created;
      }).then(() => setIsOpen(true)),
    [cart?.id, run]
  );

  const updateQuantity = useCallback(
    (lineId, quantity) =>
      run(async () => {
        if (isDemoMode) {
          const lines = loadDemoLines()
            .map((l) => (l.id === lineId ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0);
          return saveDemo(lines);
        }
        if (quantity <= 0) return removeCartLines(cart.id, [lineId]);
        return updateCartLines(cart.id, [{ id: lineId, quantity }]);
      }),
    [cart?.id, run]
  );

  const removeItem = useCallback(
    (lineId) =>
      run(async () => {
        if (isDemoMode) return saveDemo(loadDemoLines().filter((l) => l.id !== lineId));
        return removeCartLines(cart.id, [lineId]);
      }),
    [cart?.id, run]
  );

  const value = {
    cart,
    count: cart?.totalQuantity || 0,
    isOpen,
    openCart: () => setIsOpen(true),
    closeCart: () => setIsOpen(false),
    addItem,
    updateQuantity,
    removeItem,
    busy,
    error,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
