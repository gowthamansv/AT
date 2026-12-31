import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import "./footer.css";

const GOOGLE_MAPS_LINK = "https://maps.app.goo.gl/PwSx1eHXRZ49JC8Q9?g_st=ac";
const GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=11.0228371,76.9938273&z=16&output=embed";
const INSTAGRAM_URL = "https://www.instagram.com/freewheelfactory/";

function getWorkshopWhatsAppUrl() {
  const digits = String(import.meta.env.VITE_WORKSHOP_WHATSAPP_NUMBER || "").replace(
    /\D/g,
    ""
  );
  return digits.length >= 10 && digits.length <= 15
    ? `https://wa.me/${digits}`
    : null;
}

function Footer() {
  const whatsappUrl = getWorkshopWhatsAppUrl();

  return (
    <footer className="footer-section">

      <div className="footer-main">

        <div className="footer-brand">
          <h2>FREEWHEEL<br />FACTORY.</h2>

          <p>
            INTERNATIONAL BICYCLE SERVICE
            & PERFORMANCE CENTER
          </p>

          <span>PRECISION — PERFORMANCE — PROGRESS</span>
        </div>

        <div className="footer-column">
          <h3>EXPLORE</h3>
          <Link to="/">Home</Link>
          <Link to="/services">Services</Link>
          <Link to="/appointment">Book a Service</Link>
        </div>

        <div className="footer-column footer-location">
          <h3>FIND US</h3>
          <div className="footer-map-wrapper">
            <iframe
              src={GOOGLE_MAPS_EMBED_URL}
              title="FreeWheel Factory location — 456, Krishnarayapuram, Coimbatore, Tamil Nadu 641004"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <a
            href={GOOGLE_MAPS_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-directions-link"
          >
            Get Directions
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>

        <div className="footer-column">
          <h3>CONNECT</h3>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
          ) : (
            <span>WhatsApp</span>
          )}
        </div>

      </div>

      <div className="footer-bottom">
        <span>© 2026 FREEWHEEL FACTORY</span>
        <span>ENGINEERED FOR EVERY RIDE.</span>
      </div>

    </footer>
  );
}

export default Footer;
