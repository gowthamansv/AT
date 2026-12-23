import { MFG_ICONS } from "./icons";

/*
  Image slot: shows the real photo when `image` is set, otherwise an
  engineering-grid panel with the item's line icon and reference label.
*/
function TechVisual({ image, alt = "", icon, label, className = "" }) {
  if (image) {
    return (
      <div className={`mfg-tv has-image ${className}`}>
        <img src={image} alt={alt} loading="lazy" />
      </div>
    );
  }
  const Icon = MFG_ICONS[icon] || MFG_ICONS.Cog;
  return (
    <div className={`mfg-tv ${className}`} role="img" aria-label={alt}>
      <span className="mfg-tv-corner mfg-tv-corner--tl" />
      <span className="mfg-tv-corner mfg-tv-corner--br" />
      <Icon className="mfg-tv-icon" strokeWidth={0.75} aria-hidden="true" />
      {label && <span className="mfg-tv-label">{label}</span>}
    </div>
  );
}

export default TechVisual;
