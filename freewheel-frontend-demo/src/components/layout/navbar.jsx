import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useClientAuthStore } from "../../store/clientAuthStore";
import "./navbar.css";

/* Main navigation — one list drives the desktop bar and the mobile menu */
const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  // { to: "/shop", label: "Shop" },
  { to: "/services", label: "Services" },
  // { to: "/customization", label: "Customization" },
  // { to: "/manufacturing", label: "Manufacturing" },
];

function Navbar() {
  const { count, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = useClientAuthStore((s) => s.isAuthenticated);

  const handleAccountClick = () => {
    setMenuOpen(false);
    navigate(isAuthenticated() ? "/client/dashboard" : "/client/login");
  };

  // Close the mobile menu on navigation and on Escape
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.classList.add("nav-menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("nav-menu-open");
    };
  }, [menuOpen]);

  return (
    <nav className={`navbar${menuOpen ? " is-menu-open" : ""}`} aria-label="Main">
      <Link to="/" className="navbar-logo">
        FREEWHEEL FACTORY
      </Link>

      <div className="navbar-links">
        {NAV_LINKS.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>
        ))}
      </div>

      {/* <div className="navbar-actions">
        <button>Search</button>
        <button onClick={handleAccountClick}>Account</button>
        <button onClick={openCart}>Cart ({count})</button>
      </div>

     
      <div className="navbar-mobile-bar">
        <button className="navbar-mobile-cart" onClick={openCart}>Cart ({count})</button>
        <button
          className="navbar-toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-controls="navbar-mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div> */}

      {/*<div id="navbar-mobile-menu" className="navbar-mobile-menu" hidden={!menuOpen}>
        <div className="navbar-mobile-links">
          {NAV_LINKS.map((l, i) => (
            <NavLink key={l.to} to={l.to} end={l.end} style={{ "--i": i }}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {l.label}
            </NavLink>
          ))}
        </div>
         <div className="navbar-mobile-actions">
          <button>Search</button>
          <button onClick={handleAccountClick}>Account</button>
        </div> 
      </div> */}
    </nav>
  );
}

export default Navbar;
