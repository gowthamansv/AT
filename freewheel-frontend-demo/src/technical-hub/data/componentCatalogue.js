/* =================================================================
   FWF TECHNICAL HUB — COMPONENT CATALOGUE (Commencal Supreme DH)

   Real manufacturers and products. Specifications are summarised from
   manufacturer product information and must be verified against FWF
   inventory before quoting. `value: null` → "TBC"; `price: null` →
   "Price on request" (prices are set by FWF, never guessed).

   Group types
   - product : options are parts; `asset` = 3D asset id in the model manifest
   - colour  : paints a material zone of the 3D model (swatches + custom)
   - finish  : surface finish for a zone (gloss / matte / metallic / satin)

   `compat` fields feed utils/compatibility.js.
   Shape mirrors future Supabase tables (component_categories,
   bicycle_components, component_compatibility).
================================================================= */

const spec = (label, value = null) => ({ label, value });

const PAINT = [
  { id: "stealth-black", name: "Stealth Black", hex: "#141414" },
  { id: "race-red", name: "Race Red", hex: "#c40500" },
  { id: "arctic-white", name: "Arctic White", hex: "#e8e8e8" },
  { id: "gunmetal", name: "Gunmetal", hex: "#4b5057" },
  { id: "raw-silver", name: "Raw Silver", hex: "#a8abb0" },
  { id: "deep-blue", name: "Deep Blue", hex: "#16305e" },
  { id: "olive", name: "Olive", hex: "#4c5233" },
  { id: "signal-orange", name: "Signal Orange", hex: "#e2560f" },
];
const ANODISED = [
  { id: "black", name: "Black", hex: "#141414" },
  { id: "red", name: "Red", hex: "#b30a05" },
  { id: "white", name: "White", hex: "#e6e6e6" },
  { id: "orange", name: "Orange", hex: "#d9590f" },
  { id: "gold", name: "Gold", hex: "#c9a227" },
  { id: "blue", name: "Blue", hex: "#1f4fa0" },
];
const FINISHES = [
  { id: "gloss", name: "Gloss", specs: [spec("Sheen", "High-gloss clear coat")] },
  { id: "matte", name: "Matte", specs: [spec("Sheen", "Flat matte clear coat")] },
  { id: "satin", name: "Satin", specs: [spec("Sheen", "Semi-matte")] },
  { id: "metallic", name: "Metallic", specs: [spec("Sheen", "Metallic flake with clear coat")] },
];

export const componentCatalogue = [
  /* ---------------- FRAME ---------------- */
  {
    id: "frame",
    name: "Frame",
    icon: "Bike",
    focus: "overview",
    groups: [
      {
        id: "frame",
        label: "Frame",
        type: "product",
        options: [
          {
            id: "commencal-supreme-dh-frame",
            asset: "commencal-supreme-dh-frame",
            brand: "Commencal",
            model: "Supreme DH frame",
            price: null,
            specs: [
              spec("Discipline", "Downhill"),
              spec("Material", "Aluminium"),
              spec("Suspension design", "High-pivot with idler"),
              spec("Wheel configuration", "29\" or mixed (MX)"),
              spec("Rear travel"),
              spec("Bottom bracket", "83 mm threaded"),
              spec("Rear axle", "157 × 12 mm"),
              spec("Seatpost diameter"),
              spec("Head angle"),
              spec("Reach"),
            ],
            variants: [{ key: "size", label: "Frame size", values: ["S", "M", "L", "XL"], default: "M" }],
            compat: { rearAxle: "157x12", bb: "83-bsa", wheel: ["29", "mx"], headtube: "dual-crown", iscg: null, seatpost: null },
          },
        ],
      },
      { id: "framePaint", label: "Frame colour", type: "colour", zone: "paint_frame", swatches: PAINT, allowCustom: true },
      { id: "frameFinish", label: "Paint finish", type: "finish", zone: "paint_frame", options: FINISHES },
      {
        id: "graphics",
        label: "Decals & graphics",
        type: "product",
        options: [
          { id: "graphics-white", brand: "—", model: "White decals", price: null, decal: { visible: true, hex: "#f2f2f2" }, specs: [spec("Style", "Contrast white")] },
          { id: "graphics-red", brand: "—", model: "FWF red decals", price: null, decal: { visible: true, hex: "#e10600" }, specs: [spec("Style", "Red accent")] },
          { id: "graphics-tonal", brand: "—", model: "Tone-on-tone", price: null, decal: { visible: true, tonal: true }, specs: [spec("Style", "Subtle, same-colour graphics")] },
          { id: "graphics-none", brand: "—", model: "No decals", price: 0, decal: { visible: false }, specs: [spec("Style", "Clean frame")] },
        ],
      },
    ],
  },

  /* ---------------- SUSPENSION ---------------- */
  {
    id: "suspension",
    name: "Suspension",
    icon: "Activity",
    focus: "suspension",
    groups: [
      {
        id: "fork",
        label: "Front fork",
        type: "product",
        options: [
          {
            id: "fox-40-factory", asset: "fox-40-factory", brand: "FOX", model: "40 Factory GRIP2", price: null,
            specs: [spec("Type", "Dual-crown downhill"), spec("Travel", "203 mm"), spec("Stanchions", "40 mm, Kashima coat"), spec("Spring", "Air (FLOAT)"), spec("Damper", "GRIP2"), spec("Adjustments", "HSC · LSC · HSR · LSR"), spec("Wheel size", "27.5\" / 29\""), spec("Axle", "20 × 110 mm"), spec("Steerer", "1-1/8\" straight")],
            compat: { frontAxle: "20x110", steerer: "1-1/8", crown: "dual", wheel: ["27.5", "29"] },
          },
          {
            id: "rockshox-boxxer-ultimate", asset: "rockshox-boxxer-ultimate", brand: "RockShox", model: "BoXXer Ultimate", price: null,
            specs: [spec("Type", "Dual-crown downhill"), spec("Travel", "200 mm"), spec("Stanchions", "35 mm"), spec("Spring", "Air (DebonAir+)"), spec("Damper", "Charger 3 RC2"), spec("Adjustments", "HSC · LSC · Rebound"), spec("Wheel size", "27.5\" / 29\""), spec("Axle", "20 × 110 mm"), spec("Steerer", "1-1/8\" straight")],
            compat: { frontAxle: "20x110", steerer: "1-1/8", crown: "dual", wheel: ["27.5", "29"] },
          },
          {
            id: "ohlins-dh38", asset: "ohlins-dh38", brand: "Öhlins", model: "DH38 m.1", price: null,
            specs: [spec("Type", "Dual-crown downhill"), spec("Travel"), spec("Stanchions", "38 mm"), spec("Spring", "Air"), spec("Damper", "TTX cartridge"), spec("Adjustments", "HSC · LSC · Rebound"), spec("Wheel size", "27.5\" / 29\""), spec("Axle", "20 × 110 mm"), spec("Steerer", "1-1/8\" straight")],
            compat: { frontAxle: "20x110", steerer: "1-1/8", crown: "dual", wheel: ["27.5", "29"] },
          },
        ],
      },
      {
        id: "shock",
        label: "Rear shock",
        type: "product",
        options: [
          { id: "fox-dhx2-factory", asset: "fox-dhx2-factory", brand: "FOX", model: "DHX2 Factory", price: null, specs: [spec("Spring", "Coil"), spec("Reservoir", "Piggyback"), spec("Adjustments", "HSC · LSC · HSR · LSR"), spec("Size", "Matched to frame")], compat: { spring: "coil" } },
          { id: "rockshox-super-deluxe-coil", asset: "rockshox-super-deluxe-coil", brand: "RockShox", model: "Super Deluxe Coil Ultimate", price: null, specs: [spec("Spring", "Coil"), spec("Reservoir", "Inline"), spec("Adjustments", "LSC · Rebound · Hydraulic bottom-out"), spec("Size", "Matched to frame")], compat: { spring: "coil" } },
          { id: "ohlins-ttx22m", asset: "ohlins-ttx22m", brand: "Öhlins", model: "TTX22M Coil", price: null, specs: [spec("Spring", "Coil"), spec("Reservoir", "Side-mounted"), spec("Adjustments", "HSC · LSC · Rebound"), spec("Size", "Matched to frame")], compat: { spring: "coil" } },
          { id: "fox-float-x2-factory", asset: "fox-float-x2-factory", brand: "FOX", model: "FLOAT X2 Factory", price: null, specs: [spec("Spring", "Air"), spec("Reservoir", "Piggyback"), spec("Adjustments", "HSC · LSC · HSR · LSR"), spec("Size", "Matched to frame")], compat: { spring: "air" } },
        ],
      },
      { id: "forkColour", label: "Fork lowers colour", type: "colour", zone: "fork_lowers", swatches: ANODISED, allowCustom: true },
      { id: "springColour", label: "Shock spring colour", type: "colour", zone: "shock_spring", swatches: ANODISED, allowCustom: true },
    ],
  },

  /* ---------------- WHEELS & TYRES ---------------- */
  {
    id: "wheels",
    name: "Wheels",
    icon: "CircleDot",
    focus: "wheels",
    groups: [
      {
        id: "rims",
        label: "Rims",
        type: "product",
        options: [
          { id: "dt-swiss-fr-560", asset: "dt-swiss-fr-560", brand: "DT Swiss", model: "FR 560", price: null, specs: [spec("Material", "Aluminium"), spec("Use", "Downhill / freeride"), spec("Internal width"), spec("Tubeless", "Tubeless-ready")], variants: [{ key: "wheelSize", label: "Wheel size", values: ["29\" / 29\"", "29\" / 27.5\" (MX)"] }] },
          { id: "stans-flow-ex3", asset: "stans-flow-ex3", brand: "Stan's NoTubes", model: "Flow EX3", price: null, specs: [spec("Material", "Aluminium"), spec("Use", "Downhill / enduro"), spec("Internal width"), spec("Tubeless", "Tubeless-ready")], variants: [{ key: "wheelSize", label: "Wheel size", values: ["29\" / 29\"", "29\" / 27.5\" (MX)"] }] },
          { id: "santa-cruz-reserve-30-dh", asset: "santa-cruz-reserve-30-dh", brand: "Santa Cruz Reserve", model: "Reserve 30 DH", price: null, specs: [spec("Material", "Carbon fibre"), spec("Use", "Downhill"), spec("Internal width", "30 mm"), spec("Tubeless", "Tubeless-ready")], variants: [{ key: "wheelSize", label: "Wheel size", values: ["29\" / 29\"", "29\" / 27.5\" (MX)"] }] },
        ],
      },
      { id: "rimColour", label: "Rim colour", type: "colour", zone: "rim", swatches: ANODISED, allowCustom: true },
      {
        id: "hubs",
        label: "Hubs",
        type: "product",
        options: [
          { id: "hope-pro-5", assets: { front: "hope-pro-5-front", rear: "hope-pro-5-rear" }, brand: "Hope Technology", model: "Pro 5", price: null, specs: [spec("Front axle", "20 × 110 mm"), spec("Rear axle", "157 × 12 mm"), spec("Freehub options", "Shimano HG / SRAM XD")], compat: { frontAxle: "20x110", rearAxle: "157x12", drivers: ["hg", "xd"] } },
          { id: "dt-swiss-350", assets: { front: "dt-swiss-350-front", rear: "dt-swiss-350-rear" }, brand: "DT Swiss", model: "350", price: null, specs: [spec("Front axle", "20 × 110 mm"), spec("Rear axle", "157 × 12 mm"), spec("Freehub options", "Shimano HG / SRAM XD")], compat: { frontAxle: "20x110", rearAxle: "157x12", drivers: ["hg", "xd"] } },
          { id: "industry-nine-hydra", assets: { front: "industry-nine-hydra-front", rear: "industry-nine-hydra-rear" }, brand: "Industry Nine", model: "Hydra", price: null, specs: [spec("Front axle", "20 × 110 mm"), spec("Rear axle", "157 × 12 mm"), spec("Engagement", "690 points"), spec("Freehub options", "Shimano HG / SRAM XD")], compat: { frontAxle: "20x110", rearAxle: "157x12", drivers: ["hg", "xd"] } },
        ],
      },
      {
        id: "spokes",
        label: "Spokes",
        type: "product",
        options: [
          { id: "dt-swiss-competition", asset: "spokes-32", brand: "DT Swiss", model: "Competition", price: null, specs: [spec("Profile", "Double-butted 2.0 / 1.8 / 2.0 mm"), spec("Count", "32 per wheel")] },
          { id: "dt-swiss-alpine-iii", asset: "spokes-32", brand: "DT Swiss", model: "Alpine III", price: null, specs: [spec("Profile", "Triple-butted 2.34 / 1.8 / 2.0 mm"), spec("Count", "32 per wheel")] },
          { id: "sapim-race", asset: "spokes-32", brand: "Sapim", model: "Race", price: null, specs: [spec("Profile", "Double-butted 2.0 / 1.8 / 2.0 mm"), spec("Count", "32 per wheel")] },
        ],
      },
      {
        id: "tyreFront",
        label: "Front tyre",
        type: "product",
        options: [
          { id: "maxxis-assegai-f", asset: "maxxis-assegai", brand: "Maxxis", model: "Assegai", price: null, specs: [spec("Casing", "DH"), spec("Compound", "3C MaxxGrip"), spec("Width", "2.5\" WT"), spec("Tread", "Dense paired centre knobs, supported shoulders")] },
          { id: "maxxis-minion-dhf-f", asset: "maxxis-minion-dhf", brand: "Maxxis", model: "Minion DHF", price: null, specs: [spec("Casing", "DH"), spec("Compound", "3C MaxxGrip"), spec("Width", "2.5\" WT"), spec("Tread", "Alternating centre, open transition, large shoulders")] },
          { id: "schwalbe-magic-mary-f", asset: "schwalbe-magic-mary", brand: "Schwalbe", model: "Magic Mary", price: null, specs: [spec("Casing", "Super Downhill"), spec("Compound", "ADDIX Ultra Soft"), spec("Width", "2.4\""), spec("Tread", "Tall, widely spaced knobs")] },
        ],
      },
      {
        id: "tyreRear",
        label: "Rear tyre",
        type: "product",
        options: [
          { id: "maxxis-minion-dhr2-r", asset: "maxxis-minion-dhr2", brand: "Maxxis", model: "Minion DHR II", price: null, specs: [spec("Casing", "DH"), spec("Compound", "3C MaxxGrip"), spec("Width", "2.4\" WT"), spec("Tread", "Paired ramped centre, big shoulders")] },
          { id: "maxxis-assegai-r", asset: "maxxis-assegai", brand: "Maxxis", model: "Assegai", price: null, specs: [spec("Casing", "DH"), spec("Compound", "3C MaxxGrip"), spec("Width", "2.5\" WT")] },
          { id: "schwalbe-big-betty-r", asset: "schwalbe-big-betty", brand: "Schwalbe", model: "Big Betty", price: null, specs: [spec("Casing", "Super Downhill"), spec("Compound", "ADDIX Soft"), spec("Width", "2.4\""), spec("Tread", "Dense, low-profile knobs")] },
        ],
      },
    ],
  },

  /* ---------------- DRIVETRAIN ---------------- */
  {
    id: "drivetrain",
    name: "Drivetrain",
    icon: "Cog",
    focus: "drivetrain",
    groups: [
      {
        id: "derailleur",
        label: "Rear derailleur",
        type: "product",
        options: [
          { id: "sram-x01-dh-rd", asset: "sram-x01-dh-rd", brand: "SRAM", model: "X01 DH 7-speed", price: null, specs: [spec("Speeds", "7"), spec("Cage", "Short"), spec("Clutch", "Roller bearing clutch")], compat: { system: "sram-dh7" } },
          { id: "shimano-saint-rd-m820", asset: "shimano-saint-rd-m820", brand: "Shimano", model: "Saint RD-M820 (SS)", price: null, specs: [spec("Speeds", "10"), spec("Cage", "Short (SS)"), spec("Clutch", "SHADOW RD+")], compat: { system: "shimano-10" } },
        ],
      },
      {
        id: "cassette",
        label: "Cassette",
        type: "product",
        options: [
          { id: "sram-xg-795", asset: "sram-xg-795", brand: "SRAM", model: "XG-795 DH", price: null, specs: [spec("Speeds", "7"), spec("Range", "10–24T"), spec("Driver", "XD")], compat: { system: "sram-dh7", driver: "xd" } },
          { id: "shimano-10s-dh", asset: "shimano-10s-dh", brand: "Shimano", model: "10-speed cassette", price: null, specs: [spec("Speeds", "10"), spec("Range"), spec("Driver", "Shimano HG")], compat: { system: "shimano-10", driver: "hg" } },
        ],
      },
      {
        id: "chain",
        label: "Chain",
        type: "product",
        options: [
          { id: "sram-pc-1130", brand: "SRAM", model: "PC-1130", price: null, specs: [spec("Speed rating", "11-speed (used with SRAM 7-speed DH)"), spec("Connector", "PowerLock")], compat: { system: "sram-dh7" } },
          { id: "shimano-cn-hg95", brand: "Shimano", model: "CN-HG95", price: null, specs: [spec("Speed rating", "10-speed"), spec("Connector", "Quick-link / pin")], compat: { system: "shimano-10" } },
        ],
      },
      {
        id: "chainring",
        label: "Chainring",
        type: "product",
        options: [
          { id: "sram-x-sync-34", asset: "sram-x-sync-34", brand: "SRAM", model: "X-SYNC Direct Mount 34T", price: null, specs: [spec("Teeth", "34T"), spec("Mount", "SRAM direct mount"), spec("Profile", "Narrow-wide")], compat: { mount: "sram-dm" } },
          { id: "sram-x-sync-36", asset: "sram-x-sync-36", brand: "SRAM", model: "X-SYNC Direct Mount 36T", price: null, specs: [spec("Teeth", "36T"), spec("Mount", "SRAM direct mount"), spec("Profile", "Narrow-wide")], compat: { mount: "sram-dm" } },
        ],
      },
      {
        id: "shifter",
        label: "Shifter",
        type: "product",
        options: [
          { id: "sram-x01-dh-shifter", asset: "sram-x01-dh-shifter", brand: "SRAM", model: "X01 DH Trigger", price: null, specs: [spec("Speeds", "7"), spec("Mount", "Clamp / MatchMaker X")], compat: { system: "sram-dh7" } },
          { id: "shimano-saint-sl-m820", asset: "shimano-saint-sl-m820", brand: "Shimano", model: "Saint SL-M820", price: null, specs: [spec("Speeds", "10"), spec("Mount", "Clamp / I-SPEC")], compat: { system: "shimano-10" } },
        ],
      },
    ],
  },

  /* ---------------- CRANKSET ---------------- */
  {
    id: "crankset",
    name: "Crankset",
    icon: "Settings2",
    focus: "drivetrain",
    groups: [
      {
        id: "crankset",
        label: "Crankset",
        type: "product",
        options: [
          { id: "sram-x01-dh-crank", asset: "sram-x01-dh-crank", brand: "SRAM", model: "X01 DH Crankset", price: null, specs: [spec("Arms", "Carbon"), spec("Spindle", "DUB"), spec("Length", "165 mm"), spec("BB shell", "83 mm"), spec("Chainring mount", "SRAM direct mount")], compat: { bb: "83-bsa", ringMount: "sram-dm" } },
          { id: "shimano-saint-crank", asset: "shimano-saint-crank", brand: "Shimano", model: "Saint Crankset (M820 series)", price: null, specs: [spec("Arms", "Aluminium"), spec("Spindle", "HOLLOWTECH II"), spec("Length", "165 mm"), spec("BB shell", "83 mm version"), spec("Chainring mount", "Shimano")], compat: { bb: "83-bsa", ringMount: "shimano" } },
        ],
      },
      { id: "crankColour", label: "Crank arm colour", type: "colour", zone: "crank_finish", swatches: ANODISED, allowCustom: true },
    ],
  },

  /* ---------------- BRAKES ---------------- */
  {
    id: "brakes",
    name: "Braking",
    icon: "Disc",
    focus: "brakes",
    groups: [
      ...["front", "rear"].map((pos) => ({
        id: `${pos}Caliper`,
        label: `${pos === "front" ? "Front" : "Rear"} caliper`,
        type: "product",
        options: [
          { id: `shimano-saint-${pos}`, asset: "shimano-saint-br-m820-caliper", brand: "Shimano", model: "Saint BR-M820 caliper", price: null, specs: [spec("Pistons", "4"), spec("Fluid", "Mineral oil"), spec("Mount", "Post mount"), spec("Rotor thickness", "1.8 mm")], compat: { fluid: "mineral", rotorThickness: 1.8 } },
          { id: `sram-maven-${pos}`, asset: "sram-maven-ultimate-caliper", brand: "SRAM", model: "Maven caliper", price: null, specs: [spec("Pistons", "4"), spec("Fluid", "Mineral oil"), spec("Mount", "Post mount"), spec("Rotor thickness")], compat: { fluid: "mineral" } },
          { id: `sram-code-${pos}`, asset: "sram-code-rsc-caliper", brand: "SRAM", model: "Code caliper", price: null, specs: [spec("Pistons", "4"), spec("Fluid", "DOT 5.1"), spec("Mount", "Post mount"), spec("Rotor thickness")], compat: { fluid: "dot" } },
          { id: `hope-tech-4-v4-${pos}`, asset: "hope-tech-4-v4-caliper", brand: "Hope Technology", model: "V4 caliper", price: null, specs: [spec("Pistons", "4"), spec("Fluid", "DOT 5.1"), spec("Mount", "Post mount"), spec("Rotor thickness")], compat: { fluid: "dot" } },
        ],
      })),
      {
        id: "levers",
        label: "Brake levers",
        type: "product",
        options: [
          { id: "shimano-saint-lever", asset: "shimano-saint-br-m820-lever", brand: "Shimano", model: "Saint BL-M820", price: null, specs: [spec("Fluid", "Mineral oil"), spec("Adjust", "Tool-free reach, Servo-Wave")], compat: { fluid: "mineral" } },
          { id: "sram-maven-lever", asset: "sram-maven-ultimate-lever", brand: "SRAM", model: "Maven Ultimate", price: null, specs: [spec("Fluid", "Mineral oil"), spec("Adjust", "Reach and contact point")], compat: { fluid: "mineral" } },
          { id: "sram-code-rsc-lever", asset: "sram-code-rsc-lever", brand: "SRAM", model: "Code RSC", price: null, specs: [spec("Fluid", "DOT 5.1"), spec("Adjust", "SwingLink, reach and contact point")], compat: { fluid: "dot" } },
          { id: "hope-tech-4-lever", asset: "hope-tech-4-v4-lever", brand: "Hope Technology", model: "Tech 4", price: null, specs: [spec("Fluid", "DOT 5.1"), spec("Adjust", "Reach and bite point")], compat: { fluid: "dot" } },
        ],
      },
      ...["front", "rear"].map((pos) => ({
        id: `${pos}Rotor`,
        label: `${pos === "front" ? "Front" : "Rear"} rotor`,
        type: "product",
        options: [
          { id: `sram-hs2-${pos}`, asset: "sram-hs2", brand: "SRAM", model: "HS2", price: null, specs: [spec("Thickness", "2.0 mm"), spec("Mount", "6-bolt")], variants: [{ key: "size", label: "Rotor size", values: ["200 mm", "220 mm"] }], compat: { thickness: 2.0 } },
          { id: `shimano-rt-mt800-${pos}`, asset: "shimano-rt-mt800", brand: "Shimano", model: "RT-MT800 ICE-TECH FREEZA", price: null, specs: [spec("Thickness", "1.8 mm"), spec("Mount", "Centerlock")], variants: [{ key: "size", label: "Rotor size", values: ["203 mm"] }], compat: { thickness: 1.8 } },
          { id: `hope-floating-${pos}`, asset: "hope-floating", brand: "Hope Technology", model: "Floating Disc", price: null, specs: [spec("Thickness"), spec("Mount", "6-bolt")], variants: [{ key: "size", label: "Rotor size", values: ["203 mm", "220 mm"] }], compat: {} },
        ],
      })),
    ],
  },

  /* ---------------- COCKPIT ---------------- */
  {
    id: "cockpit",
    name: "Cockpit",
    icon: "Navigation",
    focus: "cockpit",
    groups: [
      {
        id: "handlebar",
        label: "Handlebar",
        type: "product",
        options: [
          { id: "renthal-fatbar-35", asset: "renthal-fatbar-35", brand: "Renthal", model: "Fatbar 35", price: null, specs: [spec("Clamp", "35 mm"), spec("Material", "Aluminium"), spec("Rise options", "10 / 20 / 30 / 40 mm")], variants: [{ key: "width", label: "Width", values: ["760 mm", "780 mm", "800 mm"], default: "800 mm" }], compat: { clamp: 35 } },
          { id: "renthal-fatbar-carbon-35", asset: "renthal-fatbar-carbon-35", brand: "Renthal", model: "Fatbar Carbon 35", price: null, specs: [spec("Clamp", "35 mm"), spec("Material", "Carbon fibre"), spec("Rise options", "10 / 20 / 30 / 40 mm")], variants: [{ key: "width", label: "Width", values: ["760 mm", "780 mm", "800 mm"], default: "800 mm" }], compat: { clamp: 35 } },
        ],
      },
      {
        id: "stem",
        label: "Stem",
        type: "product",
        options: [
          { id: "renthal-integra-35", asset: "renthal-integra-35", brand: "Renthal", model: "Integra 35", price: null, specs: [spec("Type", "Direct mount (dual crown)"), spec("Bar clamp", "35 mm"), spec("Length")], compat: { clamp: 35, mount: "dual-crown" } },
          { id: "race-face-atlas-dm", asset: "race-face-atlas-dm", brand: "Race Face", model: "Atlas Direct Mount", price: null, specs: [spec("Type", "Direct mount (dual crown)"), spec("Bar clamp"), spec("Length")], compat: { clamp: null, mount: "dual-crown" } },
        ],
      },
      {
        id: "grips",
        label: "Grips",
        type: "product",
        options: [
          { id: "odi-elite-pro", asset: "odi-elite-pro", brand: "ODI", model: "Elite Pro Lock-On", price: null, specs: [spec("Type", "Lock-on, single clamp")] },
          { id: "odi-ruffian", asset: "odi-ruffian", brand: "ODI", model: "Ruffian Lock-On", price: null, specs: [spec("Type", "Lock-on, dual clamp")] },
          { id: "renthal-traction-lock-on", asset: "renthal-traction-lock-on", brand: "Renthal", model: "Traction Lock-On", price: null, specs: [spec("Type", "Lock-on"), spec("Compounds", "Ultra Tacky / Soft")] },
        ],
      },
    ],
  },

  /* ---------------- SEATING ---------------- */
  {
    id: "seating",
    name: "Seating",
    icon: "Armchair",
    focus: "seat",
    groups: [
      {
        id: "saddle",
        label: "Saddle",
        type: "product",
        options: [
          { id: "sdg-bel-air-3", asset: "sdg-bel-air-3", brand: "SDG Components", model: "Bel-Air 3.0", price: null, specs: [spec("Rails", "Lux-Alloy / Ti-Alloy / Carbon (by version)")] },
          { id: "wtb-volt", asset: "wtb-volt", brand: "WTB", model: "Volt", price: null, specs: [spec("Rails", "Steel / Cro-Mo / Titanium (by version)")] },
        ],
      },
      {
        id: "seatpost",
        label: "Seatpost",
        type: "product",
        options: [
          { id: "thomson-elite", asset: "thomson-elite", brand: "Thomson", model: "Elite (rigid)", price: null, specs: [spec("Type", "Rigid alloy")], variants: [{ key: "diameter", label: "Diameter", values: ["30.9 mm", "31.6 mm", "34.9 mm"], default: "31.6 mm" }], compat: {} },
          { id: "race-face-chester", asset: "race-face-chester", brand: "Race Face", model: "Chester (rigid)", price: null, specs: [spec("Type", "Rigid alloy")], variants: [{ key: "diameter", label: "Diameter", values: ["30.9 mm", "31.6 mm"], default: "31.6 mm" }], compat: {} },
        ],
      },
    ],
  },

  /* ---------------- ACCESSORIES ---------------- */
  {
    id: "accessories",
    name: "Accessories",
    icon: "Package",
    focus: "drivetrain",
    groups: [
      {
        id: "pedals",
        label: "Pedals",
        type: "product",
        options: [
          { id: "crankbrothers-mallet-dh", asset: "crankbrothers-mallet-dh", brand: "Crankbrothers", model: "Mallet DH", price: null, specs: [spec("Type", "Clipless with platform")] },
          { id: "crankbrothers-stamp-7", asset: "crankbrothers-stamp-7", brand: "Crankbrothers", model: "Stamp 7", price: null, specs: [spec("Type", "Flat"), spec("Body", "Aluminium")] },
          { id: "oneup-aluminium-flat", asset: "oneup-aluminium-flat", brand: "OneUp Components", model: "Aluminum Flat", price: null, specs: [spec("Type", "Flat"), spec("Body", "Aluminium")] },
        ],
      },
      {
        id: "chainguide",
        label: "Chain guide",
        type: "product",
        optional: true,
        options: [
          { id: "e13-lg1-race", asset: "e13-lg1-race", brand: "e*thirteen", model: "LG1 Race", price: null, specs: [spec("Mount", "ISCG-05"), spec("Bash guard", "Included")], compat: { iscg: "iscg05" } },
          { id: "oneup-v2-chain-guide", asset: "oneup-v2-chain-guide", brand: "OneUp Components", model: "V2 Chain Guide", price: null, specs: [spec("Mount", "ISCG-05"), spec("Lower guide", "Slider")], compat: { iscg: "iscg05" } },
          { id: "no-chainguide", brand: "—", model: "No chain guide", price: 0, specs: [spec("Note", "Not recommended for downhill")] },
        ],
      },
      {
        id: "mudguard",
        label: "Mudguard",
        type: "product",
        optional: true,
        options: [
          { id: "mudhugger-front", asset: "mudhugger-front", brand: "Mudhugger", model: "Front Mudguard (Long)", price: null, specs: [spec("Fitment", "Fork-specific")] },
          { id: "no-mudguard", brand: "—", model: "No mudguard", price: 0, specs: [spec("Note", "—")] },
        ],
      },
    ],
  },
];

/* FWF base build — the starting configuration (NOT Commencal's factory spec) */
export const BASE_BUILD = {
  frame: { optionId: "commencal-supreme-dh-frame", variants: { size: "M" } },
  framePaint: { optionId: "stealth-black" },
  frameFinish: { optionId: "gloss" },
  graphics: { optionId: "graphics-white" },
  fork: { optionId: "fox-40-factory" },
  shock: { optionId: "fox-dhx2-factory" },
  forkColour: { optionId: "black" },
  springColour: { optionId: "black" },
  rims: { optionId: "dt-swiss-fr-560", variants: { wheelSize: "29\" / 29\"" } },
  rimColour: { optionId: "black" },
  hubs: { optionId: "dt-swiss-350" },
  spokes: { optionId: "dt-swiss-competition" },
  tyreFront: { optionId: "maxxis-assegai-f" },
  tyreRear: { optionId: "maxxis-minion-dhr2-r" },
  derailleur: { optionId: "sram-x01-dh-rd" },
  cassette: { optionId: "sram-xg-795" },
  chain: { optionId: "sram-pc-1130" },
  chainring: { optionId: "sram-x-sync-34" },
  shifter: { optionId: "sram-x01-dh-shifter" },
  crankset: { optionId: "sram-x01-dh-crank" },
  crankColour: { optionId: "black" },
  frontCaliper: { optionId: "shimano-saint-front" },
  rearCaliper: { optionId: "shimano-saint-rear" },
  levers: { optionId: "shimano-saint-lever" },
  frontRotor: { optionId: "shimano-rt-mt800-front", variants: { size: "203 mm" } },
  rearRotor: { optionId: "shimano-rt-mt800-rear", variants: { size: "203 mm" } },
  handlebar: { optionId: "renthal-fatbar-35", variants: { width: "800 mm" } },
  stem: { optionId: "renthal-integra-35" },
  grips: { optionId: "odi-elite-pro" },
  saddle: { optionId: "sdg-bel-air-3" },
  seatpost: { optionId: "thomson-elite", variants: { diameter: "31.6 mm" } },
  pedals: { optionId: "oneup-aluminium-flat" },
  chainguide: { optionId: "e13-lg1-race" },
  mudguard: { optionId: "no-mudguard" },
};

/* ---------------- lookups ---------------- */
export const categoryById = Object.fromEntries(componentCatalogue.map((c) => [c.id, c]));
export const allGroups = componentCatalogue.flatMap((c) => c.groups.map((g) => ({ ...g, categoryId: c.id })));
export const groupById = Object.fromEntries(allGroups.map((g) => [g.id, g]));

/* Options of any group type, normalised */
export function groupOptions(group) {
  if (group.type === "colour") return group.swatches.map((s) => ({ ...s, model: s.name, brand: group.label, price: null }));
  return group.options;
}

export function findOption(groupId, optionId) {
  const g = groupById[groupId];
  if (!g) return null;
  if (g.type === "colour") {
    if (optionId === "custom") return { id: "custom", name: "Custom colour", model: "Custom colour", brand: g.label, price: null };
    const s = g.swatches.find((x) => x.id === optionId);
    return s ? { ...s, model: s.name, brand: g.label, price: null } : null;
  }
  if (g.type === "finish") {
    const f = g.options.find((x) => x.id === optionId);
    return f ? { ...f, model: f.name, brand: "Finish", price: null } : null;
  }
  return g.options.find((o) => o.id === optionId) || null;
}

export const defaultVariants = (option) =>
  Object.fromEntries((option?.variants || []).map((v) => [v.key, v.default || v.values[0]]));

/* Readable value of a selection (for summaries) */
export function describeSelection(groupId, sel) {
  const g = groupById[groupId];
  const o = sel && findOption(groupId, sel.optionId);
  if (!g || !o) return "—";
  if (g.type === "colour") return sel.optionId === "custom" ? `Custom ${sel.custom?.toUpperCase() || ""}` : o.name;
  if (g.type === "finish") return o.name;
  const v = Object.values(sel.variants || {});
  return `${o.brand === "—" ? "" : o.brand + " "}${o.model}${v.length ? ` · ${v.join(" · ")}` : ""}`;
}
