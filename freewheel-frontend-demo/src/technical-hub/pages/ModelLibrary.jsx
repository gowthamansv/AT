import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ArrowRight, FolderOpen, Trash2 } from "lucide-react";
import { bicycleCategories, bicycleModels, modelBySlug } from "../data/bicycleModels";
import { BASE_BUILD } from "../data/componentCatalogue";
import { useConfigurator } from "../store/configuratorStore";
import "../TechnicalHub.css";

/* Rendered from the real 3D assets (loaded lazily) */
function BikePreview({ model }) {
  const [src, setSrc] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    import("../three/thumbnails")
      .then(({ getBikePreview }) => getBikePreview(model.assetBase, BASE_BUILD))
      .then((url) => alive && (url ? setSrc(url) : setFailed(true)))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [model.assetBase]);
  if (src) return <img src={src} alt={`${model.manufacturer} ${model.name} 3D preview`} />;
  return <span className={failed ? "th-preview-fail" : "th-card-shimmer"}>{failed ? "Preview unavailable" : ""}</span>;
}

/* BUILD YOUR RIDE — bicycle model library */
function ModelLibrary() {
  const [category, setCategory] = useState("all");
  const savedBuilds = useConfigurator((s) => s.savedBuilds);
  const loadSelections = useConfigurator((s) => s.loadSelections);
  const initModel = useConfigurator((s) => s.initModel);
  const deleteSavedBuild = useConfigurator((s) => s.deleteSavedBuild);
  const navigate = useNavigate();
  const root = useRef(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-lib-anim]", { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, []);

  const models = bicycleModels.filter((m) => category === "all" || m.category === category);
  const countFor = (id) => bicycleModels.filter((m) => m.category === id).length;

  const openSaved = (b) => {
    initModel(b.modelSlug);
    loadSelections(b.selections, b.name);
    navigate(`/customization/${b.modelSlug}`);
  };

  return (
    <main className="th-library" ref={root}>
      <header className="th-lib-hero">
        <span className="th-label" data-lib-anim>FWF TECHNICAL HUB · ENGINEER YOUR RIDE. DEFINE YOUR PERFORMANCE.</span>
        <h1 data-lib-anim>BUILD YOUR RIDE.</h1>
        <p data-lib-anim>Choose your machine. Explore its engineering. Customize every detail.</p>
      </header>

      <nav className="th-lib-tabs" aria-label="Bicycle categories" data-lib-anim>
        <button type="button" className={category === "all" ? "is-active" : ""} onClick={() => setCategory("all")}>ALL <em>{bicycleModels.length}</em></button>
        {bicycleCategories.map((c) => (
          <button key={c.id} type="button" className={category === c.id ? "is-active" : ""} onClick={() => setCategory(c.id)}>
            {c.name.toUpperCase()} <em>{countFor(c.id)}</em>
          </button>
        ))}
      </nav>

      {models.length ? (
        <div className="th-lib-grid" data-lib-anim>
          {models.map((m) => (
            <article key={m.slug} className="th-model">
              <div className="th-model-preview">
                <BikePreview model={m} />
                <span className="th-model-tag">INTERACTIVE 3D</span>
              </div>
              <div className="th-model-body">
                <span className="th-label">{bicycleCategories.find((c) => c.id === m.category)?.name.toUpperCase()}</span>
                <h2>
                  <small>{m.manufacturer}</small>
                  {m.name}
                </h2>
                <dl>
                  <div><dt>Manufacturer</dt><dd>{m.manufacturer}</dd></div>
                  <div><dt>Model year</dt><dd className={m.modelYear ? "" : "is-tbc"}>{m.modelYear || "TBC"}</dd></div>
                  <div><dt>Category</dt><dd>{bicycleCategories.find((c) => c.id === m.category)?.name}</dd></div>
                </dl>
                <p>{m.summary}</p>
                <Link to={`/customization/${m.slug}`} className="th-btn th-btn--accent">CONFIGURE <ArrowRight size={14} /></Link>
                <p className="th-fineprint">{m.modelNote}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="th-lib-empty" data-lib-anim>
          <strong>NO MODELS PUBLISHED IN THIS CATEGORY YET</strong>
          <p>New bicycles are added to the Technical Hub as their 3D models are completed.</p>
        </div>
      )}

      {savedBuilds.length > 0 && (
        <section className="th-lib-saved">
          <span className="th-label">MY SAVED BUILDS</span>
          <ul className="th-builds">
            {savedBuilds.map((b) => (
              <li key={b.id}>
                <div>
                  <strong>{b.name}</strong>
                  <time>{modelBySlug(b.modelSlug)?.name} · {new Date(b.savedAt).toLocaleString()}</time>
                </div>
                <button type="button" className="th-icon-btn" onClick={() => openSaved(b)} aria-label={`Open ${b.name}`}><FolderOpen size={14} /></button>
                <button type="button" className="th-icon-btn" onClick={() => deleteSavedBuild(b.id)} aria-label={`Delete ${b.name}`}><Trash2 size={14} /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

export default ModelLibrary;
