/**
 * Canonical booking service packages and bicycle disciplines sourced verbatim from
 * bicycle-service/src/service-center-data.ts (read-only reference).
 */

export const BIKE_TYPES = [
  "Road Bike",
  "Mountain Bike (MTB)",
  "Gravel / Adventure",
  "Hybrid / Commuter",
  "E-Bike / Electric",
  "Triathlon / TT",
  "BMX / Kids Bike",
];

export const BOOKING_SERVICES = [
  { id: "srv-01", code: "GEN-MAINT", name: "General Bicycle Service", category: "Maintenance", startingPrice: 499, estimatedDuration: "2 - 3 Hours" },
  { id: "srv-02", code: "PREM-MAINT", name: "Premium Complete Service", category: "Maintenance", startingPrice: 1299, estimatedDuration: "1 Day" },
  { id: "srv-03", code: "DRIVE-CLN", name: "Drivetrain Deep Clean & Tune", category: "Maintenance", startingPrice: 599, estimatedDuration: "1.5 Hours" },
  { id: "srv-04", code: "BRK-HYD", name: "Hydraulic & Mechanical Brake Service", category: "Maintenance", startingPrice: 450, estimatedDuration: "1 Hour" },
  { id: "srv-05", code: "WASH-DETAIL", name: "Bicycle Eco-Wash & Detailing", category: "Maintenance", startingPrice: 299, estimatedDuration: "45 Mins" },
  { id: "srv-06", code: "RACE-PREP", name: "Performance & Race Service", category: "Performance", startingPrice: 1799, estimatedDuration: "4 Hours" },
  { id: "srv-07", code: "SUSP-OVER", name: "Suspension Fork & Shock Service", category: "Performance", startingPrice: 1499, estimatedDuration: "1 Day" },
  { id: "srv-08", code: "FIT-3D", name: "Professional 3D Bike Fitting", category: "Performance", startingPrice: 2499, estimatedDuration: "2 Hours" },
  { id: "srv-09", code: "CLEAT-FIT", name: "Cleat Alignment & Fitting", category: "Performance", startingPrice: 499, estimatedDuration: "45 Mins" },
  { id: "srv-10", code: "WHEEL-TRUE", name: "Wheel Truing & Hub Overhaul", category: "Repair", startingPrice: 399, estimatedDuration: "1.5 Hours" },
  { id: "srv-11", code: "TUBEL-TYRE", name: "Tyre, Tube & Tubeless Conversion", category: "Repair", startingPrice: 199, estimatedDuration: "30 Mins" },
  { id: "srv-12", code: "EBIKE-DIAG", name: "E-Bike Diagnostics & Electrical Service", category: "Repair", startingPrice: 999, estimatedDuration: "2 Hours" },
  { id: "srv-13", code: "COMP-INSTALL", name: "Custom Component & Accessories Installation", category: "Repair", startingPrice: 299, estimatedDuration: "1 Hour" },
  { id: "srv-14", code: "INSP-HEALTH", name: "Comprehensive Bicycle Health Audit", category: "Inspection", startingPrice: 349, estimatedDuration: "45 Mins" },
  { id: "srv-15", code: "INSP-PREOWN", name: "Pre-Owned / Used Bike Inspection", category: "Inspection", startingPrice: 499, estimatedDuration: "1 Hour" },
  { id: "srv-16", code: "BOX-BUILD", name: "Box Bike Unboxing & Pro Assembly", category: "Special Services", startingPrice: 799, estimatedDuration: "2 Hours" },
  { id: "srv-17", code: "DOOR-EMERG", name: "Emergency Roadside / Doorstep Assistance", category: "Special Services", startingPrice: 599, estimatedDuration: "On Demand" },
];

/**
 * Maps React Services page slugs (?service=<slug>) to the nearest canonical booking service ID
 * when an exact service ID is not passed.
 */
export function resolveBookingServiceId(param) {
  if (!param) return BOOKING_SERVICES[0].id;
  const exact = BOOKING_SERVICES.find((s) => s.id === param || s.code.toLowerCase() === String(param).toLowerCase());
  if (exact) return exact.id;
  const q = String(param).toLowerCase();
  if (q.includes("drivetrain") || q.includes("gear")) return "srv-03";
  if (q.includes("brake")) return "srv-04";
  if (q.includes("wash") || q.includes("clean")) return "srv-05";
  if (q.includes("race")) return "srv-06";
  if (q.includes("suspension")) return "srv-07";
  if (q.includes("fit")) return "srv-08";
  if (q.includes("wheel") || q.includes("hub")) return "srv-10";
  if (q.includes("tyre") || q.includes("tubeless") || q.includes("puncture")) return "srv-11";
  if (q.includes("e-bike") || q.includes("ebike") || q.includes("electric")) return "srv-12";
  if (q.includes("assembly") || q.includes("build") || q.includes("box")) return "srv-16";
  if (q.includes("inspect") || q.includes("safety")) return "srv-14";
  if (q.includes("doorstep") || q.includes("roadside") || q.includes("transport")) return "srv-17";
  return BOOKING_SERVICES[0].id;
}
