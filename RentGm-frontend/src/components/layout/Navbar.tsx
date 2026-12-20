import { Link, NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, Menu, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import RentGMLogo from "../common/RentGMLogo";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";
import { useDemoSession } from "../../data/demoSession";
import "./Navbar.css";

const portalPath = { customer: "/customer/dashboard", provider: "/provider/dashboard", admin: "/admin/dashboard" } as const;

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

// Top navigation for the public site. On the home page it starts transparent
// over the hero photo and turns solid once the visitor scrolls.
const Navbar = () => {
  const { pathname, hash } = useLocation();
  const session = useDemoSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/";

  useEffect(() => {
    if (!overHero) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overHero]);

  // Close the mobile menu whenever the route changes.
  const routeKey = `${pathname}${hash}`;
  const [menuRouteKey, setMenuRouteKey] = useState(routeKey);
  if (menuRouteKey !== routeKey) {
    setMenuRouteKey(routeKey);
    setMobileOpen(false);
  }

  const transparent = overHero && !scrolled && !mobileOpen;
  const listPropertyPath = session?.role === "provider" ? "/provider/properties/add" : "/register";

  return (
    <header className={`navbar${overHero ? " navbar--overlay" : ""}${transparent ? " navbar--transparent" : ""}`}>
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo" aria-label="RentGM home">
          <RentGMLogo tone={transparent ? "dark" : "default"} />
        </Link>

        <nav className={`navbar-links${mobileOpen ? " open" : ""}`} aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive && !hash ? "active" : "")}>
            Home
          </NavLink>
          <NavLink to="/properties">Browse rentals</NavLink>
          <Link to="/#how-it-works" className={hash === "#how-it-works" ? "active" : ""}>
            How it works
          </Link>
          <Link to="/#about" className={hash === "#about" ? "active" : ""}>
            About
          </Link>
          <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer">
            Contact
          </a>

          <div className="navbar-mobile-actions">
            {session ? (
              <Link to={portalPath[session.role]} className="ui-btn ui-btn--primary">
                <LayoutDashboard size={18} aria-hidden="true" />
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="ui-btn ui-btn--ghost">Log in</Link>
                <Link to="/register" className="ui-btn ui-btn--primary">Create account</Link>
              </>
            )}
          </div>
        </nav>

        <div className="navbar-actions">
          {session?.role !== "customer" && session?.role !== "admin" && (
            <Link to={listPropertyPath} className="navbar-list-link">
              <Plus size={16} aria-hidden="true" />
              List your property
            </Link>
          )}
          {session ? (
            <Link to={portalPath[session.role]} className="navbar-account" aria-label="Go to your dashboard">
              <span className="navbar-avatar" aria-hidden="true">{initialsOf(session.name)}</span>
              <span>Dashboard</span>
            </Link>
          ) : (
            <>
              <Link to="/login" className="navbar-login">Log in</Link>
              <Link to="/register" className="ui-btn ui-btn--primary navbar-register">Sign up</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar-menu-button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
