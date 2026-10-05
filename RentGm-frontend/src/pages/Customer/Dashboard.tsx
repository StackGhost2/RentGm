import {
  Bell,
  CalendarDays,
  ChevronRight,
  Clock3,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Search,
} from "lucide-react";

import { Link } from "react-router-dom";

import "./Customer.css";

const savedProperties = [
  {
    id: 1,
    title: "Modern 2 Bedroom Apartment",
    location: "Kotu, Kanifing",
    price: "D12,000",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: 2,
    title: "Spacious Family House",
    location: "Serrekunda",
    price: "D18,000",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: 3,
    title: "Sea View Apartment",
    location: "Kotu",
    price: "D16,000",
    image:
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=700&q=80",
  },
];

const Dashboard = () => {
  return (
    <main className="customer-dashboard">
      <div className="container customer-layout">
        {/* Sidebar */}

        <aside className="customer-sidebar">
          <div className="customer-profile">
            <div className="customer-avatar">SJ</div>

            <div>
              <h3>Sarah Jaiteh</h3>
              <p>Property Seeker</p>
            </div>
          </div>

          <nav className="customer-sidebar-nav">
            <Link to="/dashboard" className="customer-nav-item active">
              <span>▦</span>
              Dashboard
            </Link>

            <Link to="/properties" className="customer-nav-item">
              <span>⌕</span>
              Find Properties
            </Link>

            <Link to="/dashboard/saved" className="customer-nav-item">
              <span>♡</span>
              Saved Properties
            </Link>

            <Link to="/dashboard/viewings" className="customer-nav-item">
              <span>◷</span>
              Viewing Requests
            </Link>

            <Link to="/dashboard/messages" className="customer-nav-item">
              <span>✉</span>
              Messages
              <span className="customer-nav-badge">2</span>
            </Link>

            <Link to="/dashboard/profile" className="customer-nav-item">
              <span>◯</span>
              Profile Settings
            </Link>
          </nav>

          <div className="customer-sidebar-bottom">
            <Link to="/dashboard/profile" className="customer-nav-item">
              Profile Settings
            </Link>

            <button className="customer-logout">Sign Out</button>
          </div>
        </aside>

        {/* Main dashboard */}

        <section className="customer-main">
          {/* Header */}

          <div className="dashboard-header">
            <div>
              <p className="dashboard-greeting">Good morning, Sarah</p>

              <h1>Find your next home.</h1>

              <p>Explore properties and manage your rental journey.</p>
            </div>

            <button className="notification-button">
              <Bell size={18} />
              <span />
            </button>
          </div>

          {/* Search */}

          <div className="dashboard-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search by location, property type..."
            />

            <Link to="/properties" className="dashboard-search-button">
              Search
            </Link>
          </div>

          {/* Stats */}

          <div className="dashboard-stats">
            <div className="dashboard-stat">
              <div className="stat-icon">
                <Heart size={18} />
              </div>

              <div>
                <span>Saved Properties</span>
                <strong>3</strong>
              </div>
            </div>

            <div className="dashboard-stat">
              <div className="stat-icon">
                <CalendarDays size={18} />
              </div>

              <div>
                <span>Upcoming Viewings</span>
                <strong>1</strong>
              </div>
            </div>

            <div className="dashboard-stat">
              <div className="stat-icon">
                <MessageCircle size={18} />
              </div>

              <div>
                <span>Unread Messages</span>
                <strong>2</strong>
              </div>
            </div>
          </div>

          {/* Upcoming viewing */}

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>Upcoming Viewing</h2>
                <p>Your next scheduled property viewing.</p>
              </div>

              <Link to="/dashboard/viewings">
                View all
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="upcoming-viewing">
              <div className="viewing-property-image">
                <img
                  src={savedProperties[0].image}
                  alt="Modern 2 Bedroom Apartment"
                />
              </div>

              <div className="viewing-details">
                <span className="viewing-status">Confirmed</span>

                <h3>Modern 2 Bedroom Apartment</h3>

                <p>
                  <MapPin size={14} />
                  Kotu, Kanifing
                </p>

                <div className="viewing-time">
                  <div>
                    <CalendarDays size={15} />
                    Saturday, 5 October
                  </div>

                  <div>
                    <Clock3 size={15} />
                    10:30 AM
                  </div>
                </div>
              </div>

              <button className="viewing-action">View Details</button>
            </div>
          </section>

          {/* Saved properties */}

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>Saved Properties</h2>
                <p>Properties you've saved for later.</p>
              </div>

              <Link to="/dashboard/saved">
                View all
                <ChevronRight size={14} />
              </Link>
            </div>

            <div className="saved-properties-grid">
              {savedProperties.map((property) => (
                <Link
                  to={`/properties/${property.id}`}
                  className="dashboard-property-card"
                  key={property.id}
                >
                  <div className="dashboard-property-image">
                    <img src={property.image} alt={property.title} />

                    <Heart
                      size={16}
                      className="saved-heart"
                      fill="currentColor"
                    />
                  </div>

                  <div className="dashboard-property-body">
                    <h3>{property.title}</h3>

                    <p>
                      <MapPin size={13} />
                      {property.location}
                    </p>

                    <strong>
                      {property.price}
                      <span>/ month</span>
                    </strong>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
