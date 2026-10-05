import { Link } from 'react-router-dom';
import './CustomerPages.css';

const savedProperties = [
  {
    id: 1,
    title: 'Modern 2 Bedroom Apartment',
    location: 'Kotu, Kanifing',
    price: 'D12,000',
    period: '/month',
    bedrooms: 2,
    bathrooms: 2,
    type: 'Apartment',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    title: 'Spacious Family House',
    location: 'Serrekunda',
    price: 'D18,000',
    period: '/month',
    bedrooms: 4,
    bathrooms: 3,
    type: 'House',
    image:
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    title: 'Sea View Apartment',
    location: 'Kotu, Kanifing',
    price: 'D16,000',
    period: '/month',
    bedrooms: 2,
    bathrooms: 2,
    type: 'Apartment',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
  },
];

const SavedProperties = () => {
  return (
    <div className="customer-page">
      <div className="customer-page-header">
        <div>
          <h1>Saved Properties</h1>
          <p>
            Properties you've saved while searching for your next home.
          </p>
        </div>

        <Link to="/properties" className="customer-primary-btn">
          Find More Properties
        </Link>
      </div>

      <div className="saved-properties-toolbar">
        <div className="saved-count">
          {savedProperties.length} saved properties
        </div>

        <div className="saved-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search saved properties..."
          />
        </div>
      </div>

      {savedProperties.length > 0 ? (
        <div className="saved-properties-grid">
          {savedProperties.map((property) => (
            <article className="saved-property-card" key={property.id}>
              <div className="saved-property-image">
                <img src={property.image} alt={property.title} />

                <button
                  type="button"
                  className="saved-property-button"
                  aria-label="Remove from saved properties"
                >
                  ♥
                </button>

                <span className="saved-property-type">
                  {property.type}
                </span>
              </div>

              <div className="saved-property-content">
                <div className="saved-property-price">
                  <strong>{property.price}</strong>
                  <span>{property.period}</span>
                </div>

                <h2>{property.title}</h2>

                <p className="saved-property-location">
                  <span>⌖</span>
                  {property.location}
                </p>

                <div className="saved-property-features">
                  <span>{property.bedrooms} Beds</span>
                  <span>{property.bathrooms} Baths</span>
                </div>

                <Link
                  to={`/properties/${property.id}`}
                  className="saved-property-link"
                >
                  View Property
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">♡</div>
          <h2>No saved properties yet</h2>
          <p>
            Properties you save while browsing will appear here.
          </p>

          <Link to="/properties" className="customer-primary-btn">
            Browse Properties
          </Link>
        </div>
      )}
    </div>
  );
};

export default SavedProperties;