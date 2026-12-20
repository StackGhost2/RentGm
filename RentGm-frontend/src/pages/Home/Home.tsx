import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarCheck,
  DoorOpen,
  Home as HomeIcon,
  MapPin,
  MessageCircle,
  Search,
  SearchCheck,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import PropertyCard, { PropertyCardSkeleton } from "../../components/property/PropertyCard";
import { WHATSAPP_CONTACT_URL } from "../../config/contact";
import { useDemoSession } from "../../data/demoSession";
import type { ProviderProperty } from "../../data/providerDatabase";
import { toggleSavedProperty, useSavedProperties } from "../../data/savedProperties";
import { fetchActiveProperties } from "../../services/propertiesApi";

import "./Home.css";

const unsplash = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

const propertyTypes = [
  { type: "Apartment", icon: Building2, blurb: "Flats & condos" },
  { type: "House", icon: HomeIcon, blurb: "Family homes & villas" },
  { type: "Room", icon: DoorOpen, blurb: "Rooms & studios" },
  { type: "Office", icon: Briefcase, blurb: "Workspaces" },
  { type: "Shop", icon: Store, blurb: "Retail & commercial" },
];

const areas = [
  { name: "Kololi", region: "Senegambia strip", image: unsplash("photo-1507525428034-b723cf961d3e") },
  { name: "Bakau", region: "Kanifing", image: unsplash("photo-1613977257363-707ba9348227") },
  { name: "Brufut", region: "West Coast", image: unsplash("photo-1564013799919-ab600027ffc6") },
  { name: "Serrekunda", region: "Kanifing", image: unsplash("photo-1560448204-e02f11c3d0e2") },
  { name: "Banjul", region: "Capital city", image: unsplash("photo-1497366216548-37526070297c") },
];

const budgets = [
  { label: "Any budget", value: "" },
  { label: "Up to D5,000", value: "5000" },
  { label: "Up to D10,000", value: "10000" },
  { label: "Up to D20,000", value: "20000" },
  { label: "Up to D40,000", value: "40000" },
];

const steps = [
  {
    icon: SearchCheck,
    title: "Search & compare",
    text: "Filter homes by area, budget and size. Every listing shows real photos, rent and amenities up front.",
  },
  {
    icon: CalendarCheck,
    title: "Book a viewing",
    text: "Pick a time that suits you and message the owner directly. No middleman runaround.",
  },
  {
    icon: Wallet,
    title: "Pay securely & move in",
    text: "Settle rent requests online with mobile money or card, and keep every receipt in your account.",
  },
];

const Home = () => {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const session = useDemoSession();
  const savedIds = useSavedProperties();
  const [properties, setProperties] = useState<ProviderProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const [location, setLocation] = useState("");
  const [type, setType] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, [hash]);

  useEffect(() => {
    let active = true;
    fetchActiveProperties()
      .then((data) => {
        if (active) setProperties(data.filter((property) => property.status === "Active"));
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    properties.forEach((property) => counts.set(property.type, (counts.get(property.type) ?? 0) + 1));
    return counts;
  }, [properties]);

  const featured = properties.slice(0, 8);

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("search", location.trim());
    if (type) params.set("type", type);
    if (maxPrice) params.set("maxPrice", maxPrice);
    const query = params.toString();
    navigate(`/properties${query ? `?${query}` : ""}`);
  };

  const handleToggleSave = async (id: number) => {
    if (session?.role !== "customer") {
      navigate("/login", { state: { from: "/" } });
      return;
    }
    try {
      await toggleSavedProperty(id);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not update saved properties.";
      window.dispatchEvent(new CustomEvent("rentgm-api-error", { detail: message }));
    }
  };

  return (
    <main className="home">
      {/* ---------- Hero ---------- */}
      <section className="home-hero">
        <img
          className="home-hero-image"
          src={unsplash("photo-1512917774080-9991f1c4c750", 2200)}
          alt=""
          fetchPriority="high"
        />
        <div className="home-hero-shade" aria-hidden="true" />

        <div className="container home-hero-inner">
          <span className="home-hero-badge">
            <BadgeCheck size={16} aria-hidden="true" />
            Every listing reviewed before it goes live
          </span>

          <h1>
            Find a home you'll love in <span>The&nbsp;Gambia</span>
          </h1>

          <p className="home-hero-lede">
            Apartments in Kololi, family houses in Brufut, rooms in Serrekunda.
            Browse real listings, book viewings and pay rent, all in one place.
          </p>

          <form className="home-search" onSubmit={handleSearch} role="search">
            <label className="home-search-field">
              <span className="home-search-label">Location</span>
              <span className="home-search-control">
                <MapPin size={18} aria-hidden="true" />
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Area, town or street"
                />
              </span>
            </label>

            <label className="home-search-field">
              <span className="home-search-label">Property type</span>
              <span className="home-search-control">
                <HomeIcon size={18} aria-hidden="true" />
                <select value={type} onChange={(event) => setType(event.target.value)}>
                  <option value="">Any type</option>
                  {propertyTypes.map((item) => (
                    <option key={item.type} value={item.type}>{item.type}</option>
                  ))}
                </select>
              </span>
            </label>

            <label className="home-search-field">
              <span className="home-search-label">Monthly budget</span>
              <span className="home-search-control">
                <Wallet size={18} aria-hidden="true" />
                <select value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)}>
                  {budgets.map((budget) => (
                    <option key={budget.value} value={budget.value}>{budget.label}</option>
                  ))}
                </select>
              </span>
            </label>

            <button type="submit" className="ui-btn ui-btn--primary ui-btn--lg home-search-submit">
              <Search size={19} aria-hidden="true" />
              Search
            </button>
          </form>

          <div className="home-hero-popular">
            <span>Popular:</span>
            {areas.slice(0, 4).map((area) => (
              <Link key={area.name} to={`/properties?search=${encodeURIComponent(area.name)}`}>
                {area.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Trust strip ---------- */}
      <section className="home-trust" aria-label="Why RentGM">
        <div className="container home-trust-grid">
          <div className="home-trust-item">
            <ShieldCheck size={22} aria-hidden="true" />
            <div>
              <strong>Reviewed listings</strong>
              <span>Every property is checked by our team before it goes live</span>
            </div>
          </div>
          <div className="home-trust-item">
            <MessageCircle size={22} aria-hidden="true" />
            <div>
              <strong>Talk to owners directly</strong>
              <span>Built-in messaging with property owners and agents</span>
            </div>
          </div>
          <div className="home-trust-item">
            <Wallet size={22} aria-hidden="true" />
            <div>
              <strong>Secure rent payments</strong>
              <span>Pay with mobile money or card and get a receipt instantly</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Browse by type ---------- */}
      <section className="home-section">
        <div className="container">
          <header className="home-section-head">
            <div>
              <span className="ui-eyebrow">Browse by type</span>
              <h2>What are you looking for?</h2>
            </div>
          </header>

          <div className="home-types">
            {propertyTypes.map(({ type: itemType, icon: Icon, blurb }) => {
              const count = typeCounts.get(itemType) ?? 0;
              return (
                <Link key={itemType} to={`/properties?type=${itemType}`} className="home-type-card">
                  <span className="home-type-icon"><Icon size={24} aria-hidden="true" /></span>
                  <strong>{itemType === "Shop" ? "Shops" : `${itemType}s`}</strong>
                  <span>{loading ? blurb : `${count} ${count === 1 ? "listing" : "listings"}`}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- Featured listings ---------- */}
      <section className="home-section home-section--tinted">
        <div className="container">
          <header className="home-section-head">
            <div>
              <span className="ui-eyebrow">Fresh on RentGM</span>
              <h2>Latest homes for rent</h2>
              <p>Newly listed properties from owners and agents across the country.</p>
            </div>
            <Link to="/properties" className="home-link-arrow">
              View all rentals <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </header>

          <div className="home-listings">
            {loading && Array.from({ length: 4 }, (_, index) => <PropertyCardSkeleton key={index} />)}
            {!loading && featured.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                to={`/properties/${property.id}`}
                saved={savedIds.includes(property.id)}
                onToggleSave={(id) => void handleToggleSave(id)}
              />
            ))}
          </div>

          {!loading && featured.length === 0 && (
            <div className="home-empty">
              <HomeIcon size={28} aria-hidden="true" />
              <p>
                {loadFailed
                  ? "We couldn't load listings right now. Please try again in a moment."
                  : "New listings are on their way. Check back soon."}
              </p>
              <Link to="/properties" className="ui-btn ui-btn--ghost">Browse all rentals</Link>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Areas ---------- */}
      <section className="home-section">
        <div className="container">
          <header className="home-section-head">
            <div>
              <span className="ui-eyebrow">Explore neighbourhoods</span>
              <h2>Popular places to live</h2>
              <p>From the beaches of Kololi to the heart of Banjul.</p>
            </div>
          </header>

          <div className="home-areas">
            {areas.map((area, index) => (
              <Link
                key={area.name}
                to={`/properties?search=${encodeURIComponent(area.name)}`}
                className={`home-area${index === 0 ? " home-area--large" : ""}`}
              >
                <img src={area.image} alt="" loading="lazy" />
                <span className="home-area-text">
                  <strong>{area.name}</strong>
                  <span>{area.region}</span>
                </span>
                <span className="home-area-go" aria-hidden="true"><ArrowRight size={18} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="home-section home-section--tinted" id="how-it-works">
        <div className="container">
          <header className="home-section-head home-section-head--center">
            <div>
              <span className="ui-eyebrow">How it works</span>
              <h2>Renting made simple, from search to keys</h2>
            </div>
          </header>

          <ol className="home-steps">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="home-step">
                <span className="home-step-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="home-step-icon"><Icon size={24} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Landlord CTA ---------- */}
      <section className="home-section">
        <div className="container">
          <div className="home-cta">
            <div className="home-cta-copy">
              <span className="ui-eyebrow">For landlords & agents</span>
              <h2>Have a property to rent out?</h2>
              <p>
                List it on RentGM in minutes. Reach serious tenants, manage viewing
                requests and collect rent payments from one simple dashboard.
              </p>
              <ul>
                <li><BadgeCheck size={18} aria-hidden="true" /> Create a listing with photos in minutes</li>
                <li><BadgeCheck size={18} aria-hidden="true" /> Schedule viewings and chat with tenants</li>
                <li><BadgeCheck size={18} aria-hidden="true" /> Request and track rent payments online</li>
              </ul>
              <div className="home-cta-actions">
                <Link
                  to={session?.role === "provider" ? "/provider/properties/add" : "/register"}
                  className="ui-btn ui-btn--light ui-btn--lg"
                >
                  List your property <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer" className="home-cta-secondary">
                  <MessageCircle size={18} aria-hidden="true" /> Talk to us on WhatsApp
                </a>
              </div>
            </div>
            <div className="home-cta-visual" aria-hidden="true">
              <img src={unsplash("photo-1600596542815-ffad4c1539a9", 1000)} alt="" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="home-section home-about" id="about">
        <div className="container home-about-grid">
          <div className="home-about-intro">
            <span className="ui-eyebrow">Our story</span>
            <h2>Renting should feel less like a search and more like a fresh start.</h2>
            <p>
              RentGM is being built to make finding and offering a home in The
              Gambia simpler. We bring property discovery, provider listings,
              and renter conversations into one place, so the next step toward
              home feels clearer for everyone.
            </p>
            <p>
              Our aim is a more connected rental experience, grounded in local
              needs and shaped by the people who use it.
            </p>
          </div>

          <article className="home-founder-card">
            <div className="home-founder-head">
              <div className="home-founder-mark" aria-hidden="true">SN</div>
              <div>
                <h3>Sankung NS Jaiteh</h3>
                <span className="home-founder-label">Founder &amp; developer</span>
              </div>
            </div>
            <p>
              RentGM began with a simple belief: finding a place to live
              deserves better tools. Sankung is building that idea into a
              practical home-finding experience, one thoughtful feature and
              one meaningful connection at a time.
            </p>
            <p className="home-founder-signoff">Local roots. Big vision. A better way forward.</p>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Home;
