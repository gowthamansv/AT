import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ImagePlus, TriangleAlert, X, LoaderCircle } from "lucide-react";
import { customizationServices, enquiryLimits, fwfContact, manufacturers } from "../../data/customization";
import { submitCustomizationRequest } from "../../services/customizationRequestService";

const EMPTY = {
  name: "", email: "", phone: "", manufacturer: "", manufacturerOther: "", model: "",
  year: "", currentSpecs: "", areas: [], modifications: "", consent: false, website: "",
};

const thisYear = new Date().getFullYear();
const YEARS = Array.from({ length: thisYear + 1 - 1995 + 1 }, (_, i) => String(thisYear + 1 - i));

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.replace(/[^\d]/g, "").length < 7) e.phone = "Please enter a phone number we can reach you on.";
  if (!f.manufacturer) e.manufacturer = "Please choose the manufacturer.";
  if (f.manufacturer === "Other" && !f.manufacturerOther.trim()) e.manufacturerOther = "Please enter the manufacturer.";
  if (!f.model.trim()) e.model = "Please enter the model.";
  if (f.modifications.trim().length < 10) e.modifications = "Please describe the modifications you would like (a sentence or two).";
  if (!f.consent) e.consent = "Please confirm we may contact you about this request.";
  return e;
}

/* Existing-bicycle customization enquiry */
function CustomizationEnquiry({ preselect }) {
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle" });
  const formRef = useRef(null);

  // "Enquire about this" on a service card ticks that area
  useEffect(() => {
    if (!preselect?.id) return;
    setForm((f) => (f.areas.includes(preselect.id) ? f : { ...f, areas: [...f.areas, preselect.id] }));
  }, [preselect]);

  const previews = useMemo(() => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const toggleArea = (id) =>
    setForm((f) => ({ ...f, areas: f.areas.includes(id) ? f.areas.filter((a) => a !== id) : [...f.areas, id] }));

  const addFiles = (list) => {
    setFileError("");
    const incoming = [...list];
    const ok = [];
    for (const file of incoming) {
      if (!file.type.startsWith("image/")) { setFileError(`${file.name} is not an image.`); continue; }
      if (file.size > enquiryLimits.maxFileMB * 1024 * 1024) { setFileError(`${file.name} is larger than ${enquiryLimits.maxFileMB} MB.`); continue; }
      ok.push(file);
    }
    setFiles((prev) => {
      const next = [...prev, ...ok];
      if (next.length > enquiryLimits.maxFiles) setFileError(`You can attach up to ${enquiryLimits.maxFiles} photos.`);
      return next.slice(0, enquiryLimits.maxFiles);
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.website) return; // spam trap filled by bots
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      formRef.current?.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setStatus({ state: "sending" });
    const res = await submitCustomizationRequest(form, files);
    setStatus(res.ok ? { state: "sent" } : { state: "failed", ...res });
  };

  const field = (key, label, input, { required = false, hint } = {}) => (
    <label className={`cz-field ${errors[key] ? "has-error" : ""}`}>
      <span>
        {label} {required ? <em aria-hidden="true">*</em> : <small>(optional)</small>}
      </span>
      {input}
      {hint && !errors[key] && <small className="cz-hint">{hint}</small>}
      {errors[key] && <small className="cz-error" role="alert">{errors[key]}</small>}
    </label>
  );

  if (status.state === "sent") {
    return (
      <section className="cz-section cz-enquiry" id="customization-enquiry">
        <div className="cz-success" role="status">
          <Check size={28} />
          <h2>REQUEST RECEIVED.</h2>
          <p>Thank you, {form.name.split(" ")[0]}. The FWF team will review your {form.manufacturer === "Other" ? form.manufacturerOther : form.manufacturer} {form.model} and contact you at {form.email}.</p>
          <button type="button" className="cz-btn" onClick={() => { setForm(EMPTY); setFiles([]); setStatus({ state: "idle" }); }}>
            SUBMIT ANOTHER REQUEST
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="cz-section cz-enquiry" id="customization-enquiry" aria-labelledby="cz-enquiry-title">
      <header className="cz-section-head" data-cz-reveal>
        <span className="cz-label">CUSTOMIZATION REQUEST / 004</span>
        <h2 id="cz-enquiry-title">CUSTOMIZE YOUR BICYCLE.</h2>
        <p>Tell us about your bicycle and what you want to change. An FWF technician will review it and get back to you with options and a quotation.</p>
      </header>

      <form ref={formRef} className="cz-form" onSubmit={submit} noValidate data-cz-reveal>
        <fieldset>
          <legend>01 · YOUR DETAILS</legend>
          <div className="cz-grid cz-grid--3">
            {field("name", "Full name", <input name="name" value={form.name} onChange={set("name")} autoComplete="name" />, { required: true })}
            {field("email", "Email", <input name="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />, { required: true })}
            {field("phone", "Phone number", <input name="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />, { required: true })}
          </div>
        </fieldset>

        <fieldset>
          <legend>02 · YOUR BICYCLE</legend>
          <div className="cz-grid cz-grid--3">
            {field(
              "manufacturer",
              "Manufacturer",
              <select name="manufacturer" value={form.manufacturer} onChange={set("manufacturer")}>
                <option value="">Select manufacturer</option>
                {manufacturers.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>,
              { required: true }
            )}
            {form.manufacturer === "Other" &&
              field("manufacturerOther", "Manufacturer name", <input name="manufacturerOther" value={form.manufacturerOther} onChange={set("manufacturerOther")} />, { required: true })}
            {field("model", "Model", <input name="model" value={form.model} onChange={set("model")} placeholder="e.g. Supreme DH" />, { required: true })}
            {field(
              "year",
              "Model year",
              <select name="year" value={form.year} onChange={set("year")}>
                <option value="">Not sure</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            )}
          </div>
          {field("currentSpecs", "Current specifications", <textarea name="currentSpecs" rows={3} value={form.currentSpecs} onChange={set("currentSpecs")} placeholder="Fork, shock, wheels, drivetrain, brakes — whatever you know." />)}
        </fieldset>

        <fieldset>
          <legend>03 · WHAT YOU WANT TO CHANGE</legend>
          <div className="cz-areas" role="group" aria-label="Customization areas">
            {customizationServices.map((s) => (
              <button
                key={s.id}
                type="button"
                className={form.areas.includes(s.id) ? "is-active" : ""}
                aria-pressed={form.areas.includes(s.id)}
                onClick={() => toggleArea(s.id)}
              >
                {form.areas.includes(s.id) && <Check size={12} />}
                {s.title.replace(/ UPGRADES| CUSTOMIZATION/, "").toLowerCase()}
              </button>
            ))}
          </div>
          {field(
            "modifications",
            "Desired modifications",
            <textarea name="modifications" rows={5} value={form.modifications} onChange={set("modifications")} placeholder="Describe what you would like to upgrade or change, and how you ride." />,
            { required: true }
          )}

          <div className="cz-field">
            <span>Photos of your bicycle <small>(optional)</small></span>
            <label
              className="cz-drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}
            >
              <ImagePlus size={22} />
              <span>Drop photos here or <u>browse</u></span>
              <small>Up to {enquiryLimits.maxFiles} images · {enquiryLimits.maxFileMB} MB each · JPG, PNG, WEBP, HEIC</small>
              <input type="file" accept={enquiryLimits.accept} multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </label>
            {fileError && <small className="cz-error" role="alert">{fileError}</small>}
            {previews.length > 0 && (
              <ul className="cz-thumbs">
                {previews.map((p, i) => (
                  <li key={p.url}>
                    <img src={p.url} alt={p.file.name} />
                    <button type="button" onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} aria-label={`Remove ${p.file.name}`}><X size={12} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </fieldset>

        {/* spam trap — hidden from people */}
        <input className="cz-trap" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} aria-hidden="true" />

        <label className={`cz-consent ${errors.consent ? "has-error" : ""}`}>
          <input type="checkbox" name="consent" checked={form.consent} onChange={set("consent")} />
          <span>I agree that Freewheel Factory may contact me by email or phone about this request.</span>
        </label>
        {errors.consent && <small className="cz-error" role="alert">{errors.consent}</small>}

        {status.state === "failed" && (
          <div className="cz-alert" role="alert">
            <TriangleAlert size={16} />
            <div>
              {status.reason === "not-configured" ? (
                <>
                  <strong>Online requests are not active yet — your request was not sent.</strong>
                  <p>
                    {fwfContact.email || fwfContact.phone ? (
                      <>Please contact FWF directly{fwfContact.email && <> at <a href={`mailto:${fwfContact.email}`}>{fwfContact.email}</a></>}{fwfContact.phone && <> or call <a href={`tel:${fwfContact.phone.replace(/\s/g, "")}`}>{fwfContact.phone}</a></>}.</>
                    ) : (
                      <>Please contact the FWF workshop directly. Your details are still filled in above.</>
                    )}
                  </p>
                </>
              ) : (
                <>
                  <strong>We couldn't send your request.</strong>
                  <p>Please try again in a moment. ({status.error})</p>
                </>
              )}
            </div>
          </div>
        )}

        <button type="submit" className="cz-btn cz-btn--primary cz-submit" disabled={status.state === "sending"}>
          {status.state === "sending" ? <><LoaderCircle size={15} className="cz-spin" /> SENDING…</> : "SUBMIT CUSTOMIZATION REQUEST"}
        </button>
      </form>
    </section>
  );
}

export default CustomizationEnquiry;
