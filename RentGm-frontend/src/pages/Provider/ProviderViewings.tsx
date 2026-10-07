import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Provider.css';

type ViewingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Rejected'
  | 'Cancelled';

interface ViewingRequest {
  id: number;
  customer: string;
  initials: string;
  phone: string;
  property: string;
  propertyId: number;
  date: string;
  time: string;
  message: string;
  status: ViewingStatus;
}

const initialRequests: ViewingRequest[] = [
  {
    id: 1,
    customer: 'Fatou Jallow',
    initials: 'FJ',
    phone: '+220 777 1234',
    property: 'Modern 2 Bedroom Apartment',
    propertyId: 1,
    date: 'October 7, 2026',
    time: '10:30 AM',
    message:
      'I am interested in the apartment and would like to view it before making a decision.',
    status: 'Pending',
  },
  {
    id: 2,
    customer: 'Ousman Touray',
    initials: 'OT',
    phone: '+220 765 4321',
    property: 'Spacious Family House',
    propertyId: 2,
    date: 'October 8, 2026',
    time: '2:00 PM',
    message:
      'I would like to see the house with my family.',
    status: 'Pending',
  },
  {
    id: 3,
    customer: 'Mariama Bah',
    initials: 'MB',
    phone: '+220 712 9876',
    property: 'Sea View Apartment',
    propertyId: 3,
    date: 'October 5, 2026',
    time: '4:00 PM',
    message:
      'Looking forward to viewing the apartment.',
    status: 'Confirmed',
  },
  {
    id: 4,
    customer: 'Lamin Sanyang',
    initials: 'LS',
    phone: '+220 701 4567',
    property: 'Modern 2 Bedroom Apartment',
    propertyId: 1,
    date: 'September 28, 2026',
    time: '11:00 AM',
    message:
      'Thank you for arranging the viewing.',
    status: 'Completed',
  },
  {
    id: 5,
    customer: 'Awa Ceesay',
    initials: 'AC',
    phone: '+220 776 8899',
    property: 'Spacious Family House',
    propertyId: 2,
    date: 'September 25, 2026',
    time: '3:30 PM',
    message:
      'Unfortunately I will not be able to attend.',
    status: 'Cancelled',
  },
  {
    id: 6,
    customer: 'Ebrima Conteh',
    initials: 'EC',
    phone: '+220 755 3344',
    property: 'Sea View Apartment',
    propertyId: 3,
    date: 'September 22, 2026',
    time: '10:00 AM',
    message:
      'I am interested in this property.',
    status: 'Rejected',
  },
];

const ProviderViewings = () => {
  const [requests, setRequests] =
    useState<ViewingRequest[]>(initialRequests);

  const [activeFilter, setActiveFilter] = useState('All');

  const [selectedRequest, setSelectedRequest] =
    useState<ViewingRequest | null>(null);

  const handleAccept = (id: number) => {
    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === id
          ? { ...request, status: 'Confirmed' }
          : request
      )
    );
  };

  const handleReject = (id: number) => {
    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === id
          ? { ...request, status: 'Rejected' }
          : request
      )
    );
  };

  const handleComplete = (id: number) => {
    setRequests((currentRequests) =>
      currentRequests.map((request) =>
        request.id === id
          ? { ...request, status: 'Completed' }
          : request
      )
    );
  };

  const filteredRequests =
    activeFilter === 'All'
      ? requests
      : requests.filter(
          (request) => request.status === activeFilter
        );

  const pendingCount = requests.filter(
    (request) => request.status === 'Pending'
  ).length;

  const confirmedCount = requests.filter(
    (request) => request.status === 'Confirmed'
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === 'Completed'
  ).length;

  return (
    <div className="provider-page">

      {/* Header */}
      <header className="provider-page-header">

        <div>
          <p className="provider-breadcrumb">
            Dashboard / Viewing Requests
          </p>

          <h1>Viewing Requests</h1>

          <p>
            Manage property viewing requests from potential tenants.
          </p>
        </div>

      </header>

      {/* Statistics */}
      <div className="provider-property-summary">

        <div>
          <span>Total Requests</span>
          <strong>{requests.length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </div>

        <div>
          <span>Confirmed</span>
          <strong>{confirmedCount}</strong>
        </div>

        <div>
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </div>

      </div>

      {/* Main */}
      <section className="provider-properties-container">

        {/* Filters */}
        <div className="provider-viewing-filters">

          {[
            'All',
            'Pending',
            'Confirmed',
            'Completed',
            'Rejected',
            'Cancelled',
          ].map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter
                  ? 'active'
                  : ''
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}

              {filter !== 'All' && (
                <span>
                  {
                    requests.filter(
                      (request) =>
                        request.status === filter
                    ).length
                  }
                </span>
              )}
            </button>
          ))}

        </div>

        {/* Requests */}
        <div className="provider-viewing-requests">

          {filteredRequests.map((request) => (
            <article
              className="provider-viewing-request"
              key={request.id}
            >

              {/* Customer */}
              <div className="provider-request-customer">

                <div className="provider-customer-avatar large">
                  {request.initials}
                </div>

                <div>
                  <h3>{request.customer}</h3>

                  <p>{request.phone}</p>
                </div>

              </div>

              {/* Property */}
              <div className="provider-request-property">

                <span className="provider-request-label">
                  Property
                </span>

                <strong>{request.property}</strong>

                <Link
                  to={`/properties/${request.propertyId}`}
                >
                  View Property
                </Link>

              </div>

              {/* Date */}
              <div className="provider-request-date">

                <span className="provider-request-label">
                  Requested Viewing
                </span>

                <strong>{request.date}</strong>

                <span>{request.time}</span>

              </div>

              {/* Status */}
              <div className="provider-request-status">

                <span className="provider-request-label">
                  Status
                </span>

                <span
                  className={`provider-status ${request.status.toLowerCase()}`}
                >
                  {request.status}
                </span>

              </div>

              {/* Actions */}
              <div className="provider-viewing-actions">

                {request.status === 'Pending' && (
                  <>
                    <button
                      className="provider-accept-btn"
                      onClick={() =>
                        handleAccept(request.id)
                      }
                    >
                      Accept
                    </button>

                    <button
                      className="provider-reject-btn"
                      onClick={() =>
                        handleReject(request.id)
                      }
                    >
                      Reject
                    </button>
                  </>
                )}

                {request.status === 'Confirmed' && (
                  <button
                    className="provider-details-btn"
                    onClick={() =>
                      handleComplete(request.id)
                    }
                  >
                    Mark Completed
                  </button>
                )}

                <button
                  className="provider-view-request-btn"
                  onClick={() =>
                    setSelectedRequest(request)
                  }
                >
                  Details
                </button>

              </div>

            </article>
          ))}

          {filteredRequests.length === 0 && (
            <div className="provider-empty-state">
              <div>◷</div>

              <h3>No viewing requests</h3>

              <p>
                There are no requests in this category.
              </p>
            </div>
          )}

        </div>

      </section>

      {/* Details Modal */}
      {selectedRequest && (
        <div
          className="provider-modal-overlay"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="provider-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              className="provider-modal-close"
              onClick={() =>
                setSelectedRequest(null)
              }
            >
              ×
            </button>

            <div className="provider-modal-header">
              <div className="provider-customer-avatar large">
                {selectedRequest.initials}
              </div>

              <div>
                <h2>{selectedRequest.customer}</h2>
                <p>
                  Viewing Request #{selectedRequest.id}
                </p>
              </div>
            </div>

            <div className="provider-modal-details">

              <div>
                <span>Property</span>
                <strong>
                  {selectedRequest.property}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>
                  {selectedRequest.date}
                </strong>
              </div>

              <div>
                <span>Time</span>
                <strong>
                  {selectedRequest.time}
                </strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>
                  {selectedRequest.phone}
                </strong>
              </div>

              <div className="full">
                <span>Message</span>
                <p>
                  {selectedRequest.message}
                </p>
              </div>

            </div>

            {selectedRequest.status === 'Pending' && (
              <div className="provider-modal-actions">

                <button
                  className="provider-reject-btn"
                  onClick={() => {
                    handleReject(selectedRequest.id);
                    setSelectedRequest(null);
                  }}
                >
                  Reject Request
                </button>

                <button
                  className="provider-accept-btn"
                  onClick={() => {
                    handleAccept(selectedRequest.id);
                    setSelectedRequest(null);
                  }}
                >
                  Accept Request
                </button>

              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default ProviderViewings;