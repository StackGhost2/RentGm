import { Globe2, Mail, MapPin, MessageCircle } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import RentGMLogo from "../common/RentGMLogo";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";
import "./SiteFooter.css";

const socialPlatforms = [
  { name: "Facebook" },
  { name: "Instagram" },
  { name: "LinkedIn" },
];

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
              <RentGMLogo />
            </Link>
            <p>
              Bringing renters and property providers together for a clearer,
              more connected rental experience in The Gambia.
            </p>
          </div>

          <nav className="site-footer-nav" aria-label="Footer navigation">
            <h2>Explore</h2>
            <Link to="/properties">Find a property</Link>
            <Link to="/#about">About RentGM</Link>
            <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer">
              Contact
            </a>
          </nav>

          <section className="site-footer-contact" id="contact" tabIndex={-1}>
            <h2>Get in touch</h2>
            <a href="mailto:sankungnsj@gmail.com">
              <Mail size={18} aria-hidden="true" />
              <span>sankungnsj@gmail.com</span>
            </a>
            <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} aria-hidden="true" />
              <span>WhatsApp: +220 7091660</span>
            </a>
            <p>
              <MapPin size={18} aria-hidden="true" />
              <span>Building for The Gambia</span>
            </p>
          </section>

          <section className="site-footer-social">
            <h2>Follow RentGM</h2>
            <div className="site-footer-social-list">
              {socialPlatforms.map(({ name }) => (
                <span className="site-footer-social-item" key={name}>
                  <Globe2 size={17} aria-hidden="true" />
                  {name}
                  <span className="site-footer-social-status">Coming soon</span>
                </span>
              ))}
            </div>
          </section>
        </div>

        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} RentGM</span>
          <span>Made with purpose for The Gambia.</span>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
