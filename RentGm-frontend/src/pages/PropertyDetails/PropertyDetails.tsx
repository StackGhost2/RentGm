import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  Share2,
  ShieldCheck,
  Wifi,
  Wind,
  Car,
  Lock,
  Zap,
  Building2,
} from "lucide-react";

import "./PropertyDetails.css";

// This static object represents one selected listing and is used as a placeholder
// until the real property data is fetched from the backend or a CMS.
const property = {
  title: "Modern 2 Bedroom Apartment",
  location: "Kotu, Kombo North, The Gambia",
  price: "D12,000",
  type: "Apartment",
  bedrooms: 2,
  bathrooms: 2,
  area: "120 m²",

  description:
    "This modern and spacious 2-bedroom apartment is located in the heart of Kotu. It features a large living area, modern kitchen, spacious bedrooms and a balcony with a nice view. The property is located in a secure compound with 24-hour security and parking.",

  images: [
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85",
    "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=900&q=85",
  ],
};

// Amenities are mapped to icons so the detail page stays readable and easy to expand.
const amenities = [
  {
    name: "WiFi",
    icon: Wifi,
  },
  {
    name: "Air Conditioning",
    icon: Wind,
  },
  {
    name: "Parking",
    icon: Car,
  },
  {
    name: "Security",
    icon: Lock,
  },
  {
    name: "Generator",
    icon: Zap,
  },
  {
    name: "Balcony",
    icon: Building2,
  },
];

const PropertyDetails = () => {
  return (
    <main className="property-details-page">
      <div className="container">
        {/* The detail page is split into a gallery, main information, and a sidebar CTA. */}

        {/* Top actions */}

        <div className="details-topbar">
          <button className="back-button">
            <ArrowLeft size={16} />
            Back to listings
          </button>

          <div className="details-actions">
            <button>
              <Share2 size={16} />
              Share
            </button>

            <button>
              <Heart size={16} />
              Save
            </button>
          </div>
        </div>

        {/* Gallery */}

        <section className="property-gallery">
          <div className="gallery-main">
            <img src={property.images[0]} alt={property.title} />

            <span className="gallery-favorite">
              <Heart size={17} />
            </span>
          </div>

          <div className="gallery-side">
            {property.images.slice(1).map((image, index) => (
              <div className="gallery-small" key={image}>
                <img src={image} alt={`${property.title} ${index + 2}`} />

                {index === 2 && <span className="more-images">+5 more</span>}
              </div>
            ))}
          </div>
        </section>

        {/* Main information */}

        <section className="details-layout">
          {/* Left */}

          <div className="details-main">
            <div className="details-title-row">
              <div>
                <div className="verified-property">
                  <CheckCircle2 size={14} />
                  Verified
                </div>

                <h1>{property.title}</h1>

                <p className="details-location">
                  <MapPin size={16} />
                  {property.location}
                </p>
              </div>
            </div>

            {/* Price */}

            <div className="property-price-large">
              {property.price}
              <span>/ month</span>
            </div>

            {/* Property facts */}

            <div className="property-facts">
              <div>
                <BedDouble size={19} />
                <span>
                  <strong>{property.bedrooms}</strong>
                  Bedrooms
                </span>
              </div>

              <div>
                <Bath size={19} />
                <span>
                  <strong>{property.bathrooms}</strong>
                  Bathrooms
                </span>
              </div>

              <div>
                <Ruler size={19} />
                <span>
                  <strong>{property.area}</strong>
                  Area
                </span>
              </div>

              <div>
                <Home size={19} />
                <span>
                  <strong>{property.type}</strong>
                  Property
                </span>
              </div>
            </div>

            {/* Description */}

            <div className="details-section">
              <h2>Description</h2>

              <p>{property.description}</p>
            </div>

            {/* Amenities */}

            <div className="details-section">
              <h2>Amenities</h2>

              <div className="amenities-grid">
                {amenities.map((amenity) => {
                  const Icon = amenity.icon;

                  return (
                    <div className="amenity" key={amenity.name}>
                      <Icon size={17} />
                      <span>{amenity.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right sidebar */}

          <aside className="property-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-price">
                {property.price}
                <span>/ month</span>
              </div>

              <button className="request-viewing-button">
                <CalendarDays size={17} />
                Request Viewing
              </button>

              <button className="contact-button">
                <MessageCircle size={17} />
                Contact Owner/Agent
              </button>

              <div className="provider">
                <div className="provider-avatar">SJ</div>

                <div className="provider-info">
                  <h3>Sarah Jallow</h3>

                  <p>Property Agent</p>

                  <span>
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                </div>
              </div>

              <div className="provider-actions">
                <button>
                  <Phone size={15} />
                  Call
                </button>

                <button>
                  <MessageCircle size={15} />
                  Message
                </button>
              </div>

              <div className="property-meta-info">
                <div>
                  <CalendarDays size={14} />
                  Posted 2 days ago
                </div>

                <div>
                  <ShieldCheck size={14} />
                  Property ID: RGM-00123
                </div>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
};

export default PropertyDetails;
