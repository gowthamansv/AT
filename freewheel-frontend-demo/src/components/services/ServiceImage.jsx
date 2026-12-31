import fallbackWorkshop from "../../assets/images/divisions-workshop.webp";

/* Real photo when provided, otherwise the optimized dark workshop fallback. */
function ServiceImage({ src, alt, label }) {
  if (src) {
    return (
      <div className="svc-image">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.src !== fallbackWorkshop) {
              e.currentTarget.src = fallbackWorkshop;
            }
          }}
        />
      </div>
    );
  }
  return (
    <div className="svc-image is-placeholder" role="img" aria-label={alt}>
      <img src={fallbackWorkshop} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      {label && <span className="svc-image-label">{label}</span>}
    </div>
  );
}

export default ServiceImage;
