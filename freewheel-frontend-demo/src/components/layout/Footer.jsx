import { Link } from "react-router-dom";
import "./footer.css";

function Footer() {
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

        <div className="footer-column">
          <h3>OUR DIVISIONS</h3>
          <Link to="/services">Bicycle Service</Link>
          <span>Shop (Coming Soon)</span>
          <span>Customization (Coming Soon)</span>
          <span>Manufacturing (Coming Soon)</span>
        </div>

        <div className="footer-column">
          <h3>CONNECT</h3>
          <span>Instagram</span>
          <span>WhatsApp</span>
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
