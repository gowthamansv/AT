import { useEffect, useRef, useState } from "react";
import { Check, FileText, Paperclip, TriangleAlert, X, LoaderCircle } from "lucide-react";
import { enquiry } from "../../data/manufacturing";
import { submitManufacturingEnquiry } from "../../services/manufacturingEnquiryService";

const EMPTY = { name: "", email: "", phone: "", product: "", material: "", quantity: "", description: "", consent: false, website: "" };
const ALLOWED_EXT = enquiry.accept.split(",").map((e) => e.trim().toLowerCase());

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = "Please enter your full name.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.phone.replace(/[^\d]/g, "").length < 7) e.phone = "Please enter a contact number.";
  if (!f.product.trim()) e.product = "Please name the product or component.";
  if (f.quantity && (!/^\d+$/.test(f.quantity) || Number(f.quantity) < 1)) e.quantity = "Please enter a whole number of 1 or more.";
  if (f.description.trim().length < 20) e.description = "Please describe the project in a little more detail (at least 20 characters).";
  if (!f.consent) e.consent = "Please confirm we may contact you about this enquiry.";
  return e;
}

/* 07 — Custom manufacturing / engineering enquiry */
function ManufacturingEnquiry({ prefill }) {
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle" });
  const formRef = useRef(null);

  // "Enquire" on a product category fills the product field (if still empty)
  useEffect(() => {
    if (!prefill?.text) return;
    setForm((f) => (f.product.trim() ? f : { ...f, product: prefill.text }));
  }, [prefill]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const addFiles = (list) => {
    setFileError("");
    const ok = [];
    for (const file of list) {
      const ext = `.${file.name.split(".").pop().toLowerCase()}`;
      if (!ALLOWED_EXT.includes(ext)) { setFileError(`${file.name}: unsupported file type.`); continue; }
      if (file.size > enquiry.maxFileMB * 1024 * 1024) { setFileError(`${file.name} is larger than ${enquiry.maxFileMB} MB.`); continue; }
      ok.push(file);
    }
    setFiles((prev) => {
      const next = [...prev, ...ok];
      if (next.length > enquiry.maxFiles) setFileError(`You can attach up to ${enquiry.maxFiles} files.`);
      return next.slice(0, enquiry.maxFiles);
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.website) return; // spam trap
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      formRef.current?.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setStatus({ state: "sending" });
    const res = await submitManufacturingEnquiry(form, files);
    setStatus(res.ok ? { state: "sent" } : { state: "failed", ...res });
  };

  const field = (key, label, input, required = false) => (
    <label className={`mfg-field ${errors[key] ? "has-error" : ""}`}>
      <span>{label} {required ? <em aria-hidden="true">*</em> : <small>(optional)</small>}</span>
      {input}
      {errors[key] && <small className="mfg-error" role="alert">{errors[key]}</small>}
    </label>
  );

  return (
    <section className="mfg-section mfg-enquiry" id="mfg-enquiry" aria-labelledby="mfg-enquiry-title">
      <div className="mfg-enquiry-intro" data-mfg-reveal>
        <span className="mfg-label">{enquiry.label}</span>
        <h2 id="mfg-enquiry-title">{enquiry.heading}</h2>
        <p>{enquiry.text}</p>
        <ul className="mfg-enquiry-points">
          <li>Components, tools, equipment and fixtures</li>
          <li>One-off prototypes or small batches</li>
          <li>Attach sketches, drawings or CAD files</li>
        </ul>
      </div>

      {status.state === "sent" ? (
        <div className="mfg-success" role="status" data-mfg-reveal>
          <Check size={26} />
          <h3>ENQUIRY RECEIVED.</h3>
          <p>Thank you, {form.name.split(" ")[0]}. The FWF engineering team will review your project and contact you at {form.email}.</p>
          <button type="button" className="mfg-btn" onClick={() => { setForm(EMPTY); setFiles([]); setStatus({ state: "idle" }); }}>
            SEND ANOTHER ENQUIRY
          </button>
        </div>
      ) : (
        <form ref={formRef} className="mfg-form" onSubmit={submit} noValidate data-mfg-reveal>
          <div className="mfg-form-grid">
            {field("name", "Full name", <input name="name" value={form.name} onChange={set("name")} autoComplete="name" />, true)}
            {field("email", "Email address", <input name="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />, true)}
            {field("phone", "Contact number", <input name="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />, true)}
            {field("product", "Product / component name", <input name="product" value={form.product} onChange={set("product")} placeholder="e.g. Custom chain guide" />, true)}
            {field(
              "material",
              "Material preference",
              <select name="material" value={form.material} onChange={set("material")}>
                <option value="">No preference</option>
                {enquiry.materialOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            )}
            {field("quantity", "Quantity required", <input name="quantity" inputMode="numeric" value={form.quantity} onChange={set("quantity")} placeholder="e.g. 1, 10, 50" />)}
          </div>

          {field("description", "Project description", <textarea name="description" rows={5} value={form.description} onChange={set("description")} placeholder="What should it do, what will it fit, and any dimensions or requirements you know." />, true)}

          <div className="mfg-field">
            <span>Reference drawing / image <small>(optional)</small></span>
            <label className="mfg-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addFiles(e.dataTransfer.files); }}>
              <Paperclip size={20} />
              <span>Drop files here or <u>browse</u></span>
              <small>Up to {enquiry.maxFiles} files · {enquiry.maxFileMB} MB each · JPG, PNG, PDF, DXF, DWG, STEP, STL</small>
              <input type="file" multiple accept={enquiry.accept} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            </label>
            {fileError && <small className="mfg-error" role="alert">{fileError}</small>}
            {files.length > 0 && (
              <ul className="mfg-files">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`}>
                    <FileText size={14} />
                    <span>{f.name}</span>
                    <small>{(f.size / 1024 / 1024).toFixed(1)} MB</small>
                    <button type="button" onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}><X size={13} /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <input className="mfg-trap" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} aria-hidden="true" />

          <label className={`mfg-consent ${errors.consent ? "has-error" : ""}`}>
            <input type="checkbox" name="consent" checked={form.consent} onChange={set("consent")} />
            <span>I agree that Freewheel Factory may contact me by email or phone about this enquiry.</span>
          </label>
          {errors.consent && <small className="mfg-error" role="alert">{errors.consent}</small>}

          {status.state === "failed" && (
            <div className="mfg-alert" role="alert">
              <TriangleAlert size={16} />
              <div>
                {status.reason === "not-configured" ? (
                  <>
                    <strong>Online enquiries are not active yet — your enquiry was not sent.</strong>
                    <p>Please contact the FWF team directly. Your details are still filled in above.</p>
                  </>
                ) : (
                  <>
                    <strong>We couldn't send your enquiry.</strong>
                    <p>Please try again in a moment. ({status.error})</p>
                  </>
                )}
              </div>
            </div>
          )}

          <button type="submit" className="mfg-btn mfg-btn--primary mfg-submit" disabled={status.state === "sending"}>
            {status.state === "sending" ? <><LoaderCircle size={15} className="mfg-spin" /> SENDING…</> : "REQUEST A MANUFACTURING QUOTE"}
          </button>
        </form>
      )}
    </section>
  );
}

export default ManufacturingEnquiry;
