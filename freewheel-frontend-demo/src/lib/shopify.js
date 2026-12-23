/* =================================
   FREEWHEEL FACTORY
   SHOPIFY STOREFRONT API CLIENT

   Products, cart and checkout live in Shopify.
   This file talks to the Storefront GraphQL API.

   Configure in .env.local:
     VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
     VITE_SHOPIFY_STOREFRONT_TOKEN=xxxxxxxxxxxxxxxx
     VITE_SHOPIFY_API_VERSION=2026-10   (optional)

   If they are missing, the shop runs in DEMO mode
   with local sample products (see demoProducts.js).
================================= */

import { demoProducts } from "./demoProducts";

const DOMAIN = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const TOKEN = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = import.meta.env.VITE_SHOPIFY_API_VERSION || "2026-10";

export const isDemoMode = !DOMAIN || !TOKEN;

const ENDPOINT = `https://${DOMAIN}/api/${API_VERSION}/graphql.json`;

async function shopifyFetch(query, variables = {}) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Shopify request failed: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  return json.data;
}

/* ---------- Fragments ---------- */

const PRODUCT_CARD = `
  fragment ProductCard on Product {
    id
    handle
    title
    productType
    vendor
    tags
    availableForSale
    featuredImage { url altText }
    priceRange {
      minVariantPrice { amount currencyCode }
    }
    compareAtPriceRange {
      minVariantPrice { amount currencyCode }
    }
  }
`;

const CART_FIELDS = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        cost { totalAmount { amount currencyCode } }
        merchandise {
          ... on ProductVariant {
            id
            title
            image { url altText }
            price { amount currencyCode }
            product { title handle }
          }
        }
      }
    }
  }
`;

/* ---------- Normalisers (one shape for real + demo data) ---------- */

function normaliseProductCard(p) {
  const compare = p.compareAtPriceRange?.minVariantPrice;
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    category: p.productType || "Other",
    vendor: p.vendor,
    tags: p.tags || [],
    available: p.availableForSale,
    image: p.featuredImage?.url || null,
    imageAlt: p.featuredImage?.altText || p.title,
    price: p.priceRange.minVariantPrice,
    compareAtPrice: compare && Number(compare.amount) > 0 ? compare : null,
  };
}

function normaliseCart(cart) {
  if (!cart) return null;
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: cart.cost.subtotalAmount,
    lines: cart.lines.nodes.map((l) => ({
      id: l.id,
      quantity: l.quantity,
      variantId: l.merchandise.id,
      variantTitle: l.merchandise.title,
      productTitle: l.merchandise.product.title,
      handle: l.merchandise.product.handle,
      image: l.merchandise.image?.url || null,
      price: l.merchandise.price,
      lineTotal: l.cost.totalAmount,
    })),
  };
}

/* ---------- Products ---------- */

export async function getProducts({ first = 50 } = {}) {
  if (isDemoMode) return demoProducts.map(demoToCard);

  const data = await shopifyFetch(
    `${PRODUCT_CARD}
     query Products($first: Int!) {
       products(first: $first, sortKey: BEST_SELLING) {
         nodes { ...ProductCard }
       }
     }`,
    { first }
  );
  return data.products.nodes.map(normaliseProductCard);
}

export async function getProductByHandle(handle) {
  if (isDemoMode) {
    const p = demoProducts.find((d) => d.handle === handle);
    return p ? demoToDetail(p) : null;
  }

  const data = await shopifyFetch(
    `query Product($handle: String!) {
       product(handle: $handle) {
         id handle title descriptionHtml productType vendor
         images(first: 10) { nodes { url altText } }
         options { name optionValues { name } }
         variants(first: 100) {
           nodes {
             id title availableForSale
             price { amount currencyCode }
             compareAtPrice { amount currencyCode }
             selectedOptions { name value }
             image { url altText }
           }
         }
       }
     }`,
    { handle }
  );

  const p = data.product;
  if (!p) return null;
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    category: p.productType || "Other",
    vendor: p.vendor,
    descriptionHtml: p.descriptionHtml,
    images: p.images.nodes.map((i) => ({ url: i.url, alt: i.altText || p.title })),
    options: p.options.map((o) => ({
      name: o.name,
      values: o.optionValues.map((v) => v.name),
    })),
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      available: v.availableForSale,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      selectedOptions: v.selectedOptions,
      image: v.image?.url || null,
    })),
  };
}

/* ---------- Cart (Shopify Cart API) ---------- */

export async function createCart(lines = []) {
  const data = await shopifyFetch(
    `${CART_FIELDS}
     mutation CartCreate($lines: [CartLineInput!]) {
       cartCreate(input: { lines: $lines }) {
         cart { ...CartFields }
         userErrors { message }
       }
     }`,
    { lines }
  );
  throwUserErrors(data.cartCreate.userErrors);
  return normaliseCart(data.cartCreate.cart);
}

export async function getCart(cartId) {
  const data = await shopifyFetch(
    `${CART_FIELDS}
     query Cart($cartId: ID!) { cart(id: $cartId) { ...CartFields } }`,
    { cartId }
  );
  return normaliseCart(data.cart);
}

export async function addCartLines(cartId, lines) {
  const data = await shopifyFetch(
    `${CART_FIELDS}
     mutation Add($cartId: ID!, $lines: [CartLineInput!]!) {
       cartLinesAdd(cartId: $cartId, lines: $lines) {
         cart { ...CartFields }
         userErrors { message }
       }
     }`,
    { cartId, lines }
  );
  throwUserErrors(data.cartLinesAdd.userErrors);
  return normaliseCart(data.cartLinesAdd.cart);
}

export async function updateCartLines(cartId, lines) {
  const data = await shopifyFetch(
    `${CART_FIELDS}
     mutation Update($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
       cartLinesUpdate(cartId: $cartId, lines: $lines) {
         cart { ...CartFields }
         userErrors { message }
       }
     }`,
    { cartId, lines }
  );
  throwUserErrors(data.cartLinesUpdate.userErrors);
  return normaliseCart(data.cartLinesUpdate.cart);
}

export async function removeCartLines(cartId, lineIds) {
  const data = await shopifyFetch(
    `${CART_FIELDS}
     mutation Remove($cartId: ID!, $lineIds: [ID!]!) {
       cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
         cart { ...CartFields }
         userErrors { message }
       }
     }`,
    { cartId, lineIds }
  );
  throwUserErrors(data.cartLinesRemove.userErrors);
  return normaliseCart(data.cartLinesRemove.cart);
}

function throwUserErrors(errors) {
  if (errors?.length) throw new Error(errors.map((e) => e.message).join("; "));
}

/* ---------- Helpers ---------- */

export function formatMoney(money) {
  if (!money) return "";
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: money.currencyCode,
  }).format(Number(money.amount));
}

function demoToCard(p) {
  return {
    id: p.id,
    handle: p.handle,
    title: p.title,
    category: p.category,
    vendor: "Freewheel Factory",
    tags: [],
    available: p.variants.some((v) => v.available),
    image: p.images[0]?.url || null,
    imageAlt: p.title,
    price: p.variants[0].price,
    compareAtPrice: p.variants[0].compareAtPrice || null,
  };
}

function demoToDetail(p) {
  return {
    ...p,
    vendor: "Freewheel Factory",
    images: p.images.map((i) => ({ url: i.url, alt: p.title })),
  };
}
