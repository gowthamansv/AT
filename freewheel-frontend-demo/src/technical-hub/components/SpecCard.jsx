import { X, TriangleAlert } from "lucide-react";
import { findOption, groupById } from "../data/componentCatalogue";
import { useConfigurator } from "../store/configuratorStore";
import { priceLabel } from "../utils/pricing";
import { previewCompatibility, STATUS_LABEL } from "../utils/compatibility";
import { useThumbnail } from "./ProductCard";

/* Floating component detail card */
function SpecCard({ base }) {
  const spec = useConfigurator((s) => s.spec);
  const selections = useConfigurator((s) => s.selections);
  const closeSpec = useConfigurator((s) => s.closeSpec);
  const select = useConfigurator((s) => s.select);
  const setVariant = useConfigurator((s) => s.setVariant);
  const option = spec && findOption(spec.groupId, spec.optionId);
  const thumb = useThumbnail(base, option?.asset || option?.assets?.front);
  if (!option) return null;

  const group = groupById[spec.groupId];
  const sel = selections[spec.groupId];
  const fitted = sel?.optionId === option.id;
  const compat = previewCompatibility(spec.groupId, option.id, selections);

  return (
    <aside className="th-spec" aria-label={`${option.brand} ${option.model}`}>
      <button type="button" className="th-icon-btn th-spec-close" onClick={closeSpec} aria-label="Close details"><X size={15} /></button>
      {thumb && <img className="th-spec-thumb" src={thumb} alt="" />}
      <span className="th-label">{group.label.toUpperCase()}</span>
      <h3>
        <small>{option.brand}</small>
        {option.model}
      </h3>

      {fitted &&
        (option.variants || []).map((v) => (
          <div key={v.key} className="th-variant">
            <span>{v.label}</span>
            <div className="th-chips">
              {v.values.map((val) => (
                <button key={val} type="button" className={sel.variants?.[v.key] === val ? "is-active" : ""} onClick={() => setVariant(spec.groupId, v.key, val)}>
                  {val}
                </button>
              ))}
            </div>
          </div>
        ))}

      <dl className="th-spec-table">
        {(option.specs || []).map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd className={s.value ? "" : "is-tbc"}>{s.value || "TBC"}</dd>
          </div>
        ))}
      </dl>

      <div className={`th-compat th-compat--${compat.status}`}>
        <strong>{STATUS_LABEL[compat.status]}</strong>
        {compat.issues.map((i) => (
          <p key={i}><TriangleAlert size={12} /> {i}</p>
        ))}
      </div>

      <div className="th-spec-foot">
        <strong>{priceLabel(option.price)}</strong>
        {fitted ? (
          <span className="th-fitted">FITTED</span>
        ) : (
          <button type="button" className="th-btn th-btn--accent" onClick={() => select(spec.groupId, option.id)}>FIT TO BIKE</button>
        )}
      </div>
      <p className="th-fineprint">Specifications pending FWF verification against current stock.</p>
    </aside>
  );
}

export default SpecCard;
