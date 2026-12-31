import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, CalendarCheck, CheckCircle2, Copy, Check, ExternalLink, RotateCcw } from "lucide-react";
import { BIKE_TYPES, BOOKING_SERVICES, resolveBookingServiceId } from "../data/bookingPackages";
import { isApiConfigured } from "../services/apiClient";
import {
  appointmentService,
  buildServiceBookingPayload,
  buildWorkshopWhatsAppUrl,
  generateIdempotencyKey,
  getIstNowParts,
  isFutureIstDateTime,
  normalizeGuestPhone,
} from "../services/appointmentService";
import "../styles/client-portal.css";

function getDefaultFutureIst() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const { date } = getIstNowParts(tomorrow);
  return { date, time: "10:30" };
}

function validateForm(form) {
  const errors = {};
  const name = form.name.trim();
  if (name.length < 2 || name.length > 200) {
    errors.name = "Please enter your full name (2–200 characters).";
  }

  const normalizedPhone = normalizeGuestPhone(form.phoneNumber);
  if (!normalizedPhone) {
    errors.phoneNumber = "Please enter a valid 10-digit mobile number or international +country number.";
  }

  const email = form.email.trim();
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    errors.email = "Please enter a valid email address or leave it blank.";
  }

  if (!BIKE_TYPES.includes(form.bikeType)) {
    errors.bikeType = "Please select a supported bicycle type.";
  }

  if (form.bikeModel.trim().length > 160) {
    errors.bikeModel = "Brand & model cannot exceed 160 characters.";
  }

  if (!BOOKING_SERVICES.some((s) => s.id === form.serviceId)) {
    errors.serviceId = "Please select a valid service package.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.appointmentDate)) {
    errors.appointmentDate = "Please choose a preferred calendar date.";
  }
  if (!/^\d{2}:\d{2}(:\d{2})?$/.test(form.appointmentTime)) {
    errors.appointmentTime = "Please choose an exact preferred time (IST).";
  }
  if (!errors.appointmentDate && !errors.appointmentTime) {
    if (!isFutureIstDateTime(form.appointmentDate, form.appointmentTime)) {
      errors.appointmentTime = "Preferred date and time must be in the future (Asia/Kolkata IST).";
    }
  }

  if (form.address.trim().length > 1000) {
    errors.address = "Address cannot exceed 1000 characters.";
  }
  if (form.notes.trim().length > 1000) {
    errors.notes = "Additional issues cannot exceed 1000 characters.";
  }
  return errors;
}

/**
 * Phase 1 Launch 05 — Guest Service Booking Request Flow.
 * Submits anonymously to POST /api/service-bookings with stable per-attempt Idempotency-Key.
 * Preserves existing three-step visual layout, design tokens, and zero login/OTP requirement.
 * No automatic confirmation, no fake receipts, no legacy /api/demo-requests fallback.
 */
function Appointment() {
  const [searchParams] = useSearchParams();
  const apiReady = isApiConfigured();
  const defaults = useMemo(getDefaultFutureIst, []);
  const istToday = useMemo(() => getIstNowParts().date, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const initialServiceId = useMemo(
    () => resolveBookingServiceId(searchParams.get("service")),
    [searchParams]
  );

  const [form, setForm] = useState({
    name: "",
    phoneNumber: "",
    email: "",
    bikeType: "Mountain Bike (MTB)",
    bikeModel: "",
    serviceId: initialServiceId,
    appointmentDate: defaults.date,
    appointmentTime: defaults.time,
    address: "",
    notes: "",
  });

  // State machine: editing | submitting | success | rejected | uncertain | conflict
  const [submitState, setSubmitState] = useState("editing");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [whatsAppUrl, setWhatsAppUrl] = useState(null);
  const [whatsAppConsent, setWhatsAppConsent] = useState(false);
  const [copied, setCopied] = useState(false);

  // In-memory idempotency snapshot (never stored in localStorage/sessionStorage/URLs)
  const attemptRef = useRef(null);
  const inFlightRef = useRef(false);
  const handoffAttemptedRef = useRef(null);

  const selectedService = useMemo(
    () => BOOKING_SERVICES.find((s) => s.id === form.serviceId) || BOOKING_SERVICES[0],
    [form.serviceId]
  );

  // Warn before reloading/closing tab while a request is in flight or outcome is uncertain
  useEffect(() => {
    if (submitState !== "submitting" && submitState !== "uncertain") return;
    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [submitState]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitState === "rejected") {
      setSubmitState("editing");
      setErrorMessage("");
    }
  };

  const executeSubmit = async (payload, idempotencyKey, consentSnapshot = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitState("submitting");
    setErrorMessage("");

    // Synchronously reserve a detached new tab during the user click gesture
    // so browsers do not popup-block the WhatsApp handoff after the async API resolves.
    let reservedTab = null;
    try {
      reservedTab = window.open("about:blank", "_blank");
      if (reservedTab) {
        reservedTab.opener = null;
      }
    } catch {
      reservedTab = null;
    }

    const closeReservedTab = () => {
      if (reservedTab && !reservedTab.closed) {
        try {
          reservedTab.close();
        } catch {
          // Ignore browser close restrictions
        }
      }
      reservedTab = null;
    };

    try {
      const result = await appointmentService.createServiceBooking(payload, idempotencyKey);
      const serviceEntry = BOOKING_SERVICES.find((s) => s.id === payload.servicePackageCode);
      const waUrl = buildWorkshopWhatsAppUrl({
        bookingReference: result.bookingReference,
        serviceName: serviceEntry?.name || "Bicycle Service",
        servicePackageCode: payload.servicePackageCode,
        preferredDate: payload.preferredDate,
        preferredTime: payload.preferredTime,
        bicycleType: payload.bicycleType,
        consentToShareDetails: consentSnapshot,
        name: payload.name,
        phoneNumber: payload.phoneNumber,
        email: payload.email,
        address: payload.address,
        bicycleModel: payload.bicycleModel,
        issueNotes: payload.issueNotes,
      });
      setReceipt(result);
      setWhatsAppUrl(waUrl);
      setSubmitState("success");
      attemptRef.current = null;
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Attempt customer-initiated WhatsApp handoff ONCE after verified receipt.
      // Booking remains Pending regardless of popup blocker or whether the customer sends the message.
      if (waUrl && handoffAttemptedRef.current !== result.bookingReference) {
        handoffAttemptedRef.current = result.bookingReference;
        if (reservedTab && !reservedTab.closed) {
          try {
            reservedTab.location.replace(waUrl);
            reservedTab = null;
          } catch {
            closeReservedTab();
          }
        } else {
          try {
            window.open(waUrl, "_blank", "noopener,noreferrer");
          } catch {
            // Blocked popup or unavailable handler: explicit fallback button remains visible on receipt.
          }
        }
      } else {
        closeReservedTab();
      }
    } catch (err) {
      closeReservedTab();
      const status = err?.status ?? 0;
      if (status === 400) {
        // Definitive validation rejection before commit: safe to fix & submit with a new key next time
        attemptRef.current = null;
        setSubmitState("rejected");
        setErrorMessage(err.message || "Please check the highlighted details and try again.");
        if (Array.isArray(err.errors)) {
          const mapped = {};
          for (const d of err.errors) {
            if (d?.field && d?.message) {
              const f = String(d.field).toLowerCase();
              if (f.includes("name")) mapped.name = d.message;
              else if (f.includes("phone")) mapped.phoneNumber = d.message;
              else if (f.includes("email")) mapped.email = d.message;
              else if (f.includes("bicycletype")) mapped.bikeType = d.message;
              else if (f.includes("bicyclemodel")) mapped.bikeModel = d.message;
              else if (f.includes("servicepackage")) mapped.serviceId = d.message;
              else if (f.includes("preferreddate")) mapped.appointmentDate = d.message;
              else if (f.includes("preferredtime")) mapped.appointmentTime = d.message;
              else if (f.includes("address")) mapped.address = d.message;
              else if (f.includes("issuenotes")) mapped.notes = d.message;
            }
          }
          if (Object.keys(mapped).length > 0) setFieldErrors(mapped);
        }
      } else if (status === 409) {
        // Do NOT silently generate a new key or auto-resubmit on conflict
        setSubmitState("conflict");
        setErrorMessage(
          err.message ||
            "This submission conflicts with a previous request using the same reference key. Start a new booking only if you intend to submit a separate request."
        );
      } else if (status === 401 || status === 403 || status === 404) {
        setSubmitState("rejected");
        setErrorMessage(
          "Online booking is temporarily misconfigured or unavailable. Please contact the workshop directly."
        );
      } else if (status === 429) {
        const waitHint = err?.retryAfter ? ` Please wait ${err.retryAfter} seconds.` : " Please wait a few minutes.";
        setSubmitState("uncertain");
        setErrorMessage(`Too many booking requests from this connection.${waitHint} Retry with the same details when ready.`);
      } else {
        // 5xx, network failure, timeout, or malformed 2xx receipt — keep original key & payload!
        setSubmitState("uncertain");
        setErrorMessage(
          err?.message ||
            "We could not confirm whether your request was saved. Retry safely using the same request details so no duplicate booking is created."
        );
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!apiReady || submitState === "submitting" || submitState === "success") return;

    // If outcome is uncertain, retry with the exact frozen key + payload + consent snapshot
    if (submitState === "uncertain" && attemptRef.current) {
      await executeSubmit(attemptRef.current.payload, attemptRef.current.key, attemptRef.current.consent);
      return;
    }

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Please review the required fields before submitting.");
      const firstKey = Object.keys(errors)[0];
      const targetId = {
        name: "appt-name",
        phoneNumber: "appt-phone",
        email: "appt-email",
        bikeType: "appt-bike-type",
        bikeModel: "appt-bike-model",
        serviceId: "appt-service",
        appointmentDate: "appt-date",
        appointmentTime: "appt-time",
        address: "appt-address",
        notes: "appt-notes",
      }[firstKey];
      if (targetId) document.getElementById(targetId)?.focus();
      return;
    }

    const payload = buildServiceBookingPayload(form);
    const key = generateIdempotencyKey();
    const consentSnapshot = whatsAppConsent;
    attemptRef.current = { key, payload, consent: consentSnapshot };
    await executeSubmit(payload, key, consentSnapshot);
  };

  const handleBookAnother = () => {
    const next = getDefaultFutureIst();
    attemptRef.current = null;
    handoffAttemptedRef.current = null;
    setReceipt(null);
    setWhatsAppUrl(null);
    setWhatsAppConsent(false);
    setFieldErrors({});
    setErrorMessage("");
    setCopied(false);
    setSubmitState("editing");
    setForm({
      name: "",
      phoneNumber: "",
      email: "",
      bikeType: "Mountain Bike (MTB)",
      bikeModel: "",
      serviceId: BOOKING_SERVICES[0].id,
      appointmentDate: next.date,
      appointmentTime: next.time,
      address: "",
      notes: "",
    });
  };

  const handleResetAfterConflict = () => {
    attemptRef.current = null;
    setErrorMessage("");
    setSubmitState("editing");
  };

  const handleCopyReference = async () => {
    if (!receipt?.bookingReference || !navigator?.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(receipt.bookingReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const isLocked = submitState === "submitting" || submitState === "uncertain" || submitState === "conflict";

  return (
    <main className="fw-appt-page">
      <div className="fw-appt-container">
        <header className="fw-portal-header">
          <div>
            <span className="fw-portal-eyebrow">FREEWHEEL FACTORY WORKSHOP BOOKING</span>
            <h1 className="fw-portal-title">Book a Service</h1>
            <p className="fw-portal-subtitle">
              Submit your service request without creating an account. Our workshop team will review availability and contact you to confirm.
            </p>
          </div>
        </header>

        {submitState === "success" && receipt ? (
          <section className="fw-portal-card" role="status" aria-live="polite" style={{ maxWidth: "720px", margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px", color: "#c8ff00" }}>
              <CheckCircle2 size={24} />
              <span className="fw-portal-eyebrow" style={{ margin: 0 }}>PENDING CONFIRMATION</span>
            </div>

            <h2 style={{ fontSize: "clamp(22px, 3vw, 30px)", margin: "0 0 12px" }}>Service request received</h2>
            <p style={{ color: "#b8b8b8", fontSize: "14px", lineHeight: 1.65, margin: "0 0 22px" }}>
              Service request received. Pending confirmation. Reference: <strong className="fw-portal-mono">{receipt.bookingReference}</strong>. You can send a message to FreeWheel Factory on WhatsApp; our workshop will contact you to confirm availability.
            </p>

            <div className="fw-appt-summary-item" style={{ padding: "16px", background: "#0d0d0d", borderRadius: "6px", border: "1px solid #2b2b2b", marginBottom: "22px" }}>
              <div>
                <div style={{ fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase", color: "#9b9b9b", marginBottom: "4px" }}>
                  Booking Reference
                </div>
                <strong className="fw-portal-mono" style={{ fontSize: "20px", letterSpacing: "0.06em" }}>
                  {receipt.bookingReference}
                </strong>
                <div style={{ fontSize: "12px", color: "#9b9b9b", marginTop: "4px" }}>
                  Status: {receipt.status}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyReference}
                className="fw-portal-btn fw-portal-btn--ghost"
                aria-label="Copy booking reference"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            {!whatsAppUrl && (
              <div className="fw-portal-alert fw-portal-alert--info" style={{ marginBottom: "18px" }}>
                WhatsApp contact unavailable in this environment. Your request is safely saved — our workshop will contact you to confirm.
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="fw-portal-btn fw-portal-btn--primary"
                >
                  <ExternalLink size={15} />
                  Open WhatsApp
                </a>
              )}
              <button
                type="button"
                className={whatsAppUrl ? "fw-portal-btn fw-portal-btn--ghost" : "fw-portal-btn fw-portal-btn--primary"}
                onClick={handleBookAnother}
              >
                <RotateCcw size={15} />
                Book another service
              </button>
              <Link to="/services" className="fw-portal-btn fw-portal-btn--ghost">
                Back to Services
              </Link>
              <Link to="/" className="fw-portal-btn fw-portal-btn--ghost">
                Home
              </Link>
            </div>
          </section>
        ) : (
          <div className="fw-appt-layout">
            <section className="fw-portal-card">
              {!apiReady && (
                <div className="fw-portal-alert fw-portal-alert--error" role="alert" style={{ marginBottom: "18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, marginBottom: "4px" }}>
                    <AlertTriangle size={17} /> Booking Service Unavailable
                  </div>
                  <p style={{ margin: 0 }}>
                    The booking API endpoint is not configured for this environment. Please contact the workshop directly.
                  </p>
                </div>
              )}

              {errorMessage && (
                <div
                  className="fw-portal-alert fw-portal-alert--error"
                  role="alert"
                  style={{ marginBottom: "18px" }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, marginBottom: "4px" }}>
                    <AlertTriangle size={17} />
                    {submitState === "uncertain"
                      ? "Submission Status Unconfirmed"
                      : submitState === "conflict"
                        ? "Request Conflict"
                        : "Could not submit booking"}
                  </div>
                  <p style={{ margin: 0 }}>{errorMessage}</p>
                  {submitState === "conflict" && (
                    <button
                      type="button"
                      onClick={handleResetAfterConflict}
                      className="fw-portal-btn fw-portal-btn--ghost"
                      style={{ marginTop: "10px" }}
                    >
                      Edit and start a new request
                    </button>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="fw-appt-step-head">
                  <div><span>01</span><h2>Rider Contact Details</h2></div>
                </div>

                <div className="fw-portal-field">
                  <label htmlFor="appt-name">Full Name *</label>
                  <input
                    id="appt-name"
                    className="fw-portal-input"
                    type="text"
                    maxLength={200}
                    autoComplete="name"
                    disabled={isLocked}
                    aria-invalid={Boolean(fieldErrors.name)}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter your full name"
                  />
                  {fieldErrors.name && <span className="fw-portal-error-text" role="alert">{fieldErrors.name}</span>}
                </div>

                <div className="fw-appt-row-2">
                  <div className="fw-portal-field">
                    <label htmlFor="appt-phone">Mobile Number *</label>
                    <input
                      id="appt-phone"
                      className="fw-portal-input"
                      type="tel"
                      inputMode="tel"
                      maxLength={16}
                      autoComplete="tel"
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.phoneNumber)}
                      value={form.phoneNumber}
                      onChange={(e) => updateField("phoneNumber", e.target.value.replace(/[^\d+\s\-()]/g, "").slice(0, 16))}
                      placeholder="10-digit mobile or +91..."
                    />
                    {fieldErrors.phoneNumber && <span className="fw-portal-error-text" role="alert">{fieldErrors.phoneNumber}</span>}
                  </div>

                  <div className="fw-portal-field">
                    <label htmlFor="appt-email">Email Address (Optional)</label>
                    <input
                      id="appt-email"
                      className="fw-portal-input"
                      type="email"
                      maxLength={254}
                      autoComplete="email"
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="rider@example.com"
                    />
                    {fieldErrors.email && <span className="fw-portal-error-text" role="alert">{fieldErrors.email}</span>}
                  </div>
                </div>

                <div className="fw-appt-step-head">
                  <div><span>02</span><h2>Bicycle Information</h2></div>
                </div>

                <div className="fw-appt-row-2">
                  <div className="fw-portal-field">
                    <label htmlFor="appt-bike-type">Bicycle Type *</label>
                    <select
                      id="appt-bike-type"
                      className="fw-portal-select"
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.bikeType)}
                      value={form.bikeType}
                      onChange={(e) => updateField("bikeType", e.target.value)}
                    >
                      {BIKE_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    {fieldErrors.bikeType && <span className="fw-portal-error-text" role="alert">{fieldErrors.bikeType}</span>}
                  </div>

                  <div className="fw-portal-field">
                    <label htmlFor="appt-bike-model">Brand &amp; Model (Optional)</label>
                    <input
                      id="appt-bike-model"
                      className="fw-portal-input"
                      type="text"
                      maxLength={160}
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.bikeModel)}
                      value={form.bikeModel}
                      onChange={(e) => updateField("bikeModel", e.target.value)}
                      placeholder="e.g. Trek Slash 8 / Specialized Tarmac"
                    />
                    {fieldErrors.bikeModel && <span className="fw-portal-error-text" role="alert">{fieldErrors.bikeModel}</span>}
                  </div>
                </div>

                <div className="fw-appt-step-head">
                  <div><span>03</span><h2>Service Package &amp; Preferred Time</h2></div>
                </div>

                <div className="fw-portal-field">
                  <label htmlFor="appt-service">Required Service Package *</label>
                  <select
                    id="appt-service"
                    className="fw-portal-select"
                    disabled={isLocked}
                    aria-invalid={Boolean(fieldErrors.serviceId)}
                    value={form.serviceId}
                    onChange={(e) => updateField("serviceId", e.target.value)}
                  >
                    {BOOKING_SERVICES.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.name} (From ₹{srv.startingPrice})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.serviceId && <span className="fw-portal-error-text" role="alert">{fieldErrors.serviceId}</span>}
                </div>

                <div className="fw-appt-row-2">
                  <div className="fw-portal-field">
                    <label htmlFor="appt-date">Preferred Date (IST) *</label>
                    <input
                      id="appt-date"
                      className="fw-portal-input"
                      type="date"
                      min={istToday}
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.appointmentDate)}
                      value={form.appointmentDate}
                      onChange={(e) => updateField("appointmentDate", e.target.value)}
                    />
                    {fieldErrors.appointmentDate && <span className="fw-portal-error-text" role="alert">{fieldErrors.appointmentDate}</span>}
                  </div>

                  <div className="fw-portal-field">
                    <label htmlFor="appt-time">Preferred Time (IST) *</label>
                    <input
                      id="appt-time"
                      className="fw-portal-input"
                      type="time"
                      disabled={isLocked}
                      aria-invalid={Boolean(fieldErrors.appointmentTime)}
                      value={form.appointmentTime}
                      onChange={(e) => updateField("appointmentTime", e.target.value)}
                    />
                    {fieldErrors.appointmentTime && <span className="fw-portal-error-text" role="alert">{fieldErrors.appointmentTime}</span>}
                  </div>
                </div>

                <div className="fw-portal-field">
                  <label htmlFor="appt-address">Address / Drop-off Notes (Optional)</label>
                  <textarea
                    id="appt-address"
                    className="fw-portal-textarea"
                    maxLength={1000}
                    autoComplete="street-address"
                    disabled={isLocked}
                    aria-invalid={Boolean(fieldErrors.address)}
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Provide pickup address or specify 'In-Store Drop Off'"
                  />
                  {fieldErrors.address && <span className="fw-portal-error-text" role="alert">{fieldErrors.address}</span>}
                </div>

                <div className="fw-portal-field">
                  <label htmlFor="appt-notes">Additional Issues / Complaints (Optional)</label>
                  <textarea
                    id="appt-notes"
                    className="fw-portal-textarea"
                    maxLength={1000}
                    disabled={isLocked}
                    aria-invalid={Boolean(fieldErrors.notes)}
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    placeholder="e.g. Rear brake spongy, fork needs 50hr service, unusual BB noise under load"
                  />
                  {fieldErrors.notes && <span className="fw-portal-error-text" role="alert">{fieldErrors.notes}</span>}
                </div>

                <label
                  htmlFor="appt-wa-consent"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    margin: "0 0 14px",
                    padding: "12px",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "6px",
                    background: "rgba(255,255,255,0.03)",
                    cursor: isLocked ? "not-allowed" : "pointer",
                    fontSize: "12px",
                    color: "#d4d4d8",
                    lineHeight: 1.5,
                  }}
                >
                  <input
                    id="appt-wa-consent"
                    type="checkbox"
                    checked={whatsAppConsent}
                    disabled={isLocked}
                    onChange={(e) => setWhatsAppConsent(e.target.checked)}
                    style={{ marginTop: "2px", accentColor: "#E10600", flexShrink: 0 }}
                  />
                  <span>
                    I agree to include my submitted contact details, bicycle details and service remarks in the WhatsApp message sent to FreeWheel Factory. I understand that these details will be transferred to WhatsApp when the chat opens. (Optional)
                  </span>
                </label>

                <p style={{ fontSize: "12px", color: "#9b9b9b", lineHeight: 1.55, margin: "0 0 16px" }}>
                  By submitting this request, you agree that FreeWheel Factory workshop staff may contact you about your booking request. Preferred date and time are subject to workshop confirmation and do not reserve a slot.
                </p>

                <button
                  type="submit"
                  className="fw-portal-btn fw-portal-btn--primary fw-portal-btn--full"
                  disabled={!apiReady || submitState === "submitting" || submitState === "conflict"}
                >
                  <CalendarCheck size={16} />
                  {submitState === "submitting"
                    ? "Submitting Request..."
                    : submitState === "uncertain"
                      ? "Retry Same Request Safely"
                      : "Submit Service Request"}
                </button>
              </form>
            </section>

            <aside style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div className="fw-portal-card">
                <span className="fw-portal-eyebrow">SELECTED PACKAGE SUMMARY</span>
                <div className="fw-appt-summary-item">
                  <span>Selected Package</span>
                  <strong>{selectedService.name}</strong>
                </div>
                <div className="fw-appt-summary-item">
                  <span>Category</span>
                  <span>{selectedService.category}</span>
                </div>
                <div className="fw-appt-summary-item">
                  <span>Est. Duration</span>
                  <span>{selectedService.estimatedDuration}</span>
                </div>
                <div className="fw-appt-summary-item">
                  <span>Starting From</span>
                  <strong className="fw-portal-mono">₹{selectedService.startingPrice}</strong>
                </div>
                <div className="fw-appt-summary-item" style={{ borderBottom: "none" }}>
                  <span>Preferred Date / Time</span>
                  <span>{form.appointmentDate} · {form.appointmentTime} IST</span>
                </div>
              </div>

              <div className="fw-portal-card">
                <span className="fw-portal-eyebrow">PRECISION WORKSHOP PROMISE</span>
                <ul className="fw-appt-benefits">
                  <li><CheckCircle2 size={15} color="#E10600" /> Calibrated Torque Specs on All Bolts</li>
                  <li><CheckCircle2 size={15} color="#E10600" /> Dedicated Suspension Damper Laboratory</li>
                  <li><CheckCircle2 size={15} color="#E10600" /> Manual Staff Confirmation via Call / WhatsApp</li>
                  <li><CheckCircle2 size={15} color="#E10600" /> Digital Pre-Service Condition Audit</li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default Appointment;
