import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDemoSession } from "../../data/demoSession";
import { useConversations } from "../../data/conversations";
import { toggleSavedProperty, useSavedProperties } from "../../data/savedProperties";
import PropertyCard, { PropertyCardSkeleton } from "../../components/property/PropertyCard";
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
  const upcomingCount = customerViewings.filter((request) => request.status === "Pending" || request.status === "Confirmed").length;
  const firstName = (session?.name ?? "").split(" ")[0] || "there";
  const [saveError, setSaveError] = useState("");
  const handleToggleSave = async (id: number) => {
    setSaveError("");
    try {
      await toggleSavedProperty(id);
    } catch (error: unknown) {
      setSaveError(error instanceof Error ? error.message : "Could not update saved properties.");
    }
  };
  const submitPropertySearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = propertySearch.trim();
    navigate(`/customer/properties${query ? `?search=${encodeURIComponent(query)}` : ""}`);
  };

  return (
    <div className="customer-page dash">
      <header className="dash-hero">
        <div>
          <span className="ui-eyebrow">Your rental journey</span>
          <h1>Welcome back, {firstName}</h1>
          <p>Pick up where you left off: saved homes, viewings and messages in one place.</p>
        </div>

        <form className="dash-search" onSubmit={submitPropertySearch} role="search">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search properties by location or type"
            placeholder="Search by area, e.g. Kololi or Brufut"
            value={propertySearch}
            onChange={(event) => setPropertySearch(event.target.value)}
          />
          <button type="submit" className="ui-btn ui-btn--primary">Search</button>
        </form>
      </header>

      <div className="customer-stats">
        <Link to="/customer/saved" className="customer-stat">
          <span className="customer-stat-icon customer-stat-icon--danger"><Heart size={20} aria-hidden="true" /></span>
          <span className="customer-stat-text">
            <span>Saved properties</span>
            <strong>{savedProperties.length}</strong>
          </span>
          <ChevronRight size={18} className="customer-stat-go" aria-hidden="true" />
        </Link>
        <Link to="/customer/viewings" className="customer-stat">
          <span className="customer-stat-icon"><CalendarDays size={20} aria-hidden="true" /></span>
          <span className="customer-stat-text">
            <span>Upcoming viewings</span>
            <strong>{upcomingCount}</strong>
          </span>
          <ChevronRight size={18} className="customer-stat-go" aria-hidden="true" />
        </Link>
        <Link to="/customer/messages" className="customer-stat">
          <span className="customer-stat-icon customer-stat-icon--success"><MessageCircle size={20} aria-hidden="true" /></span>
          <span className="customer-stat-text">
            <span>Unread messages</span>
            <strong>{unreadMessages}</strong>
          </span>
          <ChevronRight size={18} className="customer-stat-go" aria-hidden="true" />
        </Link>
      </div>

      <section className="customer-section">
        <div className="customer-section-head">
          <div>
            <h2>Next viewing</h2>
            <p>Your next scheduled property visit.</p>
          </div>
          <Link to="/customer/viewings" className="customer-link-arrow">All viewings <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {nextViewing ? (
          <article className="dash-viewing">
            <img className="dash-viewing-image" src={nextViewing.image} alt={nextViewing.property} />
            <div className="dash-viewing-body">
              <span className={`customer-pill customer-pill--${nextViewing.status === "Confirmed" ? "success" : "warning"}`}>
                {nextViewing.status}
              </span>
              <h3>{nextViewing.property}</h3>
              <p className="dash-viewing-location"><MapPin size={15} aria-hidden="true" />{nextViewing.location}</p>
            </div>
            <div className="dash-viewing-when">
              <div><CalendarDays size={17} aria-hidden="true" />{new Date(nextViewing.preferredAt).toLocaleDateString("en-GM", { weekday: "short", day: "numeric", month: "long" })}</div>
              <div><Clock3 size={17} aria-hidden="true" />{new Date(nextViewing.preferredAt).toLocaleTimeString("en-GM", { hour: "numeric", minute: "2-digit" })}</div>
            </div>
            <Link className="ui-btn ui-btn--ghost" to={`/customer/properties/${nextViewing.propertyId}`}>View property</Link>
          </article>
        ) : (
          <div className="customer-empty customer-empty--inline">
            <span className="customer-empty-icon"><CalendarDays size={22} aria-hidden="true" /></span>
            <div>
              <h3>No viewings scheduled</h3>
              <p>Found a place you like? Request a viewing from its listing page.</p>
            </div>
            <Link to="/customer/properties" className="ui-btn ui-btn--ghost">Browse rentals</Link>
          </div>
        )}
      </section>

      <section className="customer-section">
        <div className="customer-section-head">
          <div>
            <h2>Saved properties</h2>
            <p>Homes you've shortlisted for later.</p>
          </div>
          <Link to="/customer/saved" className="customer-link-arrow">View all <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        {(saveError || propertiesError) && (
          <div className="customer-alert" role="alert">
            <span>{saveError || propertiesError}</span>
            {propertiesError && (
              <button type="button" className="ui-btn ui-btn--ghost" onClick={() => {
                setPropertiesError("");
                setIsLoadingProperties(true);
                setReloadProperties((attempt) => attempt + 1);
              }}><RotateCcw size={15} aria-hidden="true" /> Retry</button>
            )}
          </div>
        )}
        {isLoadingProperties ? (
          <div className="customer-card-grid" role="status" aria-label="Loading saved properties">
            {Array.from({ length: 3 }, (_, index) => <PropertyCardSkeleton key={index} />)}
          </div>
        ) : savedProperties.length ? (
          <div className="customer-card-grid">
            {savedProperties.slice(0, 3).map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                to={`/customer/properties/${property.id}`}
                saved
                onToggleSave={(id) => void handleToggleSave(id)}
              />
            ))}
          </div>
        ) : !propertiesError && (
          <div className="customer-empty customer-empty--inline">
            <span className="customer-empty-icon"><Heart size={22} aria-hidden="true" /></span>
            <div>
              <h3>Nothing saved yet</h3>
              <p>Tap the heart on any listing to keep it here.</p>
            </div>
            <Link to="/customer/properties" className="ui-btn ui-btn--ghost">Browse rentals</Link>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
