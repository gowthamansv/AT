/* =================================
   BICYCLE MODEL LIBRARY

   Add a model here when its 3D assets exist. `status: "available"`
   models open the configurator; nothing else is shown as functional.
   (Shape mirrors the future `bicycle_models` / `bicycle_categories` tables.)
================================= */

export const bicycleCategories = [
  { id: "downhill", name: "Downhill MTB" },
  { id: "enduro", name: "Enduro MTB" },
  { id: "trail", name: "Trail MTB" },
  { id: "xc", name: "Cross Country MTB" },
  { id: "road", name: "Road Bikes" },
  { id: "gravel", name: "Gravel Bikes" },
];

export const bicycleModels = [
  {
    slug: "commencal-supreme-dh",
    manufacturer: "Commencal",
    name: "Supreme DH",
    modelYear: null, // confirm with FWF before publishing
    category: "downhill",
    status: "available",
    assetBase: "/models/commencal-supreme-dh",
    summary: "High-pivot downhill platform with idler, 29\" / mixed wheels.",
    modelNote:
      "3D model is an original FWF prototype based on general modern downhill design — not manufacturer CAD or exact Commencal geometry.",
  },
];

export const modelBySlug = (slug) => bicycleModels.find((m) => m.slug === slug) || null;
