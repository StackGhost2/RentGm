import { ArrowRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import RentGMLogo from "../common/RentGMLogo";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";
import "./SiteFooter.css";

const SiteFooter = () => {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (hash !== "#contact") return;
    document.getElementById("contact")?.scrollIntoView({ behavior: "instant" });
  }, [hash, pathname]);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer-main">
          <div className="site-footer-brand">
            <Link to="/" aria-label="RentGM home">
              <RentGMLogo tone="dark" />
            </Link>
            <p>
              Bringing renters and property providers together for a clearer,
              more connected rental experience in The Gambia.
            </p>
            <a className="site-footer-whatsapp" href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden="true" />
              Chat with us on WhatsApp
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          <nav className="site-footer-col" aria-label="Browse rentals">
            <h2>Rentals</h2>
            <Link to="/properties">All properties</Link>
            <Link to="/properties?type=Apartment">Apartments</Link>
            <Link to="/properties?type=House">Houses</Link>
            <Link to="/properties?type=Room">Rooms & studios</Link>
            <Link to="/properties?type=Office">Offices & shops</Link>
          </nav>

          <nav className="site-footer-col" aria-label="Company">
            <h2>RentGM</h2>
            <Link to="/#about">About us</Link>
            <Link to="/#how-it-works">How it works</Link>
            <Link to="/register">List your property</Link>
            <Link to="/login">Log in</Link>
          </nav>

          <section className="site-footer-col site-footer-contact" id="contact" tabIndex={-1}>
            <h2>Get in touch</h2>
            <a href="mailto:sankungnsj@gmail.com">
              <Mail size={17} aria-hidden="true" />
              <span>sankungnsj@gmail.com</span>
            </a>
            <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={17} aria-hidden="true" />
              <span>+220 709 1660</span>
            </a>
            <p>
              <MapPin size={17} aria-hidden="true" />
              <span>Serving renters across The Gambia</span>
            </p>
          </section>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} RentGM. All rights reserved.</span>
          <span>Made with purpose for The Gambia 🇬🇲</span>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
