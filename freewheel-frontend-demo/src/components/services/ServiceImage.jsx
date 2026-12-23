import blueprint from "../../assets/bike-blueprint.png";

/* Real photo when provided, otherwise a branded blueprint placeholder. */
function ServiceImage({ src, alt, label }) {
  if (src) {
    return (
      <div className="svc-image">
        <img src={src} alt={alt} loading="lazy" />
      </div>
    );
  }
  return (
    <div className="svc-image is-placeholder" role="img" aria-label={alt}>
      <img src={blueprint} alt="" aria-hidden="true" />
      {label && <span className="svc-image-label">{label}</span>}
    </div>
  );
}

export default ServiceImage;
