import {
  Bath,
  BedDouble,
  ChevronDown,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { Link } from "react-router-dom";

import "./Properties.css";

// Temporary mock data for the listings page until the backend API is connected.
// Each record is used to render a property card and to build the dynamic detail URL.
const properties = [
  {
    id: 1,
    title: "Modern 2 Bedroom Apartment",
    location: "Kololi, Kanifing",
    type: "Apartment",
    price: "D12,000",
    bedrooms: 2,
    bathrooms: 2,
    area: "120 m²",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    title: "Spacious Family House",
    location: "Serrekunda, Kanifing",
    type: "House",
    price: "D18,000",
    bedrooms: 4,
    bathrooms: 3,
    area: "250 m²",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    title: "1 Bedroom Studio",
    location: "Bertil Harding Highway",
    type: "Apartment",
    price: "D7,000",
    bedrooms: 1,
    bathrooms: 1,
    area: "60 m²",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    title: "Modern Office Space",
    location: "Banjul",
    type: "Office",
    price: "D25,000",
    bedrooms: 0,
    bathrooms: 1,
    area: "100 m²",
    image:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    title: "Sea View Apartment",
    location: "Kotu, Kanifing",
    type: "Apartment",
    price: "D16,000",
    bedrooms: 2,
    bathrooms: 2,
    area: "135 m²",
    image:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    title: "3 Bedroom Family Home",
    location: "Brufut, West Coast",
    type: "House",
    price: "D15,000",
    bedrooms: 3,
    bathrooms: 2,
    area: "200 m²",
    image:
      "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80",
  },
];

const Properties = () => {
  return (
    <main className="properties-page">
      {/* Page Header */}

      <section className="properties-header">
        <div className="container">
          <div className="properties-heading">
            <div>
              <span className="properties-eyebrow">RentGM</span>

              <h1>Properties</h1>

              <p>Find the perfect property that matches your needs.</p>
            </div>

            <div className="properties-search">
              <Search size={18} />

              <input type="text" placeholder="Search properties..." />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}

      <section className="properties-content">
        <div className="container properties-layout">
          {/* Sidebar filters are kept static for the current UI prototype.
              These controls will later be wired to real filtering state and backend queries. */}
          <aside className="filters">
            <div className="filters-header">
              <div>
                <SlidersHorizontal size={17} />
                <h2>Filters</h2>
              </div>

              <button>Clear all</button>
            </div>

            {/* Location */}

            <div className="filter-group">
              <label>Location</label>

              <div className="select-wrapper">
                <MapPin size={15} />

                <select defaultValue="">
                  <option value="">All locations</option>

                  <option>Kanifing</option>
                  <option>Serrekunda</option>
                  <option>Kololi</option>
                  <option>Kotu</option>
                  <option>Brufut</option>
                  <option>Banjul</option>
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            {/* Property Type */}

            <div className="filter-group">
              <label>Property Type</label>

              <div className="checkbox-list">
                {["House", "Apartment", "Room", "Office", "Shop", "Land"].map(
                  (type) => (
                    <label className="checkbox-item" key={type}>
                      <input type="checkbox" />
                      <span>{type}</span>
                    </label>
                  ),
                )}
              </div>
            </div>

            {/* Price */}

            <div className="filter-group">
              <label>Price Range</label>

              <div className="price-inputs">
                <input type="number" placeholder="Min" />

                <span>—</span>

                <input type="number" placeholder="Max" />
              </div>
            </div>

            {/* Bedrooms */}

            <div className="filter-group">
              <label>Bedrooms</label>

              <div className="select-wrapper">
                <select defaultValue="">
                  <option value="">Any</option>
                  <option>1+</option>
                  <option>2+</option>
                  <option>3+</option>
                  <option>4+</option>
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            {/* Bathrooms */}

            <div className="filter-group">
              <label>Bathrooms</label>

              <div className="select-wrapper">
                <select defaultValue="">
                  <option value="">Any</option>
                  <option>1+</option>
                  <option>2+</option>
                  <option>3+</option>
                  <option>4+</option>
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            <button className="apply-filter-button">Apply Filters</button>
          </aside>

          {/* Listings */}

          <div className="property-results">
            <div className="results-toolbar">
              <p>
                Showing <strong>{properties.length}</strong> properties
              </p>

              <div className="sort-wrapper">
                <span>Sort by:</span>

                <select defaultValue="newest">
                  <option value="newest">Newest First</option>

                  <option value="price-low">Price: Low to High</option>

                  <option value="price-high">Price: High to Low</option>
                </select>

                <ChevronDown size={14} />
              </div>
            </div>

            <div className="properties-grid">
              {/* Render one card per property so the user can browse available listings. */}
              {properties.map((property) => (
                <Link
                  to={`/properties/${property.id}`}
                  className="listing-card"
                  key={property.id}
                >
                  <div className="listing-image-wrapper">
                    <img src={property.image} alt={property.title} />

                    <span className="listing-status">For Rent</span>

                    <button
                      className="listing-favorite"
                      aria-label="Save property"
                    >
                      <Heart size={17} />
                    </button>
                  </div>

                  <div className="listing-body">
                    <h3>{property.title}</h3>

                    <p className="listing-location">
                      <MapPin size={14} />
                      {property.location}
                    </p>

                    <div className="listing-price">
                      {property.price}
                      <span>/ month</span>
                    </div>

                    <div className="listing-meta">
                      {property.bedrooms > 0 && (
                        <span>
                          <BedDouble size={14} />
                          {property.bedrooms}
                        </span>
                      )}

                      <span>
                        <Bath size={14} />
                        {property.bathrooms}
                      </span>

                      <span>{property.area}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Properties;
