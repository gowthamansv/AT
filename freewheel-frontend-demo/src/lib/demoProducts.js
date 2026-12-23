/* =================================
   DEMO CATALOGUE
   Used only when Shopify env vars are not set.
   Shape mirrors the normalised Shopify product.
================================= */

const money = (amount) => ({ amount: String(amount), currencyCode: "INR" });

function product(id, handle, title, category, description, variants, compareAt) {
  return {
    id: `demo-${id}`,
    handle,
    title,
    category,
    descriptionHtml: `<p>${description}</p>`,
    images: [],
    options: variants.length > 1 ? [{ name: "Option", values: variants.map((v) => v[0]) }] : [],
    variants: variants.map(([name, price, available = true], i) => ({
      id: `demo-${id}-v${i}`,
      title: name,
      available,
      price: money(price),
      compareAtPrice: compareAt ? money(compareAt) : null,
      selectedOptions: [{ name: "Option", value: name }],
      image: null,
    })),
  };
}

export const demoProducts = [
  product(1, "carbon-aero-handlebar", "Carbon Aero Handlebar", "Components",
    "Unidirectional carbon drop bar with an aero top section and internal routing.",
    [["400 mm", 18900], ["420 mm", 18900], ["440 mm", 18900, false]], 22500),
  product(2, "ceramic-bottom-bracket", "Ceramic Bottom Bracket", "Components",
    "Ceramic hybrid bearings in a threaded BSA shell for low-friction, long-life rotation.",
    [["BSA 68 mm", 12400], ["T47", 13900]]),
  product(3, "tubeless-race-tyre", "Tubeless Race Tyre", "Wheels & Tyres",
    "Supple 120 TPI casing with puncture protection, set up tubeless in minutes.",
    [["700 × 28c", 5200], ["700 × 32c", 5400]]),
  product(4, "carbon-wheelset-45", "Carbon Wheelset 45", "Wheels & Tyres",
    "45 mm deep hookless carbon rims laced to ratchet hubs. 1,420 g a pair.",
    [["Shimano HG", 124000], ["SRAM XDR", 124000]], 139000),
  product(5, "workshop-torque-wrench", "Workshop Torque Wrench", "Tools",
    "2–24 Nm click-type wrench with a bit set covering every carbon-safe bolt.",
    [["Standard", 7800]]),
  product(6, "chain-care-kit", "Chain Care Kit", "Maintenance",
    "Degreaser, wax lube and a chain checker — everything for a quiet drivetrain.",
    [["Kit", 2900]]),
  product(7, "aero-bottle-cage", "Aero Bottle Cage", "Accessories",
    "Side-entry carbon cage, 18 g, with a firm grip on rough roads.",
    [["Matte Black", 3400], ["Gloss Red", 3400]]),
  product(8, "rear-radar-light", "Rear Radar Light", "Accessories",
    "Daytime-visible tail light that warns you of vehicles approaching from behind.",
    [["Standard", 16500, false]]),
];
