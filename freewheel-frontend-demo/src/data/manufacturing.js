/* =================================
   FREEWHEEL FACTORY — MANUFACTURING & ENGINEERING CONTENT

   The Manufacturing page reads all text, lists and images from here.

   PHOTOS
   Use only photographs FWF owns or is licensed to use (ideally of FWF's
   own machines and parts). Put them in src/assets/manufacturing/,
   import them at the top of this file and set `image` on the item.
   Any `image: null` shows the built-in technical line visual instead.

   RULES FOR CONTENT
   - No machine specifications, axis counts, tonnage, tolerances,
     material grades or certifications unless FWF has verified them.
   - Product lists describe what FWF can develop and make to order —
     not stock that is already for sale.
================================= */

export const hero = {
  label: "MANUFACTURING DIVISION",
  heading: ["MANUFACTURING", "& ENGINEERING"],
  statement: "Precision Manufacturing. Performance Engineering.",
  description:
    "From precision-machined bicycle components to professional workshop equipment, Freewheel Factory transforms engineering ideas into performance-driven products.",
  highlights: ["Precision Component Manufacturing", "Custom Engineering & Fabrication", "Professional Workshop Equipment"],
  image: null, // CNC-machined component or FWF machine shop
};

export const intro = {
  label: "ABOUT THE DIVISION / 002",
  heading: "ENGINEERED BEYOND THE ORDINARY.",
  text:
    "At Freewheel Factory, manufacturing is an extension of our passion for cycling and engineering. Our manufacturing capabilities combine precision machining, metal fabrication, prototyping and product development to create specialised solutions for the cycling industry.",
  highlight: ["DESIGN.", "DEVELOP.", "MANUFACTURE.", "PERFORM."],
  image: null, // close-up of precision machining / a machined part
};

/* Icon names refer to lucide-react icons (see components/manufacturing/icons.js) */
export const capabilities = [
  { id: "vmc", title: "VMC Machining", icon: "Box", text: "Vertical machining for precise milling, pocketing and contouring of metal components and fixtures.", image: null },
  { id: "cnc", title: "CNC Machining", icon: "Cog", text: "Computer-controlled machining that turns CAD designs into repeatable, accurate parts.", image: null },
  { id: "lathe", title: "Lathe Machining", icon: "Disc3", text: "Turning of shafts, spacers, bushings and round components to the required profile.", image: null },
  { id: "welding", title: "Metal Welding & Fabrication", icon: "Flame", text: "Joining and fabricating steel and aluminium structures, frames, stands and brackets.", image: null },
  { id: "press", title: "Hydraulic Press Forming", icon: "ArrowDownToLine", text: "Pressing, bending and forming sheet and bar stock, and press-fitting assemblies.", image: null },
  { id: "laser", title: "Laser Cutting", icon: "Zap", text: "Clean, precise cutting of sheet-metal profiles for plates, guards and brackets.", image: null },
  { id: "plating", title: "Surface Plating & Finishing", icon: "Droplets", text: "Protective and decorative surface treatments that improve durability and appearance.", image: null },
  { id: "fdm", title: "FDM 3D Printing", icon: "Layers", text: "Layer-by-layer printing for prototypes, fixtures, mounts and functional plastic parts.", image: null },
  { id: "drilling", title: "Precision Drilling", icon: "Drill", text: "Accurately positioned holes and tapped threads for mounting and assembly.", image: null },
  { id: "cutting", title: "Metal Cutting", icon: "Scissors", text: "Sawing and cutting of bar, tube and plate stock to size before machining or fabrication.", image: null },
  { id: "grinding", title: "Grinding & Finishing", icon: "Sparkles", text: "Grinding, deburring and polishing for accurate fits and refined surfaces.", image: null },
];

export const productCategories = [
  {
    id: "components",
    number: "01",
    title: "BICYCLE COMPONENTS",
    icon: "Settings2",
    description: "Machined and fabricated parts for the bicycle itself — from cockpit and drivetrain hardware to custom brackets.",
    image: null,
    products: [
      "Bicycle stems", "Headset spacers", "Headset top caps", "Seatpost clamps", "Derailleur hangers", "Chainrings",
      "Chain guides", "Bash guards", "Bottom bracket spacers", "Axle spacers", "Hub spacers", "Pedal bodies",
      "Pedal pins", "Cable guides", "Bottle cages", "Custom mounting brackets",
    ],
  },
  {
    id: "mtb",
    number: "02",
    title: "MTB & DOWNHILL ACCESSORIES",
    icon: "Mountain",
    description: "Protection, mounts and hardware designed for the demands of mountain biking and downhill racing.",
    image: null,
    products: [
      "Frame protectors", "Chainstay protectors", "Downtube protectors", "Rock guards", "Mudguards", "Fork mudguards",
      "Rear shock guards", "Suspension accessories", "GPS mounts", "Camera mounts", "Light mounts",
      "Race number plate holders", "Custom titanium bolts", "Custom aluminium hardware",
    ],
  },
  {
    id: "tools",
    number: "03",
    title: "BICYCLE WORKSHOP TOOLS",
    icon: "Wrench",
    description: "Specialist service tools for bearings, headsets, wheels, brakes and suspension work.",
    image: null,
    products: [
      "Headset press tools", "Headset removal tools", "Bottom bracket press tools", "Bearing press tools",
      "Bearing extraction tools", "Hub bearing service tools", "Wheel dishing gauges", "Brake caliper alignment tools",
      "Disc rotor straightening tools", "Suspension service fixtures", "Fork seal installation tools",
      "Custom bicycle service adapters",
    ],
  },
  {
    id: "equipment",
    number: "04",
    title: "WORKSHOP EQUIPMENT",
    icon: "Factory",
    description: "Stands, benches, storage and workstations for professional and home bicycle workshops.",
    image: null,
    products: [
      "Professional bicycle repair stands", "Portable repair stands", "Wheel truing stands", "Bicycle workbenches",
      "Mechanic workstations", "Tool trolleys", "Tool storage cabinets", "Tool wall panels", "Wheel storage racks",
      "Bicycle parking stands", "Bicycle washing stations", "Suspension service benches", "Component storage trays",
    ],
  },
  {
    id: "racing",
    number: "05",
    title: "RACING & TRANSPORTATION EQUIPMENT",
    icon: "Truck",
    description: "Paddock, pit and transport equipment for race teams, events and travelling riders.",
    image: null,
    products: [
      "Downhill race paddock stands", "Portable race service stands", "Mobile mechanic stations", "Bicycle transport racks",
      "Vehicle-mounted bicycle carriers", "Wheel transport racks", "Race equipment storage racks", "Race-day tool stations",
      "Team bicycle display stands", "Portable workshop benches",
    ],
  },
  {
    id: "fabrication",
    number: "06",
    title: "FABRICATION & CUSTOM MANUFACTURING",
    icon: "Hammer",
    description: "One-off and small-batch fabrication — frames, jigs, mounting systems and replacement parts.",
    image: null,
    products: [
      "Custom bicycle frames", "Custom frame brackets", "Frame alignment jigs", "Frame welding jigs",
      "Custom mounting systems", "Custom metal guards", "Custom aluminium components", "Custom titanium components",
      "Stainless steel components", "Brass bushings", "Custom replacement components",
    ],
  },
  {
    id: "printed",
    number: "07",
    title: "3D PRINTED PRODUCTS",
    icon: "Layers",
    description: "Fast, flexible printed parts for prototyping, fixtures, organisation and light-duty mounts.",
    image: null,
    products: [
      "Cable guides", "Protective covers", "Tool organisers", "Suspension service blocks", "Component prototypes",
      "Custom mounts", "GPS and camera mounts", "Drilling fixtures", "Inspection fixtures", "Custom plastic replacement parts",
    ],
  },
  {
    id: "general",
    number: "08",
    title: "GENERAL ENGINEERING PRODUCTS",
    icon: "Boxes",
    description: "Engineering hardware beyond cycling — fixtures, jigs, storage, plates, shafts and adaptors.",
    image: null,
    products: [
      "Metal workbenches", "Industrial storage racks", "Tool cabinets", "Industrial tool trolleys", "Machine fixtures",
      "Welding jigs", "Drilling jigs", "Machining fixtures", "Hydraulic press tooling", "Custom metal brackets",
      "Aluminium mounting plates", "Stainless steel trays", "Precision shafts", "Brass bushings", "Custom adaptors",
    ],
  },
];

/* Materials — `texture` selects a CSS surface style; set `image` for a real photo */
export const materials = [
  { id: "aluminium", name: "Aluminium", texture: "aluminium", image: null, uses: "Lightweight machined components — stems, spacers, chainrings, brackets, mounting plates and stand structures." },
  { id: "mild-steel", name: "Mild Steel", texture: "mild-steel", image: null, uses: "Strong, weldable structures — workbenches, repair stands, racks, trolleys and fixtures." },
  { id: "stainless-steel", name: "Stainless Steel", texture: "stainless", image: null, uses: "Corrosion-resistant parts — washing-station hardware, trays, guards and fasteners." },
  { id: "titanium", name: "Titanium", texture: "titanium", image: null, uses: "High strength-to-weight custom parts such as bolts and selected small components." },
  { id: "brass", name: "Brass", texture: "brass", image: null, uses: "Bushings, spacers and precision turned parts where smooth running and machinability matter." },
  { id: "plastics", name: "Engineering Plastics", texture: "plastic", image: null, uses: "3D-printed and machined plastic parts — cable guides, covers, fixtures, protective blocks and prototypes." },
  {
    id: "carbon",
    name: "Carbon Fibre",
    texture: "carbon",
    image: null,
    uses: "Selected non-structural applications such as covers and protective parts.",
    note: "Structural carbon components require dedicated composite manufacturing processes and validation, and are not part of FWF's current manufacturing.",
  },
];

export const processStages = [
  { number: "01", title: "Concept & Research", icon: "Lightbulb", text: "Understanding the problem, the rider or workshop need, and existing solutions." },
  { number: "02", title: "CAD Design & Engineering", icon: "PencilRuler", text: "Modelling the part in CAD and engineering it for function, fit and manufacture." },
  { number: "03", title: "Material Selection", icon: "FlaskConical", text: "Choosing the material and process that suit the load, weight and environment." },
  { number: "04", title: "Manufacturing & Machining", icon: "Cog", text: "Producing parts through machining, fabrication, cutting or printing." },
  { number: "05", title: "Prototype Development", icon: "Box", text: "Building and fitting prototypes to validate the design in practice." },
  { number: "06", title: "Inspection & Testing", icon: "Microscope", text: "Checking dimensions, fit and function, and refining the design where needed." },
  { number: "07", title: "Finishing & Quality Control", icon: "Sparkles", text: "Surface finishing, deburring and final inspection before release." },
  { number: "08", title: "Final Product & Delivery", icon: "PackageCheck", text: "Delivering the finished product, ready to fit and use." },
];

export const enquiry = {
  label: "MANUFACTURING ENQUIRY / 007",
  heading: "HAVE A PRODUCT IDEA?",
  text:
    "Looking for a specialised bicycle component, a custom workshop tool or an engineered manufacturing solution? Let's develop it together.",
  materialOptions: ["Aluminium", "Mild Steel", "Stainless Steel", "Titanium", "Brass", "Engineering Plastics", "Carbon Fibre", "Not sure — advise me"],
  maxFiles: 5,
  maxFileMB: 20,
  accept: ".jpg,.jpeg,.png,.webp,.heic,.pdf,.dxf,.dwg,.step,.stp,.stl",
};

export const finalCta = {
  heading: ["BUILT WITH PRECISION.", "ENGINEERED FOR PERFORMANCE."],
  text: "Discover the engineering behind Freewheel Factory.",
  cta: "EXPLORE OUR SERVICES",
};
