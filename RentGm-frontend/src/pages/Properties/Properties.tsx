import { useEffect, useMemo, useState } from "react";
import {
  Bath,
  BedDouble,
  ChevronDown,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";

import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { ProviderProperty } from "../../data/providerDatabase";
import { useSavedProperties, toggleSavedProperty } from "../../data/savedProperties";
import { useDemoSession } from "../../data/demoSession";
import { fetchActiveProperties } from "../../services/propertiesApi";

import "./Properties.css";

const Properties = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") ?? "";
  const [allProperties, setAllProperties] = useState<ProviderProperty[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const savedPropertyIds = useSavedProperties();
  const session = useDemoSession();
  const [saveError, setSaveError] = useState("");
  const [search, setSearch] = useState(searchQuery);
  const [locationFilter, setLocationFilter] = useState("");
  const [types, setTypes] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [sort, setSort] = useState("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const propertyTypes = useMemo(
    () => [...new Set(allProperties.map((property) => property.type))].sort((a, b) => a.localeCompare(b)),
    [allProperties],
  );
  const locations = useMemo(
    () => [...new Set(allProperties.map((property) => property.location))].sort((a, b) => a.localeCompare(b)),
    [allProperties],
  );
  const invalidPriceRange = minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice);

  useEffect(() => {
    let active = true;

    fetchActiveProperties()
      .then((properties) => {
        if (active) setAllProperties(properties);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setPropertiesError(
          error instanceof Error ? error.message : "Could not load properties.",
        );
      })
      .finally(() => {
        if (active) setLoadingProperties(false);
      });

    return () => {
      active = false;
    };
  }, [reloadCount]);
  const properties = useMemo(() => {
    const matching = allProperties.filter((property) =>
      property.status === "Active" &&
      `${property.title} ${property.location} ${property.address} ${property.type} ${property.description}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!locationFilter || property.location.toLowerCase().includes(locationFilter.toLowerCase())) &&
      (!types.length || types.includes(property.type)) &&
      !invalidPriceRange &&
      (!minPrice || property.price >= Number(minPrice)) &&
      (!maxPrice || property.price <= Number(maxPrice)) &&
      (!bedrooms || property.bedrooms >= Number(bedrooms)) &&
      (!bathrooms || property.bathrooms >= Number(bathrooms))
    );
    if (sort === "price-low") return matching.sort((a, b) => a.price - b.price || b.id - a.id);
    if (sort === "price-high") return matching.sort((a, b) => b.price - a.price || b.id - a.id);
    return matching;
  }, [allProperties, search, locationFilter, types, minPrice, maxPrice, bedrooms, bathrooms, sort, invalidPriceRange]);
  const propertiesBasePath = pathname.startsWith("/customer/")
    ? "/customer/properties"
    : "/properties";

  const handleToggleSavedProperty = async (id: number) => {
    if (session?.role !== "customer") {
      navigate("/login", { state: { from: `${pathname}${window.location.search}` } });
      return;
    }

    setSaveError("");
    try {
      await toggleSavedProperty(id);
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : "Could not update saved properties.");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setLocationFilter("");
    setTypes([]);
    setMinPrice("");
    setMaxPrice("");
    setBedrooms("");
    setBathrooms("");
    setSort("newest");
  };

  const retryLoadingProperties = () => {
    setPropertiesError("");
    setLoadingProperties(true);
    setReloadCount((count) => count + 1);
  };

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

            <label className="properties-search" htmlFor="property-search">
              <Search size={18} />

              <input id="property-search" type="search" placeholder="Search title, location or type..." value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
          </div>
        </div>
      </section>

      {/* Main Content */}

      <section className="properties-content">
        <div className="container properties-layout">
          <aside id="property-filters" className={`filters${isFilterOpen ? " filters-open" : ""}`}>
            <div className="filters-header">
              <div>
                <SlidersHorizontal size={17} />
                <h2>Filters</h2>
              </div>

              <button type="button" onClick={clearFilters}>Clear all</button>
            </div>

            {/* Location */}

            <div className="filter-group">
              <label htmlFor="property-location">Location</label>

              <div className="select-wrapper">
                <MapPin size={15} />

                <select id="property-location" value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
                  <option value="">All locations</option>
                  {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            {/* Property Type */}

            <div className="filter-group">
              <label>Property Type</label>

              <div className="checkbox-list">
                {propertyTypes.map(
                  (type) => (
                    <label className="checkbox-item" key={type}>
                      <input type="checkbox" checked={types.includes(type)} onChange={(event) => setTypes((current) => event.target.checked ? [...current, type] : current.filter((value) => value !== type))} />
                      <span>{type}</span>
                    </label>
                  ),
                )}
              </div>
            </div>

            {/* Price */}

            <div className="filter-group">
              <label htmlFor="minimum-price">Price Range</label>

              <div className="price-inputs">
                <input id="minimum-price" type="number" min="0" placeholder="Min" aria-label="Minimum monthly price" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />

                <span>—</span>

                <input type="number" min="0" placeholder="Max" aria-label="Maximum monthly price" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
              </div>
              {invalidPriceRange && <p className="filter-error" role="alert">Minimum price cannot exceed maximum price.</p>}
            </div>

            {/* Bedrooms */}

            <div className="filter-group">
              <label htmlFor="property-bedrooms">Bedrooms</label>

              <div className="select-wrapper">
                <select id="property-bedrooms" value={bedrooms} onChange={(event) => setBedrooms(event.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            {/* Bathrooms */}

            <div className="filter-group">
              <label htmlFor="property-bathrooms">Bathrooms</label>

              <div className="select-wrapper">
                <select id="property-bathrooms" value={bathrooms} onChange={(event) => setBathrooms(event.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                </select>

                <ChevronDown size={15} />
              </div>
            </div>

            <button type="button" className="apply-filter-button" onClick={() => setIsFilterOpen(false)}>Show {properties.length} properties</button>
          </aside>

          {/* Listings */}

          <div className="property-results">
            {saveError && <p role="alert" className="property-empty-state">{saveError}</p>}
            <div className="results-toolbar">
              <div className="results-summary">
                <button
                  type="button"
                  className="mobile-filter-toggle"
                  aria-expanded={isFilterOpen}
                  aria-controls="property-filters"
                  onClick={() => setIsFilterOpen((open) => !open)}
                >
                  <SlidersHorizontal size={15} />
                  Filters
                </button>
                <p aria-live="polite">Showing <strong>{properties.length}</strong> properties</p>
              </div>

              <div className="sort-wrapper">
                <span>Sort by:</span>

                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="newest">Newest First</option>

                  <option value="price-low">Price: Low to High</option>

                  <option value="price-high">Price: High to Low</option>
                </select>

                <ChevronDown size={14} />
              </div>
            </div>

            <div className="properties-grid">
              {loadingProperties && <p role="status">Loading properties...</p>}
              {propertiesError && (
                <p role="alert" className="property-empty-state">
                  {propertiesError}{" "}
                  <button type="button" onClick={retryLoadingProperties}>Retry</button>
                </p>
              )}
              {invalidPriceRange && !propertiesError && (
                <p role="alert" className="property-empty-state">Adjust the price range to see matching properties.</p>
              )}
              {/* Render one card per property so the user can browse available listings. */}
              {!loadingProperties && !propertiesError && !invalidPriceRange && properties.map((property) => (
                <article
                  className="listing-card"
                  key={property.id}
                >
                  <div className="listing-image-wrapper">
                    <Link to={`${propertiesBasePath}/${property.id}`} aria-label={`View ${property.title}`}>
                      {property.images[0]
                        ? <img src={property.images[0]} alt={property.title} loading="lazy" />
                        : <span className="listing-image-placeholder">No photo available</span>}
                    </Link>

                    <span className="listing-status">For Rent</span>

                    <button
                      type="button"
                      className="listing-favorite"
                      aria-label={savedPropertyIds.includes(property.id) ? "Remove saved property" : "Save property"}
                      aria-pressed={savedPropertyIds.includes(property.id)}
                      onClick={() => void handleToggleSavedProperty(property.id)}
                    >
                      <Heart size={17} fill={savedPropertyIds.includes(property.id) ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="listing-body">
                    <h3><Link to={`${propertiesBasePath}/${property.id}`}>{property.title}</Link></h3>

                    <p className="listing-location">
                      <MapPin size={14} />
                      {property.location}
                    </p>

                    <div className="listing-price">
                      D{property.price.toLocaleString("en-GM")}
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

                      <span>{property.area} m²</span>
                    </div>
                  </div>
                </article>
              ))}
              {!loadingProperties && !propertiesError && !invalidPriceRange && properties.length === 0 && (
                <p className="property-empty-state">No available properties match these filters.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Properties;
