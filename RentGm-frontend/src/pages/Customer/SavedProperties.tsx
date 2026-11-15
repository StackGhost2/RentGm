import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ProviderProperty } from '../../data/providerDatabase';
import { useSavedProperties, toggleSavedProperty } from '../../data/savedProperties';
import { fetchActiveProperties } from '../../services/propertiesApi';
import './CustomerPages.css';

const SavedProperties = () => {
  const savedPropertyIds = useSavedProperties();
  const [allProperties, setAllProperties] = useState<ProviderProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;

    fetchActiveProperties()
      .then((properties) => {
        if (active) setAllProperties(properties);
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : 'Could not load saved properties.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadCount]);

  const savedProperties = useMemo(() => allProperties.filter((property) =>
    savedPropertyIds.includes(property.id) &&
    property.status === 'Active' &&
    property.title.toLowerCase().includes(search.toLowerCase())
  ), [allProperties, savedPropertyIds, search]);

  const removeSavedProperty = async (id: number) => {
    setActionError('');
    try {
      await toggleSavedProperty(id);
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not remove the saved property.');
    }
  };

  const retryLoadingProperties = () => {
    setIsLoading(true);
    setLoadError('');
    setReloadCount((count) => count + 1);
  };

  return (
    <div className="customer-page">
      <div className="customer-page-header">
        <div>
          <h1>Saved Properties</h1>
          <p>Properties you've saved while searching for your next home.</p>
        </div>
        <Link to="/customer/properties" className="customer-primary-btn">
          Find More Properties
        </Link>
      </div>

      <div className="saved-properties-toolbar">
        <div className="saved-count">{savedProperties.length} saved properties</div>
        <div className="saved-search">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search saved properties..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {actionError && <p role="alert">{actionError}</p>}
      {isLoading ? (
        <p role="status">Loading saved properties...</p>
      ) : loadError ? (
        <div className="empty-state">
          <h2>Could not load saved properties</h2>
          <p role="alert">{loadError}</p>
          <button type="button" className="customer-primary-btn" onClick={retryLoadingProperties}>
            Try again
          </button>
        </div>
      ) : savedProperties.length > 0 ? (
        <div className="saved-properties-grid">
          {savedProperties.map((property) => (
            <article className="saved-property-card" key={property.id}>
              <div className="saved-property-image">
                <img src={property.images[0]} alt={property.title} />
                <button
                  type="button"
                  className="saved-property-button"
                  aria-label={`Remove ${property.title} from saved properties`}
                  onClick={() => void removeSavedProperty(property.id)}
                >
                  ♥
                </button>
                <span className="saved-property-type">{property.type}</span>
              </div>

              <div className="saved-property-content">
                <div className="saved-property-price">
                  <strong>D{property.price.toLocaleString('en-GM')}</strong>
                  <span>/month</span>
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
                  to={`/customer/properties/${property.id}`}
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
          <p>Properties you save while browsing will appear here.</p>
          <Link to="/customer/properties" className="customer-primary-btn">
            Browse Properties
          </Link>
        </div>
      )}
    </div>
  );
};

export default SavedProperties;
