import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import RentGMLogo from "../common/RentGMLogo";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";
import "./Navbar.css";

// This component renders the top navigation bar for the app.
// It includes desktop links, mobile menu behavior, and login/register actions.
const Navbar = () => {
  // Tracks whether the mobile menu is currently open or closed.
  const [mobileOpen, setMobileOpen] = useState(false);

  // Closes the mobile menu after a user clicks a nav link.
  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-container">
        {/* Brand/logo section that links back to the home page */}
        <Link to="/" className="navbar-logo" onClick={closeMobileMenu}>
          <RentGMLogo />
        </Link>

        {/* Main navigation links. Mobile menu adds a class called "open" when visible */}
        <nav className={`navbar-links ${mobileOpen ? "open" : ""}`}>
          <Link to="/" onClick={closeMobileMenu}>
            Home
          </Link>
          <Link to="/properties" onClick={closeMobileMenu}>
            Properties
          </Link>
          <Link to="/#about" onClick={closeMobileMenu}>
            About
          </Link>
          <a
            href={WHATSAPP_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
          >
            Contact
          </a>

          <div className="navbar-mobile-actions">
            <Link
              to="/login"
              className="navbar-login"
              onClick={closeMobileMenu}
            >
              Login
            </Link>

            <Link
              to="/register"
              className="navbar-register"
              onClick={closeMobileMenu}
            >
              Register
            </Link>
          </div>
        </nav>

        {/* Desktop actions shown on larger screens */}
        <div className="navbar-actions">
          <Link to="/login" className="navbar-login">
            Login
          </Link>

          <Link to="/register" className="navbar-register">
            Register
          </Link>
        </div>

        {/* Hamburger icon for mobile screens; toggles the menu open/closed */}
        <button
          className="navbar-menu-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
