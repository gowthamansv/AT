/* =================================
   FREEWHEEL FACTORY — SERVICES DATA

   Edit wording, add services or swap images here;
   the Services page layout reads everything from this file.

   PHOTOS
   Drop images into src/assets/services/ then import them below
   and set them on the category / hero, e.g.:

     import heroImg from "../assets/services/hero.jpg";
     import careImg from "../assets/services/01-care.jpg";

   Any `image: null` shows the branded blueprint placeholder.
   Suggested photo for each slot is noted beside it.
================================= */

/* BOOKING
   No booking system exists yet. BOOK SERVICE links to BOOKING_URL with
   the category passed as ?service=<slug> (e.g. /contact?service=brake-system-servicing)
   so a future booking/contact page can pre-select it.
   Change BOOKING_URL when a booking flow is available. */
export const BOOKING_URL = "/appointment";
export const CONTACT_URL = "/contact";

export const bookingLink = (slug) =>
  `${BOOKING_URL}?service=${encodeURIComponent(slug)}`;

export const hero = {
  label: "SERVICES / 001",
  heading: "MORE THAN BICYCLE SERVICING.",
  subheading: "WE SUPPORT EVERY RIDE.",
  description:
    "From professional bicycle servicing and international transportation to race-day assistance and organised group ride support, Freewheel Factory delivers complete bicycle care and rider support wherever the journey takes you.",
  image: null, // cinematic mountain-bike / race support shot
};

export const catalogue = {
  label: "SERVICE CATALOGUE / 002",
  heading: ["ONE DESTINATION.", "EVERY RIDE COVERED."],
  description:
    "Workshop servicing, carbon engineering, custom builds, international logistics and trackside support — organised into fourteen specialised service categories, each detailed below.",
  image: null, // workshop interior with bicycles on stands
};

/* Four signature services — what sets Freewheel Factory apart.
   Wording is drawn only from the existing service catalogue. */
export const highlights = [
  {
    number: "01",
    title: "BICYCLE TRANSPORTATION",
    description:
      "Domestic and international bicycle transportation with door-to-door pickup, professional packing and courier coordination.",
    value: "Your bicycle, moved safely — wherever the ride begins.",
    image: null, // bicycle being packed into a travel case / loaded into a vehicle
  },
  {
    number: "02",
    title: "RACE-DAY SUPPORT",
    description:
      "Pre-race inspection, on-site mechanical assistance and emergency repairs at the event.",
    value: "You focus on the race. We look after the machine.",
    image: null, // mechanic working trackside at a race
  },
  {
    number: "03",
    title: "GROUP RIDE SUPPORT",
    description:
      "Mechanical assistance, support vehicle coordination, pre-ride inspection and roadside repairs for organised group rides.",
    value: "Every rider in the group, supported from start to finish.",
    image: null, // group of riders followed by a support vehicle
  },
  {
    number: "04",
    title: "SUSPENSION SERVICING",
    description:
      "Fork and rear shock servicing, sag setup, damper servicing and suspension tuning with performance diagnosis.",
    value: "Restored control, traction and confidence on every trail.",
    image: null, // suspension fork stripped down on the workbench
  },
];

const categories = {
  "01": {
    title: "BICYCLE CARE & MAINTENANCE",
    description: "Scheduled servicing, detailing and inspections that keep every bicycle safe, quiet and ride-ready.",
    image: null,
    services: [
      "Basic Bicycle Service", "Standard Bicycle Service", "Premium Bicycle Service",
      "Complete Bicycle Overhaul", "Deep Cleaning & Detailing", "Preventive Maintenance",
      "Pre-Ride Safety Inspection", "Post-Ride Inspection",
    ],
  },
  "02": {
    title: "DRIVETRAIN & GEAR SERVICING",
    description: "Precise shifting and efficient power transfer — from chain care to complete drivetrain overhauls.",
    image: null,
    services: [
      "Chain Cleaning & Lubrication", "Chain Replacement", "Cassette Replacement",
      "Chainring Replacement", "Derailleur Adjustment & Indexing", "Gear Cable Replacement",
      "Shifter Servicing", "Bottom Bracket Servicing", "Crankset Installation & Replacement",
      "Drivetrain Overhaul",
    ],
  },
  "03": {
    title: "BRAKE SYSTEM SERVICING",
    description: "Hydraulic and mechanical brake servicing for consistent, confident stopping power.",
    image: null,
    services: [
      "Hydraulic Brake Bleeding", "Brake Pad Replacement", "Brake Rotor Replacement",
      "Brake Caliper Servicing", "Brake Hose Replacement", "Brake Cable Replacement",
      "Brake Alignment & Adjustment", "Complete Brake System Overhaul",
    ],
  },
  "04": {
    title: "SUSPENSION SERVICING",
    description: "Fork and shock servicing, setup and tuning that restore control and traction on every trail.",
    image: null,
    services: [
      "Front Fork Servicing", "Rear Shock Servicing", "Suspension Cleaning & Lubrication",
      "Air Pressure & Sag Setup", "Suspension Tuning", "Seal & Dust Wiper Replacement",
      "Damper Servicing", "Suspension Performance Diagnosis",
    ],
  },
  "05": {
    title: "WHEEL & TYRE SERVICING",
    description: "True, tensioned and tubeless-ready wheels — plus custom builds engineered for your riding.",
    image: null,
    services: [
      "Puncture Repair", "Tyre & Tube Replacement", "Tubeless Conversion",
      "Tubeless Sealant Replacement", "Wheel Truing", "Spoke Replacement",
      "Spoke Tension Adjustment", "Hub Servicing", "Bearing Replacement", "Custom Wheel Building",
    ],
  },
  "06": {
    title: "FRAME & CARBON FIBRE SERVICES",
    description: "Specialist carbon inspection, structural composite repair and custom carbon component manufacturing — engineering-grade work most workshops cannot offer.",
    image: null,
    services: [
      "Carbon Fibre Frame Inspection", "Carbon Damage Assessment", "Carbon Fibre Crack Repair",
      "Composite Structural Repair", "Frame Protection Installation", "Frame Alignment Inspection",
      "Carbon Component Restoration", "Custom Carbon Fibre Component Manufacturing",
    ],
  },
  "07": {
    title: "BICYCLE ASSEMBLY & CUSTOM BUILDS",
    description: "From first assembly to dream builds — every component fitted, routed and torqued to specification.",
    image: null,
    services: [
      "New Bicycle Assembly", "Complete Bicycle Rebuild", "Custom Bicycle Builds",
      "Component Installation", "Handlebar & Stem Setup", "Seatpost Installation",
      "Pedal Installation", "Internal Cable Routing", "Component Compatibility Inspection",
      "Torque Specification Checks",
    ],
  },
  "08": {
    title: "BIKE FITTING & PERFORMANCE SETUP",
    description: "Position, cockpit and suspension set around your body and riding style for comfort and speed.",
    image: null,
    services: [
      "Saddle Height Adjustment", "Handlebar Position Adjustment", "Cleat Positioning",
      "Riding Position Assessment", "Suspension Sag Setup", "Cockpit Configuration",
      "Bike Geometry Assessment", "Downhill & Trail Performance Setup",
    ],
  },
  "09": {
    title: "BICYCLE UPGRADES & PERFORMANCE ENHANCEMENTS",
    description: "Targeted upgrades that make your bicycle lighter, stronger and faster — integrated properly.",
    image: null,
    services: [
      "Suspension Upgrades", "Brake System Upgrades", "Drivetrain Upgrades", "Wheelset Upgrades",
      "Carbon Fibre Component Upgrades", "Cockpit Upgrades", "Tyre Performance Upgrades",
      "Weight Optimisation", "Custom Component Integration",
    ],
  },
  "10": {
    title: "BICYCLE TRANSPORTATION & LOGISTICS",
    description: "Domestic and international bicycle movement handled end to end — pickup, shipping, customs and delivery.",
    image: null,
    services: [
      "Domestic Bicycle Transportation", "International Bicycle Shipping Assistance",
      "Door-to-Door Bicycle Transportation", "Airport-to-Hotel Bicycle Transfer",
      "Bicycle Pickup & Delivery", "Courier & Logistics Coordination", "Shipment Tracking Assistance",
      "Customs Documentation Assistance", "Transit Insurance Coordination",
      "Event & Race Bicycle Transportation",
    ],
  },
  "11": {
    title: "BICYCLE TRAVEL PREPARATION",
    description: "Expert disassembly, packing and reassembly so your bicycle arrives exactly as it left.",
    image: null,
    services: [
      "Travel Bicycle Inspection", "Bicycle Disassembly for Transport", "Professional Bicycle Packing",
      "Travel Case Preparation", "Bicycle Reassembly", "Post-Transport Inspection",
      "Travel-Ready Bicycle Setup", "International Travel Preparation Assistance",
    ],
  },
  "12": {
    title: "RACE & EVENT SUPPORT",
    description: "Trackside mechanics, race preparation and team contracts — so riders focus only on the race.",
    image: null,
    services: [
      "Pre-Race Bicycle Inspection", "Race-Day Mechanical Support", "On-Site Bicycle Servicing",
      "Suspension Race Setup", "Emergency Mechanical Repairs", "Race Bicycle Preparation",
      "Post-Race Inspection", "Event-Based Technical Assistance",
      "Professional Team Maintenance Contracts",
    ],
  },
  "13": {
    title: "PREMIUM RIDER CONCIERGE SERVICES",
    description: "Personal mechanics, transfers, tours and roadside rescue — tailored support wherever you ride.",
    image: null,
    services: [
      "Personal Bicycle Mechanic Assistance", "Premium Bicycle Pickup & Drop",
      "Guided Cycling Experience Coordination", "Bicycle Rental Coordination",
      "Emergency Roadside Mechanical Assistance", "Rider & Bicycle Transfer Coordination",
      "Multi-Day Cycling Tour Support", "Race Destination Preparation",
      "Custom Rider Support Packages",
    ],
  },
  "14": {
    title: "DIGITAL & CUSTOMER SUPPORT SERVICES",
    description: "Book, track and review every service online — with a complete digital history of your bicycle.",
    image: null,
    services: [
      "Online Service Booking", "Digital Bicycle Service History", "Digital Bicycle Health Report",
      "Service Reminders & Notifications", "Online Technical Consultation", "Service Status Tracking",
      "Digital Service Quotation", "Warranty & Service Records",
      "Customer Support & Service Enquiries",
    ],
  },
};

const slugify = (s) =>
  s.toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* All 14 categories in order, each shown as its own large panel. */
// Sorted explicitly: JS lists integer-like keys ("10"–"14") before "01"–"09".
export const serviceCategories = Object.entries(categories)
  .sort(([a], [b]) => Number(a) - Number(b))
  .map(([number, c]) => ({
    number,
    slug: slugify(c.title),
    ...c,
  }));

export const totalServices = serviceCategories.reduce((n, c) => n + c.services.length, 0);
