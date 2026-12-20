import {
  CalendarClock,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { updateViewingRequest, useViewings } from '../../data/viewings';
import type { ViewingStatus } from '../../services/viewingsApi';
import './Provider.css';

const ProviderViewings = () => {
  const requests = useViewings();
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const selectedRequest = requests.find((request) => request.id === selectedRequestId) ?? null;
  const selectedPreferredAt = selectedRequest ? new Date(selectedRequest.preferredAt) : null;

  const updateViewing = async (id: string, status: Exclude<ViewingStatus, 'Pending'>) => {
    setIsUpdating(id);
    try {
      await updateViewingRequest(id, status);
      setActionError('');
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not save this viewing update.');
    } finally {
      setIsUpdating(null);
    }
  };
  const handleAccept = (id: string) => updateViewing(id, 'Confirmed');
  const handleReject = (id: string) => updateViewing(id, 'Rejected');
  const handleComplete = (id: string) => updateViewing(id, 'Completed');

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
    <main className="provider-main">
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
        {actionError && <p className="provider-action-error" role="alert">{actionError}</p>}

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

          {filteredRequests.map((request) => {
            const preferredAt = new Date(request.preferredAt);
            return (
            <article
              className="provider-viewing-request"
              key={request.id}
            >

              {/* Customer */}
              <div className="provider-request-customer">

                <div className="provider-customer-avatar large">
                  {request.initials ?? 'CU'}
                </div>

                <div>
                  <h3>{request.customer ?? 'Customer'}</h3>

                  <p>{request.phone ?? ''}</p>
                </div>

              </div>

              {/* Property */}
              <div className="provider-request-property">

                <span className="provider-request-label">
                  Property
                </span>

                <strong>{request.property}</strong>

                <Link
                  to={`/provider/properties/${request.propertyId}/view`}
                >
                  View Property
                </Link>

              </div>

              {/* Date */}
              <div className="provider-request-date">

                <span className="provider-request-label">
                  Requested Viewing
                </span>

                <strong>{preferredAt.toLocaleDateString('en-GM', { dateStyle: 'full' })}</strong>

                <span>{preferredAt.toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' })}</span>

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
                      disabled={isUpdating === request.id}
                      onClick={() =>
                        void handleAccept(request.id)
                      }
                    >
                      Accept
                    </button>

                    <button
                      className="provider-reject-btn"
                      disabled={isUpdating === request.id}
                      onClick={() =>
                        void handleReject(request.id)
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
                    setSelectedRequestId(request.id)
                  }
                >
                  Details
                </button>

              </div>

            </article>
            );
          })}

          {filteredRequests.length === 0 && (
            <div className="provider-empty-state">
              <div><CalendarClock size={32} aria-hidden="true" /></div>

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
          onClick={() => setSelectedRequestId(null)}
        >
          <div
            className="provider-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              type="button"
              className="provider-modal-close"
              aria-label="Close details"
              onClick={() =>
                setSelectedRequestId(null)
              }
            >
              <X size={20} aria-hidden="true" />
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
                  {selectedPreferredAt?.toLocaleDateString('en-GM', { dateStyle: 'full' })}
                </strong>
              </div>

              <div>
                <span>Time</span>
                <strong>
                  {selectedPreferredAt?.toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' })}
                </strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>
                  {selectedRequest.phone ?? ''}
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
                    void handleReject(selectedRequest.id);
                    setSelectedRequestId(null);
                  }}
                >
                  Reject Request
                </button>

                <button
                  className="provider-accept-btn"
                  onClick={() => {
                    void handleAccept(selectedRequest.id);
                    setSelectedRequestId(null);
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
    </main>
  );
};

export default ProviderViewings;