import { Link } from 'react-router-dom';
import './Provider.css';

const properties = [
  {
    id: 1,
    name: 'Modern 2 Bedroom Apartment',
    location: 'Kotu, Kanifing',
    rent: 'D12,000',
    status: 'Active',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 2,
    name: 'Spacious Family House',
    location: 'Serrekunda',
    rent: 'D18,000',
    status: 'Active',
    image:
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 3,
    name: 'Sea View Apartment',
    location: 'Kotu',
    rent: 'D16,000',
    status: 'Pending',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=500&q=80',
  },
];

const viewingRequests = [
  {
    id: 1,
    customer: 'Fatou Jallow',
    property: 'Modern 2 Bedroom Apartment',
    date: 'October 7, 2026',
    time: '10:30 AM',
    status: 'Pending',
  },
  {
    id: 2,
    customer: 'Ousman Touray',
    property: 'Spacious Family House',
    date: 'October 8, 2026',
    time: '2:00 PM',
    status: 'Pending',
  },
  {
    id: 3,
    customer: 'Mariama Bah',
    property: 'Sea View Apartment',
    date: 'October 5, 2026',
    time: '4:00 PM',
    status: 'Confirmed',
  },
];

const ProviderDashboard = () => {
  return (
    <div className="provider-dashboard">

      {/* Sidebar */}
      <aside className="provider-sidebar">
        <div className="provider-logo">
          <h2>Rent<span>GM</span></h2>
          <p>Property Management</p>
        </div>

        <div className="provider-profile">
          <div className="provider-avatar">SJ</div>

          <div>
            <h4>Sarah Jallow</h4>
            <p>Property Owner</p>
          </div>
        </div>

        <nav className="provider-sidebar-nav">
          <Link
            to="/provider/dashboard"
            className="provider-nav-item active"
          >
            <span>▦</span>
            Dashboard
          </Link>

          <Link
            to="/provider/properties"
            className="provider-nav-item"
          >
            <span>⌂</span>
            My Properties
          </Link>

          <Link
            to="/provider/properties/add"
            className="provider-nav-item"
          >
            <span>＋</span>
            Add Property
          </Link>

          <Link
            to="/provider/viewings"
            className="provider-nav-item"
          >
            <span>◷</span>
            Viewing Requests
            <span className="provider-nav-badge">2</span>
          </Link>

          <Link
            to="/provider/messages"
            className="provider-nav-item"
          >
            <span>✉</span>
            Messages
            <span className="provider-nav-badge">3</span>
          </Link>

          <Link
            to="/provider/profile"
            className="provider-nav-item"
          >
            <span>◯</span>
            Profile
          </Link>
        </nav>

        <div className="provider-sidebar-bottom">
          <Link to="/properties" className="provider-nav-item">
            <span>←</span>
            Browse Properties
          </Link>

          <button className="provider-signout">
            <span>↪</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="provider-main">

        {/* Header */}
        <header className="provider-header">
          <div>
            <p className="provider-breadcrumb">Dashboard</p>
            <h1>Good morning, Sarah 👋</h1>
            <p>
              Here's what's happening with your properties today.
            </p>
          </div>

          <div className="provider-header-actions">
            <button className="provider-notification">
              ♢
              <span></span>
            </button>

            <div className="provider-header-user">
              <div className="provider-avatar small">SJ</div>

              <div>
                <strong>Sarah Jallow</strong>
                <span>Property Owner</span>
              </div>
            </div>
          </div>
        </header>

        {/* Stats */}
        <section className="provider-stats">

          <div className="provider-stat-card">
            <div className="provider-stat-icon">⌂</div>

            <div>
              <span>Total Properties</span>
              <strong>8</strong>
              <small>All your listings</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon">✓</div>

            <div>
              <span>Active Listings</span>
              <strong>6</strong>
              <small>Currently available</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon">◷</div>

            <div>
              <span>Pending Viewings</span>
              <strong>2</strong>
              <small>Need your attention</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon">✉</div>

            <div>
              <span>Unread Messages</span>
              <strong>3</strong>
              <small>From property seekers</small>
            </div>
          </div>

        </section>

        {/* Quick Actions */}
        <section className="provider-section">

          <div className="provider-section-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage your properties quickly.</p>
            </div>
          </div>

          <div className="provider-quick-actions">

            <Link
              to="/provider/properties/add"
              className="provider-action-card"
            >
              <div className="provider-action-icon">＋</div>

              <div>
                <h3>Add Property</h3>
                <p>Create a new rental listing</p>
              </div>

              <span>→</span>
            </Link>

            <Link
              to="/provider/viewings"
              className="provider-action-card"
            >
              <div className="provider-action-icon">◷</div>

              <div>
                <h3>View Requests</h3>
                <p>Manage viewing appointments</p>
              </div>

              <span>→</span>
            </Link>

            <Link
              to="/provider/messages"
              className="provider-action-card"
            >
              <div className="provider-action-icon">✉</div>

              <div>
                <h3>Messages</h3>
                <p>Reply to property seekers</p>
              </div>

              <span>→</span>
            </Link>

          </div>
        </section>

        {/* Recent Properties */}
        <section className="provider-section">

          <div className="provider-section-header">
            <div>
              <h2>My Properties</h2>
              <p>Your recently added properties.</p>
            </div>

            <Link to="/provider/properties">
              View All →
            </Link>
          </div>

          <div className="provider-properties-table">

            <div className="provider-table-header">
              <span>Property</span>
              <span>Location</span>
              <span>Rent</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {properties.map((property) => (
              <div
                className="provider-property-row"
                key={property.id}
              >
                <div className="provider-property-info">

                  <img
                    src={property.image}
                    alt={property.name}
                  />

                  <div>
                    <strong>{property.name}</strong>
                    <span>Property #{property.id}</span>
                  </div>

                </div>

                <span>{property.location}</span>

                <strong>{property.rent}</strong>

                <span
                  className={`provider-status ${property.status.toLowerCase()}`}
                >
                  {property.status}
                </span>

                <Link
                  to={`/properties/${property.id}`}
                  className="provider-view-btn"
                >
                  View
                </Link>
              </div>
            ))}

          </div>
        </section>

        {/* Viewing Requests */}
        <section className="provider-section">

          <div className="provider-section-header">
            <div>
              <h2>Recent Viewing Requests</h2>
              <p>Manage requests from potential tenants.</p>
            </div>

            <Link to="/provider/viewings">
              View All →
            </Link>
          </div>

          <div className="provider-viewing-list">

            {viewingRequests.map((request) => (
              <div
                className="provider-viewing-card"
                key={request.id}
              >

                <div className="provider-customer-avatar">
                  {request.customer
                    .split(' ')
                    .map((name) => name[0])
                    .join('')}
                </div>

                <div className="provider-viewing-info">
                  <strong>{request.customer}</strong>

                  <span>{request.property}</span>

                  <small>
                    {request.date} · {request.time}
                  </small>
                </div>

                <span
                  className={`provider-status ${request.status.toLowerCase()}`}
                >
                  {request.status}
                </span>

                {request.status === 'Pending' && (
                  <div className="provider-request-actions">
                    <button className="provider-accept-btn">
                      Accept
                    </button>

                    <button className="provider-reject-btn">
                      Reject
                    </button>
                  </div>
                )}

                {request.status === 'Confirmed' && (
                  <button className="provider-details-btn">
                    Details
                  </button>
                )}

              </div>
            ))}

          </div>
        </section>

      </main>
    </div>
  );
};

export default ProviderDashboard;