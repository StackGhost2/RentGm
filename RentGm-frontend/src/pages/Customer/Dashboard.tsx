import {
  CalendarDays,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDemoSession } from "../../data/demoSession";
import { useConversations } from "../../data/conversations";
import { useSavedProperties } from "../../data/savedProperties";
import { useViewings } from "../../data/viewings";
import type { ProviderProperty } from "../../data/providerDatabase";
import { fetchActiveProperties } from "../../services/propertiesApi";
import "./Customer.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const session = useDemoSession();
  const [propertySearch, setPropertySearch] = useState("");
  const savedPropertyIds = useSavedProperties();
  const [properties, setProperties] = useState<ProviderProperty[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);
  const [propertiesError, setPropertiesError] = useState("");
  const [reloadProperties, setReloadProperties] = useState(0);
  const conversations = useConversations();
  const customerViewings = useViewings();
  useEffect(() => {
    let active = true;
    fetchActiveProperties()
      .then((items) => {
        if (active) setProperties(items);
      })
      .catch((error: unknown) => {
        if (active) setPropertiesError(error instanceof Error ? error.message : "Could not load properties.");
      })
      .finally(() => {
        if (active) setIsLoadingProperties(false);
      });
    return () => { active = false; };
  }, [reloadProperties]);
  const savedProperties = properties.filter((property) =>
    savedPropertyIds.includes(property.id) && property.status === "Active"
  );
  const nextViewing = customerViewings.find((request) =>
    request.status === "Pending" || request.status === "Confirmed"
  );
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
  const submitPropertySearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = propertySearch.trim();
    navigate(`/customer/properties${query ? `?search=${encodeURIComponent(query)}` : ""}`);
  };

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <p className="dashboard-greeting">Welcome back, {session?.name || "there"}!</p>
          <h1>Find your next home.</h1>
          <p>Explore properties and manage your rental journey.</p>
        </div>
      </div>

      <form className="dashboard-search" onSubmit={submitPropertySearch}>
        <Search size={18} />
        <input
          type="search"
          aria-label="Search properties by location or type"
          placeholder="Search by location, property type..."
          value={propertySearch}
          onChange={(event) => setPropertySearch(event.target.value)}
        />
        <button type="submit" className="dashboard-search-button">Search</button>
      </form>

      <div className="dashboard-stats">
        <div className="dashboard-stat">
          <div className="stat-icon"><Heart size={18} /></div>
          <div><span>Saved Properties</span><strong>{savedProperties.length}</strong></div>
        </div>
        <div className="dashboard-stat">
          <div className="stat-icon"><CalendarDays size={18} /></div>
          <div>
            <span>Upcoming Viewings</span>
            <strong>{customerViewings.filter((request) => request.status === "Pending" || request.status === "Confirmed").length}</strong>
          </div>
        </div>
        <div className="dashboard-stat">
          <div className="stat-icon"><MessageCircle size={18} /></div>
          <div><span>Unread Messages</span><strong>{unreadMessages}</strong></div>
        </div>
      </div>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><h2>Upcoming Viewing</h2><p>Your next scheduled property viewing.</p></div>
          <Link to="/customer/viewings">View all<ChevronRight size={14} /></Link>
        </div>
        {nextViewing ? (
          <div className="upcoming-viewing">
            <div className="viewing-property-image">
              <img src={nextViewing.image} alt={nextViewing.property} />
            </div>
            <div className="viewing-details">
              <span className="viewing-status">{nextViewing.status}</span>
              <h3>{nextViewing.property}</h3>
              <p><MapPin size={14} />{nextViewing.location}</p>
              <div className="viewing-time">
                <div><CalendarDays size={15} />{new Date(nextViewing.preferredAt).toLocaleDateString("en-GM", { dateStyle: "full" })}</div>
                <div><Clock3 size={15} />{new Date(nextViewing.preferredAt).toLocaleTimeString("en-GM", { hour: "numeric", minute: "2-digit" })}</div>
              </div>
            </div>
            <Link className="viewing-action" to={`/customer/properties/${nextViewing.propertyId}`}>View Details</Link>
          </div>
        ) : (
          <p>No scheduled viewings yet. <Link to="/customer/properties">Browse properties</Link> to request one.</p>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><h2>Saved Properties</h2><p>Properties you've saved for later.</p></div>
          <Link to="/customer/saved">View all<ChevronRight size={14} /></Link>
        </div>
        {propertiesError && (
          <p role="alert">
            {propertiesError}{' '}
            <button type="button" onClick={() => {
              setPropertiesError("");
              setIsLoadingProperties(true);
              setReloadProperties((attempt) => attempt + 1);
            }}>Retry</button>
          </p>
        )}
        {isLoadingProperties ? <p role="status">Loading saved properties...</p> : savedProperties.length ? (
          <div className="saved-properties-grid">
            {savedProperties.slice(0, 3).map((property) => (
              <Link
                to={`/customer/properties/${property.id}`}
                className="dashboard-property-card"
                key={property.id}
              >
                <div className="dashboard-property-image">
                  {property.images[0] ? (
                    <img src={property.images[0]} alt={property.title} />
                  ) : (
                    <div className="dashboard-property-image-placeholder" role="img" aria-label="No property photo available" />
                  )}
                  <Heart size={16} className="saved-heart" fill="currentColor" />
                </div>
                <div className="dashboard-property-body">
                  <h3>{property.title}</h3>
                  <p><MapPin size={13} />{property.location}</p>
                  <strong>D{property.price.toLocaleString("en-GM")}<span>/ month</span></strong>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p>No saved properties yet. <Link to="/customer/properties">Browse available rentals</Link>.</p>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
