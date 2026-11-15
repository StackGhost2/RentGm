import {
  Search,
  MapPin,
  Home as HomeIcon,
  DollarSign,
  ShieldCheck,
  MessageCircle,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";

import "./Home.css";

// This array stores the sample property cards shown on the home page.
// Each item contains the listing title, location, price, image, and room counts.
const featuredProperties = [
  {
    id: 1,
    title: "Modern 2 Bedroom Apartment",
    location: "Kololi, Kanifing",
    price: "D12,000",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
    beds: 2,
    baths: 2,
  },
  {
    id: 2,
    title: "Spacious Family House",
    location: "Serrekunda, Kanifing",
    price: "D18,000",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    beds: 4,
    baths: 3,
  },
  {
    id: 3,
    title: "1 Bedroom Studio",
    location: "Bertil Harding Highway",
    price: "D7,000",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    beds: 1,
    baths: 1,
  },
  {
    id: 4,
    title: "Modern Office Space",
    location: "Banjul",
    price: "D25,000",
    image:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80",
    beds: 0,
    baths: 1,
  },
];

// Main landing page component for the RentGM homepage.
const Home = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash !== "#about" && hash !== "#contact") return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [hash]);

  return (
    <main>
      {/* Hero section with big headline and search form */}
      <section className="hero">
        <div className="hero-overlay" />

        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-eyebrow">Rent smarter. Live better.</span>

            <h1>
              Find Your Next Home
              <br />
              <span>in The Gambia</span>
            </h1>

            <p>
              Discover, compare and find the perfect property. Homes,
              apartments, rooms and more — all in one place.
            </p>
          </div>

          {/* Search panel for filtering properties by location, type, and price */}
          <div className="hero-search">
            <div className="search-field">
              <MapPin size={19} />

              <div>
                <label>Location</label>
                <input placeholder="e.g. Serrekunda" />
              </div>
            </div>

            <div className="search-field">
              <HomeIcon size={19} />

              <div>
                <label>Property Type</label>

                <select defaultValue="">
                  <option value="" disabled>
                    Any Type
                  </option>

                  <option>House</option>
                  <option>Apartment</option>
                  <option>Room</option>
                  <option>Office</option>
                </select>
              </div>
            </div>

            <div className="search-field">
              <DollarSign size={19} />

              <div>
                <label>Price Range</label>
                <input placeholder="Any Price" />
              </div>
            </div>

            <button className="search-button">
              <Search size={18} />
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Benefits section explaining why people should use the platform */}
      <section className="benefits-section">
        <div className="container benefits-grid">
          <div className="benefit">
            <div className="benefit-icon">
              <HomeIcon size={20} />
            </div>

            <div>
              <h3>Wide Selection</h3>
              <p>Thousands of listings across The Gambia</p>
            </div>
          </div>

          <div className="benefit">
            <div className="benefit-icon">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h3>Verified Listings</h3>
              <p>Trusted and reviewed properties</p>
            </div>
          </div>

          <div className="benefit">
            <div className="benefit-icon">
              <MessageCircle size={20} />
            </div>

            <div>
              <h3>Easy Communication</h3>
              <p>Connect with owners and agents</p>
            </div>
          </div>

          <div className="benefit">
            <div className="benefit-icon">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <h3>Secure & Reliable</h3>
              <p>Your safety is our priority</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured listings section */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-label">Explore</span>

              <h2>Featured Properties</h2>

              <p>Discover some of the latest properties available on RentGM.</p>
            </div>

            <button className="view-all-button">
              View All
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="property-grid">
            {featuredProperties.map((property) => (
              <article className="property-card" key={property.id}>
                <div className="property-image-wrapper">
                  <img
                    src={property.image}
                    alt={property.title}
                    className="property-image"
                  />

                  <span className="property-status">For Rent</span>

                  <button
                    className="property-favorite"
                    aria-label="Save property"
                  >
                    ♡
                  </button>
                </div>

                <div className="property-content">
                  <h3>{property.title}</h3>

                  <p className="property-location">
                    <MapPin size={14} />
                    {property.location}
                  </p>

                  <div className="property-price">
                    {property.price}
                    <span> / month</span>
                  </div>

                  <div className="property-meta">
                    {property.beds > 0 && (
                      <span>
                        <HomeIcon size={14} />
                        {property.beds} Beds
                      </span>
                    )}

                    <span>
                      <HomeIcon size={14} />
                      {property.baths} Baths
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-about-section" id="about">
        <div className="container home-about-grid">
          <div className="home-about-intro">
            <span className="section-label">Our story</span>
            <h2>Renting should feel less like a search and more like a fresh start.</h2>
            <p>
              RentGM is being built to make finding and offering a home in The
              Gambia simpler. We bring property discovery, provider listings,
              and renter conversations into one place—so the next step toward
              home feels clearer for everyone.
            </p>
            <p>
              Our aim is a more connected rental experience, grounded in local
              needs and shaped by the people who use it.
            </p>
            <a
              className="home-about-contact"
              href={WHATSAPP_CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Contact us on WhatsApp
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>

          <article className="home-founder-card">
            <div className="home-founder-mark" aria-hidden="true">SN</div>
            <div>
              <span className="home-founder-label">Founder &amp; developer</span>
              <h3>Sankung NS Jaiteh</h3>
              <p>
                RentGM began with a simple belief: finding a place to live
                deserves better tools. Sankung is building that idea into a
                practical home-finding experience—one thoughtful feature and
                one meaningful connection at a time.
              </p>
              <p className="home-founder-signoff">
                Local roots. Big vision. A better way forward.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Home;
