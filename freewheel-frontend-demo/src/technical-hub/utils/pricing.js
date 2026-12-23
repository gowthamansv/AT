import { findOption, groupById } from "../data/componentCatalogue";

/* Sums only prices FWF has actually set; `price: null` = on request, never guessed. */
export const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export const priceLabel = (price) => (price == null ? "Price on request" : price === 0 ? "Included" : formatINR(price));

export function calculateBuildPrice(selections) {
  let total = 0;
  let onRequest = 0;
  Object.entries(selections).forEach(([groupId, sel]) => {
    if (groupById[groupId]?.type !== "product") return;
    const o = findOption(groupId, sel.optionId);
    if (!o) return;
    if (o.price == null) onRequest += 1;
    else total += o.price;
  });
  const label = onRequest ? (total > 0 ? `${formatINR(total)} + quote` : "On request") : formatINR(total);
  return { total, onRequest, label };
}
