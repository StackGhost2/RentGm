import { Link } from 'react-router-dom';
import './CustomerPages.css';

type ViewingStatus =
  | 'Confirmed'
  | 'Pending'
  | 'Completed'
  | 'Cancelled';

interface ViewingRequest {
  id: number;
  propertyId: number;
  title: string;
  location: string;
  date: string;
  time: string;
  status: ViewingStatus;
  image: string;
}

const viewingRequests: ViewingRequest[] = [
  {
    id: 1,
    propertyId: 1,
    title: 'Modern 2 Bedroom Apartment',
    location: 'Kotu, Kanifing',
    date: 'Saturday, 5 October',
    time: '10:30 AM',
    status: 'Confirmed',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    propertyId: 2,
    title: 'Spacious Family House',
    location: 'Serrekunda',
    date: 'Tuesday, 8 October',
    time: '3:00 PM',
    status: 'Pending',
    image:
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    propertyId: 3,
    title: 'Sea View Apartment',
    location: 'Kotu, Kanifing',
    date: 'Monday, 23 September',
    time: '11:00 AM',
    status: 'Completed',
    image:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    propertyId: 4,
    title: 'Cozy Studio Apartment',
    location: 'Kololi',
    date: 'Wednesday, 18 September',
    time: '2:00 PM',
    status: 'Cancelled',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  },
];

const ViewingRequests = () => {
  const upcomingRequests = viewingRequests.filter(
    (request) =>
      request.status === 'Confirmed' || request.status === 'Pending'
  );

  const pastRequests = viewingRequests.filter(
    (request) =>
      request.status === 'Completed' || request.status === 'Cancelled'
  );

  const getStatusClass = (status: ViewingStatus) => {
    switch (status) {
      case 'Confirmed':
        return 'status-confirmed';

      case 'Pending':
        return 'status-pending';

      case 'Completed':
        return 'status-completed';

      case 'Cancelled':
        return 'status-cancelled';

      default:
        return '';
    }
  };

  return (
    <div className="customer-page">
      <div className="customer-page-header">
        <div>
          <h1>Viewing Requests</h1>
          <p>
            Manage your property viewing appointments and requests.
          </p>
        </div>

        <Link to="/properties" className="customer-primary-btn">
          Find a Property
        </Link>
      </div>

      {/* Upcoming */}
      <section className="viewing-section">
        <div className="viewing-section-header">
          <div>
            <h2>Upcoming Viewings</h2>
            <p>Your scheduled and pending viewing appointments.</p>
          </div>

          <span className="viewing-section-count">
            {upcomingRequests.length}
          </span>
        </div>

        {upcomingRequests.length > 0 ? (
          <div className="viewing-list">
            {upcomingRequests.map((request) => (
              <article className="viewing-card" key={request.id}>
                <img
                  src={request.image}
                  alt={request.title}
                  className="viewing-card-image"
                />

                <div className="viewing-card-content">
                  <div className="viewing-card-top">
                    <div>
                      <h3>{request.title}</h3>

                      <p className="viewing-location">
                        <span>⌖</span>
                        {request.location}
                      </p>
                    </div>

                    <span
                      className={`viewing-status ${getStatusClass(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="viewing-details">
                    <div>
                      <span className="viewing-detail-label">
                        Date
                      </span>
                      <strong>{request.date}</strong>
                    </div>

                    <div>
                      <span className="viewing-detail-label">
                        Time
                      </span>
                      <strong>{request.time}</strong>
                    </div>
                  </div>

                  <div className="viewing-actions">
                    <Link
                      to={`/properties/${request.propertyId}`}
                      className="viewing-secondary-btn"
                    >
                      View Property
                    </Link>

                    {request.status === 'Pending' && (
                      <button
                        type="button"
                        className="viewing-danger-btn"
                      >
                        Cancel Request
                      </button>
                    )}

                    {request.status === 'Confirmed' && (
                      <button
                        type="button"
                        className="viewing-danger-btn"
                      >
                        Cancel Viewing
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">◷</div>
            <h2>No upcoming viewings</h2>
            <p>
              You don't have any scheduled property viewings.
            </p>

            <Link to="/properties" className="customer-primary-btn">
              Browse Properties
            </Link>
          </div>
        )}
      </section>

      {/* Past */}
      <section className="viewing-section">
        <div className="viewing-section-header">
          <div>
            <h2>Viewing History</h2>
            <p>Your completed and cancelled viewing requests.</p>
          </div>

          <span className="viewing-section-count">
            {pastRequests.length}
          </span>
        </div>

        {pastRequests.length > 0 ? (
          <div className="viewing-list">
            {pastRequests.map((request) => (
              <article
                className="viewing-card viewing-card-past"
                key={request.id}
              >
                <img
                  src={request.image}
                  alt={request.title}
                  className="viewing-card-image"
                />

                <div className="viewing-card-content">
                  <div className="viewing-card-top">
                    <div>
                      <h3>{request.title}</h3>

                      <p className="viewing-location">
                        <span>⌖</span>
                        {request.location}
                      </p>
                    </div>

                    <span
                      className={`viewing-status ${getStatusClass(
                        request.status
                      )}`}
                    >
                      {request.status}
                    </span>
                  </div>

                  <div className="viewing-details">
                    <div>
                      <span className="viewing-detail-label">
                        Date
                      </span>
                      <strong>{request.date}</strong>
                    </div>

                    <div>
                      <span className="viewing-detail-label">
                        Time
                      </span>
                      <strong>{request.time}</strong>
                    </div>
                  </div>

                  <div className="viewing-actions">
                    <Link
                      to={`/properties/${request.propertyId}`}
                      className="viewing-secondary-btn"
                    >
                      View Property
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">◷</div>
            <h2>No viewing history</h2>
            <p>Your previous viewing requests will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default ViewingRequests;