import { useMemo, useState } from "react";
import { X, Download, Copy, Trash2, FolderOpen, TriangleAlert, Check, Camera } from "lucide-react";
import { componentCatalogue, describeSelection } from "../data/componentCatalogue";
import { useConfigurator } from "../store/configuratorStore";
import { useToast } from "../store/toastStore";
import { evaluateCompatibility, STATUS_LABEL } from "../utils/compatibility";
import { calculateBuildPrice } from "../utils/pricing";
import { buildSummary, downloadFile, isSupabaseConfigured, newId, saveBuildRemote, shareUrl, submitQuotation } from "../services/buildService";

function Drawer({ title, children }) {
  const closeDrawer = useConfigurator((s) => s.closeDrawer);
  return (
    <aside className="th-drawer" aria-label={title}>
      <header>
        <span className="th-label">{title}</span>
        <button type="button" className="th-icon-btn" onClick={closeDrawer} aria-label="Close"><X size={15} /></button>
      </header>
      <div className="th-drawer-body">{children}</div>
    </aside>
  );
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "build";

/* ---------------- Parts used / history / checks ---------------- */
export function SummaryDrawer({ model }) {
  const selections = useConfigurator((s) => s.selections);
  const buildName = useConfigurator((s) => s.buildName);
  const changeLog = useConfigurator((s) => s.changeLog);
  const openDrawer = useConfigurator((s) => s.openDrawer);
  const openCategory = useConfigurator((s) => s.openCategory);
  const [tab, setTab] = useState("parts");
  const compat = useMemo(() => evaluateCompatibility(selections), [selections]);
  const price = calculateBuildPrice(selections);

  return (
    <Drawer title="BUILD SUMMARY">
      <div className="th-tabs th-tabs--full" role="tablist">
        {[["parts", "Parts used"], ["checks", `Checks${compat.incompatible.length ? ` (${compat.incompatible.length})` : ""}`], ["history", "History"]].map(([id, l]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>

      {tab === "parts" && (
        <>
          {componentCatalogue.map((c) => (
            <section key={c.id} className="th-sum-section">
              <button type="button" className="th-sum-cat" onClick={() => openCategory(c.id)}>{c.name.toUpperCase()} →</button>
              <dl>
                {c.groups.map((g) => (
                  <div key={g.id}>
                    <dt>{g.label}</dt>
                    <dd>{describeSelection(g.id, selections[g.id])}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <div className="th-sum-total">
            <span>Estimated price</span>
            <strong>{price.label}</strong>
          </div>
          <div className="th-drawer-actions">
            <button type="button" className="th-btn" onClick={() => downloadFile(`${slug(buildName)}-summary.json`, JSON.stringify(buildSummary({ modelSlug: model.slug, buildName, selections }), null, 2))}>
              <Download size={14} /> DOWNLOAD SUMMARY
            </button>
            <button type="button" className="th-btn th-btn--accent" onClick={() => openDrawer("quote")}>REQUEST QUOTATION</button>
          </div>
        </>
      )}

      {tab === "checks" && (
        <ul className="th-checks">
          {[...compat.incompatible, ...compat.unverified, ...compat.results.filter((r) => r.status === "compatible")].map((r) => (
            <li key={r.rule.id} className={`th-check th-check--${r.status}`}>
              <span className={`th-status th-status--${r.status}`}>{STATUS_LABEL[r.status]}</span>
              <strong>{r.rule.label}</strong>
              <p>{r.message}</p>
            </li>
          ))}
        </ul>
      )}

      {tab === "history" &&
        (changeLog.length ? (
          <ol className="th-history">
            {changeLog.map((h, i) => (
              <li key={`${h.at}-${i}`}>
                <time>{new Date(h.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
                <strong>{h.label}</strong>
                <span>{h.from} → {h.to}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="th-muted">No changes yet. Every component change is recorded here.</p>
        ))}
    </Drawer>
  );
}

/* ---------------- Save / my builds ---------------- */
export function SaveDrawer({ model }) {
  const s = useConfigurator();
  const toast = useToast((t) => t.show);
  const [busy, setBusy] = useState(false);
  const builds = s.savedBuilds.filter((b) => b.modelSlug === model.slug);

  const save = async () => {
    setBusy(true);
    const existing = builds.find((b) => b.name === s.buildName);
    const build = { id: existing?.id || newId(), modelSlug: model.slug, buildName: s.buildName, name: s.buildName, selections: s.selections, savedAt: Date.now() };
    s.upsertSavedBuild(build);
    const res = await saveBuildRemote(build);
    setBusy(false);
    toast(res.remote ? "Build saved on this device and to the FWF database" : res.error ? `Saved on this device (cloud save failed: ${res.error})` : "Build saved on this device", "ok");
  };

  return (
    <Drawer title="SAVE BUILD">
      <label className="th-field">
        <span>Build name</span>
        <input value={s.buildName} onChange={(e) => s.setBuildName(e.target.value)} />
      </label>
      <button type="button" className="th-btn th-btn--accent th-btn--block" onClick={save} disabled={busy}>
        <Check size={14} /> {busy ? "SAVING…" : "SAVE CONFIGURATION"}
      </button>
      <p className="th-muted">{isSupabaseConfigured ? "Saved on this device and to the FWF database." : "Saved on this device. Cloud saving activates once the FWF database is connected."}</p>

      <span className="th-label th-gap">MY BUILDS</span>
      {builds.length ? (
        <ul className="th-builds">
          {builds.map((b) => (
            <li key={b.id}>
              <div>
                <strong>{b.name}</strong>
                <time>{new Date(b.savedAt).toLocaleString()}</time>
              </div>
              <button type="button" className="th-icon-btn" onClick={() => { s.loadSelections(b.selections, b.name); toast(`Loaded “${b.name}”`, "ok"); }} aria-label={`Load ${b.name}`}><FolderOpen size={14} /></button>
              <button type="button" className="th-icon-btn" onClick={() => s.deleteSavedBuild(b.id)} aria-label={`Delete ${b.name}`}><Trash2 size={14} /></button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="th-muted">No saved builds yet.</p>
      )}
    </Drawer>
  );
}

/* ---------------- Share ---------------- */
export function ShareDrawer({ model }) {
  const selections = useConfigurator((s) => s.selections);
  const buildName = useConfigurator((s) => s.buildName);
  const captureFn = useConfigurator((s) => s.captureFn);
  const toast = useToast((t) => t.show);
  const url = shareUrl(model.slug, selections, buildName);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Share link copied", "ok");
    } catch {
      toast("Copy failed — select the link and copy it manually");
    }
  };

  return (
    <Drawer title="SHARE CONFIGURATION">
      <p className="th-muted">Anyone with this link opens this exact build in the Technical Hub.</p>
      <textarea className="th-share-url" readOnly value={url} onFocus={(e) => e.target.select()} rows={4} />
      <div className="th-drawer-actions">
        <button type="button" className="th-btn th-btn--accent" onClick={copy}><Copy size={14} /> COPY LINK</button>
        <button type="button" className="th-btn" onClick={() => { const img = captureFn?.(); if (img) downloadFile(`${slug(buildName)}.png`, img); }}>
          <Camera size={14} /> SCREENSHOT
        </button>
      </div>
    </Drawer>
  );
}

/* ---------------- Quotation request ---------------- */
export function QuoteDrawer({ model }) {
  const selections = useConfigurator((s) => s.selections);
  const buildName = useConfigurator((s) => s.buildName);
  const compat = useMemo(() => evaluateCompatibility(selections), [selections]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", notes: "" });
  const [state, setState] = useState({ status: "idle" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const build = { modelSlug: model.slug, buildName, selections };

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: "sending" });
    const res = await submitQuotation({ contact: form, build });
    setState(res.sent ? { status: "sent" } : { status: res.reason, error: res.error });
  };

  if (state.status === "sent") {
    return (
      <Drawer title="REQUEST A QUOTATION">
        <div className="th-done"><Check size={22} /><strong>Request sent to Freewheel Factory</strong><p>The FWF engineering team will review your build and contact you at {form.email}.</p></div>
      </Drawer>
    );
  }

  return (
    <Drawer title="REQUEST A QUOTATION">
      <p className="th-muted">Send this configuration — every component, colour and finish — to the FWF team for pricing and build planning.</p>
      {compat.incompatible.length > 0 && (
        <p className="th-warning"><TriangleAlert size={13} /> {compat.incompatible.length} incompatible combination{compat.incompatible.length > 1 ? "s" : ""}. FWF will advise on alternatives; this build is not a verified configuration.</p>
      )}
      <form className="th-form" onSubmit={submit}>
        <label className="th-field"><span>Name *</span><input required value={form.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="th-field"><span>Email *</span><input required type="email" value={form.email} onChange={set("email")} autoComplete="email" /></label>
        <label className="th-field"><span>Phone</span><input value={form.phone} onChange={set("phone")} autoComplete="tel" /></label>
        <label className="th-field"><span>City</span><input value={form.city} onChange={set("city")} autoComplete="address-level2" /></label>
        <label className="th-field"><span>Notes for the workshop</span><textarea rows={3} value={form.notes} onChange={set("notes")} /></label>
        <button type="submit" className="th-btn th-btn--accent th-btn--block" disabled={state.status === "sending"}>
          {state.status === "sending" ? "SENDING…" : "SUBMIT BUILD TO FWF"}
        </button>
      </form>
      {state.status === "not-configured" && (
        <div className="th-warning">
          <p><TriangleAlert size={13} /> The FWF database is not connected yet, so this request was <strong>not sent</strong>. Download the build summary and send it to FWF directly.</p>
          <button type="button" className="th-btn" onClick={() => downloadFile(`${slug(buildName)}-quotation.json`, JSON.stringify({ contact: form, ...buildSummary(build) }, null, 2))}>
            <Download size={14} /> DOWNLOAD BUILD SUMMARY
          </button>
        </div>
      )}
      {state.status === "error" && <p className="th-warning"><TriangleAlert size={13} /> Could not send: {state.error}</p>}
    </Drawer>
  );
}
