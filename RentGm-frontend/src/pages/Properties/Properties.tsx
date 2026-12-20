import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { ProviderProperty } from "../../data/providerDatabase";
import { useSavedProperties, toggleSavedProperty } from "../../data/savedProperties";
import { useDemoSession } from "../../data/demoSession";
import PropertyCard, { PropertyCardSkeleton } from "../../components/property/PropertyCard";
import { fetchActiveProperties } from "../../services/propertiesApi";

import "./Properties.css";

const Properties = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") ?? "";
  const typeQuery = searchParams.get("type") ?? "";
  const maxPriceQuery = searchParams.get("maxPrice") ?? "";
  const [allProperties, setAllProperties] = useState<ProviderProperty[]>([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const savedPropertyIds = useSavedProperties();
  const session = useDemoSession();
  const [saveError, setSaveError] = useState("");
  const [search, setSearch] = useState(searchQuery);
  const [locationFilter, setLocationFilter] = useState("");
  const [types, setTypes] = useState<string[]>(typeQuery ? [typeQuery] : []);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState(maxPriceQuery);
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [sort, setSort] = useState("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Keep filters in step with links such as /properties?type=House from the home page or footer.
  const queryKey = `${searchQuery}|${typeQuery}|${maxPriceQuery}`;
  const [appliedQueryKey, setAppliedQueryKey] = useState(queryKey);
  if (appliedQueryKey !== queryKey) {
    setAppliedQueryKey(queryKey);
    setSearch(searchQuery);
    setTypes(typeQuery ? [typeQuery] : []);
    setMaxPrice(maxPriceQuery);
  }

  const propertyTypes = useMemo(
    () => [...new Set([...allProperties.map((property) => property.type), ...types])].sort((a, b) => a.localeCompare(b)),
    [allProperties, types],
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

  const activeFilterCount =
    (locationFilter ? 1 : 0) + types.length + (minPrice ? 1 : 0) + (maxPrice ? 1 : 0) + (bedrooms ? 1 : 0) + (bathrooms ? 1 : 0);
  const toggleType = (type: string) =>
    setTypes((current) => (current.includes(type) ? current.filter((value) => value !== type) : [...current, type]));

  const retryLoadingProperties = () => {
    setPropertiesError("");
    setLoadingProperties(true);
    setReloadCount((count) => count + 1);
  };

  return (
    <main className={`properties-page${propertiesBasePath === "/properties" ? "" : " properties-page--portal"}`}>
      <section className="properties-header">
        <div className="container">
          <div className="properties-heading">
            <div>
              <span className="ui-eyebrow">Rentals in The Gambia</span>
              <h1>Find your next home</h1>
              <p>Browse apartments, houses, rooms and commercial spaces from owners and agents.</p>
            </div>

            <label className="properties-search" htmlFor="property-search">
              <Search size={19} aria-hidden="true" />
              <span className="sr-only">Search properties</span>
              <input id="property-search" type="search" placeholder="Search by area, title or type" value={search} onChange={(event) => setSearch(event.target.value)} />
              {search && (
                <button type="button" className="properties-search-clear" onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </label>
          </div>

          {propertyTypes.length > 0 && (
            <div className="properties-chips" role="group" aria-label="Filter by property type">
              <button type="button" className={`properties-chip${types.length === 0 ? " is-active" : ""}`} aria-pressed={types.length === 0} onClick={() => setTypes([])}>
                All
              </button>
              {propertyTypes.map((type) => (
                <button key={type} type="button" className={`properties-chip${types.includes(type) ? " is-active" : ""}`} aria-pressed={types.includes(type)} onClick={() => toggleType(type)}>
                  {type}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="properties-content">
        <div className="container properties-layout">
          {isFilterOpen && <div className="filters-backdrop" onClick={() => setIsFilterOpen(false)} aria-hidden="true" />}
          <aside id="property-filters" className={`filters${isFilterOpen ? " filters-open" : ""}`} aria-label="Filters">
            <div className="filters-header">
              <div>
                <SlidersHorizontal size={18} aria-hidden="true" />
                <h2>Filters</h2>
                {activeFilterCount > 0 && <span className="filters-count">{activeFilterCount}</span>}
              </div>
              <button type="button" className="filters-clear" onClick={clearFilters}>Clear all</button>
              <button type="button" className="filters-close" onClick={() => setIsFilterOpen(false)} aria-label="Close filters">
                <X size={20} />
              </button>
            </div>

            <div className="filter-group">
              <label htmlFor="property-location">Location</label>
              <div className="select-wrapper">
                <MapPin size={16} aria-hidden="true" />
                <select id="property-location" value={locationFilter} onChange={(event) => setLocationFilter(event.target.value)}>
                  <option value="">All locations</option>
                  {locations.map((location) => <option key={location} value={location}>{location}</option>)}
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label">Property type</span>
              <div className="checkbox-list">
                {propertyTypes.map((type) => (
                  <label className="checkbox-item" key={type}>
                    <input type="checkbox" checked={types.includes(type)} onChange={() => toggleType(type)} />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <label htmlFor="minimum-price">Monthly rent (D)</label>
              <div className="price-inputs">
                <input id="minimum-price" type="number" min="0" placeholder="Min" aria-label="Minimum monthly price" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
                <span aria-hidden="true">–</span>
                <input type="number" min="0" placeholder="Max" aria-label="Maximum monthly price" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
              </div>
              {invalidPriceRange && <p className="filter-error" role="alert">Minimum price cannot exceed maximum price.</p>}
            </div>

            <div className="filter-group">
              <span className="filter-label" id="bedrooms-label">Bedrooms</span>
              <div className="segmented" role="group" aria-labelledby="bedrooms-label">
                {["", "1", "2", "3", "4"].map((value) => (
                  <button key={value || "any"} type="button" className={bedrooms === value ? "is-active" : ""} aria-pressed={bedrooms === value} onClick={() => setBedrooms(value)}>
                    {value ? `${value}+` : "Any"}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <span className="filter-label" id="bathrooms-label">Bathrooms</span>
              <div className="segmented" role="group" aria-labelledby="bathrooms-label">
                {["", "1", "2", "3", "4"].map((value) => (
                  <button key={value || "any"} type="button" className={bathrooms === value ? "is-active" : ""} aria-pressed={bathrooms === value} onClick={() => setBathrooms(value)}>
                    {value ? `${value}+` : "Any"}
                  </button>
                ))}
              </div>
            </div>

            <button type="button" className="ui-btn ui-btn--primary apply-filter-button" onClick={() => setIsFilterOpen(false)}>
              Show {properties.length} {properties.length === 1 ? "property" : "properties"}
            </button>
          </aside>

          <div className="property-results">
            {saveError && <p role="alert" className="properties-alert">{saveError}</p>}
            <div className="results-toolbar">
              <div className="results-summary">
                <button
                  type="button"
                  className="mobile-filter-toggle"
                  aria-expanded={isFilterOpen}
                  aria-controls="property-filters"
                  onClick={() => setIsFilterOpen((open) => !open)}
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  Filters
                  {activeFilterCount > 0 && <span className="filters-count">{activeFilterCount}</span>}
                </button>
                <p aria-live="polite">
                  {loadingProperties ? "Loading rentals…" : <><strong>{properties.length}</strong> {properties.length === 1 ? "rental" : "rentals"} available</>}
                </p>
              </div>

              <label className="sort-wrapper">
                <span>Sort by</span>
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
            </div>

            {propertiesError ? (
              <div className="properties-empty" role="alert">
                <SearchX size={30} aria-hidden="true" />
                <h3>We couldn't load rentals</h3>
                <p>{propertiesError}</p>
                <button type="button" className="ui-btn ui-btn--ghost" onClick={retryLoadingProperties}>
                  <RotateCcw size={16} aria-hidden="true" /> Try again
                </button>
              </div>
            ) : invalidPriceRange ? (
              <div className="properties-empty" role="alert">
                <SearchX size={30} aria-hidden="true" />
                <h3>Check your price range</h3>
                <p>The minimum price is higher than the maximum.</p>
              </div>
            ) : !loadingProperties && properties.length === 0 ? (
              <div className="properties-empty">
                <SearchX size={30} aria-hidden="true" />
                <h3>No rentals match your filters</h3>
                <p>Try a different area or widen your budget to see more homes.</p>
                <button type="button" className="ui-btn ui-btn--ghost" onClick={clearFilters}>Clear all filters</button>
              </div>
            ) : (
              <div className="properties-grid">
                {loadingProperties
                  ? Array.from({ length: 6 }, (_, index) => <PropertyCardSkeleton key={index} />)
                  : properties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      to={`${propertiesBasePath}/${property.id}`}
                      saved={savedPropertyIds.includes(property.id)}
                      onToggleSave={(id) => void handleToggleSavedProperty(id)}
                    />
                  ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};

export default Properties;
