import { useEffect, useState } from "react";
import { Check, Info, TriangleAlert, Package } from "lucide-react";
import { getThumbnail } from "../three/thumbnails";
import { priceLabel } from "../utils/pricing";

/* Real 3D render of the component's asset */
export function useThumbnail(base, assetId) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let alive = true;
    setSrc(null);
    if (assetId) getThumbnail(base, assetId).then((url) => alive && setSrc(url));
    return () => {
      alive = false;
    };
  }, [base, assetId]);
  return src;
}

function ProductCard({ base, option, selected, compat, onSelect, onInfo }) {
  const thumb = useThumbnail(base, option.asset || option.assets?.front);
  const bad = compat?.status === "incompatible";
  return (
    <div className={`th-card ${selected ? "is-selected" : ""} ${bad ? "is-incompatible" : ""}`}>
      <button type="button" className="th-card-main" onClick={onSelect} aria-pressed={selected} title={bad ? compat.issues.join("\n") : undefined}>
        <span className="th-card-thumb">
          {option.asset || option.assets ? (
            thumb ? <img src={thumb} alt="" draggable={false} /> : <span className="th-card-shimmer" />
          ) : (
            <Package size={26} strokeWidth={1.2} />
          )}
        </span>
        <span className="th-card-brand">{option.brand}</span>
        <span className="th-card-model">{option.model}</span>
        <span className="th-card-foot">
          <span>{priceLabel(option.price)}</span>
          {bad && (
            <span className="th-badge th-badge--bad">
              <TriangleAlert size={11} /> INCOMPATIBLE
            </span>
          )}
        </span>
        {selected && (
          <span className="th-card-check" aria-hidden="true">
            <Check size={12} />
          </span>
        )}
      </button>
      <button type="button" className="th-card-info" onClick={onInfo} aria-label={`Details: ${option.brand} ${option.model}`}>
        <Info size={14} />
      </button>
    </div>
  );
}

export default ProductCard;
