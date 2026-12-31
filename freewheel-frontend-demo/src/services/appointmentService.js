import { ApiError, apiRequest } from "./apiClient";

/**
 * Generates a cryptographically strong Idempotency-Key (8-100 chars: [A-Za-z0-9._:-]+).
 * Never derived from PII, timestamps alone, or hardcoded values.
 */
export function generateIdempotencyKey() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes current calendar date (YYYY-MM-DD) and wall-clock time (HH:mm) in Asia/Kolkata (IST)
 * independent of the visitor's browser timezone.
 */
export function getIstNowParts(now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = {};
  for (const p of formatter.formatToParts(now)) {
    parts[p.type] = p.value;
  }
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${hour}:${parts.minute}`,
  };
}

/**
 * Validates that a local YYYY-MM-DD + HH:mm combination is strictly after current IST time.
 */
export function isFutureIstDateTime(dateStr, timeStr, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || "")) return false;
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(timeStr || "")) return false;
  const normalizedTime = timeStr.slice(0, 5);
  const current = getIstNowParts(now);
  return `${dateStr}T${normalizedTime}` > `${current.date}T${current.time}`;
}

/**
 * Validates Indian 10-digit mobile numbers or E.164 international format.
 */
export function normalizeGuestPhone(raw) {
  const trimmed = String(raw || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  if (/^[6-9]\d{9}$/.test(digits) && !trimmed.startsWith("+")) {
    return digits;
  }
  if (/^\+[1-9]\d{6,14}$/.test(trimmed.replace(/[\s\-()]/g, ""))) {
    return trimmed.replace(/[\s\-()]/g, "");
  }
  if (/^\d{10}$/.test(digits)) {
    return digits;
  }
  return null;
}

/**
 * Builds the exact Launch 03 POST /api/service-bookings payload allowlist.
 * Never sends client-computed snapshots, prices, references, status, source, or IDs.
 */
export function buildServiceBookingPayload(form) {
  const opt = (v) => {
    const t = String(v ?? "").trim();
    return t.length > 0 ? t : null;
  };
  return {
    name: String(form.name ?? "").trim(),
    phoneNumber: String(form.phoneNumber ?? "").trim(),
    bicycleType: String(form.bikeType ?? "").trim(),
    servicePackageCode: String(form.serviceId ?? "").trim(),
    preferredDate: String(form.appointmentDate ?? "").trim(),
    preferredTime: String(form.appointmentTime ?? "").trim(),
    email: opt(form.email) ? opt(form.email).toLowerCase() : null,
    address: opt(form.address),
    bicycleModel: opt(form.bikeModel),
    issueNotes: opt(form.notes),
  };
}

/**
 * Validates that a 200/201 response matches the Launch 03 safe receipt contract.
 * Prevents rendering a fake receipt on malformed 2xx responses.
 */
export function parseBookingReceipt(data) {
  if (
    !data ||
    typeof data !== "object" ||
    typeof data.bookingReference !== "string" ||
    !/^FWF-\d{8}-\d{4}$/.test(data.bookingReference.trim()) ||
    typeof data.status !== "string" ||
    !data.status.trim()
  ) {
    throw new ApiError(
      "The server returned an unexpected response format. Your request may already have been received — please retry with the same details or contact the workshop.",
      { status: 502, code: "MALFORMED_RECEIPT" }
    );
  }
  return {
    bookingReference: data.bookingReference.trim(),
    status: data.status.trim(),
    message:
      typeof data.message === "string" && data.message.trim()
        ? data.message.trim()
        : "Your service request has been received. Our workshop will contact you to confirm.",
  };
}

/**
 * Validates and normalizes the configured workshop WhatsApp business number (digits only, 10-15 digits).
 * Never falls back to a hardcoded number or the guest's entered phone number.
 */
export function getConfiguredWorkshopWhatsAppDigits() {
  const raw = String(import.meta.env.VITE_WORKSHOP_WHATSAPP_NUMBER || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  if (!/^[1-9]\d{9,14}$/.test(digits)) return null;
  return digits;
}

/**
 * Formats YYYY-MM-DD + HH:mm into a clean human-readable IST string for the WhatsApp handoff message.
 */
export function formatWhatsAppIstDateTime(dateStr, timeStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "").trim());
  const t = /^(\d{2}):(\d{2})/.exec(String(timeStr || "").trim());
  if (!m || !t) return `${dateStr} ${timeStr} IST`.trim();
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const month = months[Number(m[2]) - 1] || m[2];
  let hour = Number(t[1]);
  const suffix = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${m[3]} ${month} ${m[1]}, ${String(hour).padStart(2, "0")}:${t[2]} ${suffix} IST`;
}

/**
 * Builds the customer-initiated WhatsApp click-to-chat URL.
 * - When consentToShareDetails === true: includes full submitted booking details (omitting blank optionals).
 * - When consentToShareDetails is false/omitted: preserves the privacy-minimal message (omits name, mobile, email, address, bicycle model, and issue notes).
 * Encodes the message exactly once using encodeURIComponent and validates the https://wa.me/ host.
 * Returns null if VITE_WORKSHOP_WHATSAPP_NUMBER is unset or invalid.
 */
export function buildWorkshopWhatsAppUrl({
  bookingReference,
  serviceName,
  servicePackageCode,
  preferredDate,
  preferredTime,
  bicycleType,
  consentToShareDetails = false,
  name,
  phoneNumber,
  email,
  address,
  bicycleModel,
  issueNotes,
}) {
  const digits = getConfiguredWorkshopWhatsAppDigits();
  if (!digits || !bookingReference) return null;

  const preferred = formatWhatsAppIstDateTime(preferredDate, preferredTime);
  const [prefDatePart, prefTimePart] = preferred.includes(", ")
    ? preferred.split(", ")
    : [String(preferredDate || "").trim(), String(preferredTime || "").trim()];

  let message;
  if (consentToShareDetails) {
    const lines = [
      "Hi FreeWheel Factory,",
      "",
      "I have submitted a bicycle service booking through your website.",
      "",
      "*BOOKING DETAILS*",
      "",
      `Booking Reference: ${bookingReference}`,
      "",
      "*CUSTOMER DETAILS*",
    ];
    if (name && String(name).trim()) lines.push("", `Name: ${String(name).trim()}`);
    if (phoneNumber && String(phoneNumber).trim()) lines.push("", `Mobile Number: ${String(phoneNumber).trim()}`);
    if (email && String(email).trim()) lines.push("", `Email Address: ${String(email).trim()}`);
    if (address && String(address).trim()) lines.push("", `Address: ${String(address).trim()}`);
    lines.push("", "*BICYCLE DETAILS*");
    if (bicycleType && String(bicycleType).trim()) lines.push("", `Bicycle Type: ${String(bicycleType).trim()}`);
    if (bicycleModel && String(bicycleModel).trim()) lines.push("", `Bicycle Model: ${String(bicycleModel).trim()}`);
    lines.push("", "*SERVICE DETAILS*");
    if (serviceName && String(serviceName).trim()) lines.push("", `Required Service: ${String(serviceName).trim()}`);
    if (servicePackageCode && String(servicePackageCode).trim()) lines.push("", `Service Package Code: ${String(servicePackageCode).trim()}`);
    if (prefDatePart) lines.push("", `Preferred Date: ${prefDatePart}`);
    if (prefTimePart) lines.push("", `Preferred Time: ${prefTimePart}`);
    if (issueNotes && String(issueNotes).trim()) lines.push("", `Additional Issues: ${String(issueNotes).trim()}`);
    lines.push("", "Please confirm my service appointment availability.", "", "Thank you.");
    message = lines.join("\n");
  } else {
    message =
      `Hi FreeWheel Factory, I submitted a service request through your website. ` +
      `Reference: ${bookingReference}. ` +
      (bicycleType && String(bicycleType).trim() ? `Bicycle Type: ${String(bicycleType).trim()}. ` : "") +
      `Service: ${serviceName}. ` +
      `Preferred: ${preferred}. ` +
      `Please confirm availability.`;
  }

  const candidate = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" || parsed.hostname !== "wa.me") return null;
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Public guest booking service (Launch 05).
 * Targets POST /api/service-bookings anonymously with explicit Idempotency-Key.
 * Preserves NO fallback to legacy POST /api/demo-requests.
 */
export const appointmentService = {
  async createServiceBooking(payload, idempotencyKey, signal) {
    const response = await apiRequest("/api/service-bookings", {
      method: "POST",
      body: payload,
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
      auth: false,
      signal,
    });
    return parseBookingReceipt(response);
  },
};
