import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, RotateCcw, Search } from 'lucide-react';
import PropertyCard, { PropertyCardSkeleton } from '../../components/property/PropertyCard';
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
          <h1>Saved properties</h1>
          <p>Homes you've shortlisted while searching for your next place.</p>
        </div>
        <Link to="/customer/properties" className="ui-btn ui-btn--primary">
          <Search size={17} aria-hidden="true" />
          Find more rentals
        </Link>
      </div>

      <div className="customer-toolbar">
        <p className="customer-toolbar-count">
          <strong>{savedProperties.length}</strong> saved {savedProperties.length === 1 ? 'property' : 'properties'}
        </p>
        <label className="customer-search">
          <Search size={17} aria-hidden="true" />
          <span className="sr-only">Search saved properties</span>
          <input
            type="search"
            placeholder="Search saved properties"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      {actionError && <p role="alert" className="customer-alert">{actionError}</p>}
      {isLoading ? (
        <div className="customer-card-grid" role="status" aria-label="Loading saved properties">
          {Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)}
        </div>
      ) : loadError ? (
        <div className="customer-empty">
          <span className="customer-empty-icon"><RotateCcw size={24} aria-hidden="true" /></span>
          <h2>Could not load saved properties</h2>
          <p role="alert">{loadError}</p>
          <button type="button" className="ui-btn ui-btn--primary" onClick={retryLoadingProperties}>
            Try again
          </button>
        </div>
      ) : savedProperties.length > 0 ? (
        <div className="customer-card-grid">
          {savedProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              to={`/customer/properties/${property.id}`}
              saved
              onToggleSave={(id) => void removeSavedProperty(id)}
            />
          ))}
        </div>
      ) : (
        <div className="customer-empty">
          <span className="customer-empty-icon"><Heart size={24} aria-hidden="true" /></span>
          <h2>{search ? 'No saved properties match your search' : 'No saved properties yet'}</h2>
          <p>{search ? 'Try a different name.' : 'Tap the heart on any listing to keep it here for later.'}</p>
          <Link to="/customer/properties" className="ui-btn ui-btn--primary">
            Browse rentals
          </Link>
        </div>
      )}
    </div>
  );
};

export default SavedProperties;
