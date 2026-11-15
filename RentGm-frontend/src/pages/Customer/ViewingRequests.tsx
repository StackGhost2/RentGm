import { Link } from 'react-router-dom';
import { useState } from 'react';
import { updateViewingRequest, useViewings } from '../../data/viewings';
import type { ViewingStatus } from '../../services/viewingsApi';
import './CustomerPages.css';

const ViewingRequests = () => {
  const viewings = useViewings();
  const [actionError, setActionError] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const upcomingRequests = viewings.filter(
    (request) => request.status === 'Confirmed' || request.status === 'Pending'
  );
  const pastRequests = viewings.filter(
    (request) => ['Completed', 'Cancelled', 'Rejected'].includes(request.status)
  );

  const updateStatus = async (id: string, status: Exclude<ViewingStatus, 'Pending'>) => {
    setIsUpdating(id);
    try {
      await updateViewingRequest(id, status);
      setActionError('');
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not update this viewing request.');
    } finally {
      setIsUpdating(null);
    }
  };

  const getStatusClass = (status: string) => `status-${status.toLowerCase()}`;
  const renderRequest = (request: (typeof viewings)[number], past: boolean) => {
    const preferredAt = new Date(request.preferredAt);
    return (
      <article className={`viewing-card${past ? ' viewing-card-past' : ''}`} key={request.id}>
        <img
          src={request.image}
          alt={request.property}
          className="viewing-card-image"
        />
        <div className="viewing-card-content">
          <div className="viewing-card-top">
            <div>
              <h3>{request.property}</h3>
              <p className="viewing-location"><span>⌖</span>{request.location}</p>
            </div>
            <span className={`viewing-status ${getStatusClass(request.status)}`}>{request.status}</span>
          </div>
          <div className="viewing-details">
            <div><span className="viewing-detail-label">Date</span><strong>{preferredAt.toLocaleDateString('en-GM', { dateStyle: 'full' })}</strong></div>
            <div><span className="viewing-detail-label">Time</span><strong>{preferredAt.toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' })}</strong></div>
          </div>
          {request.message && <p>{request.message}</p>}
          <div className="viewing-actions">
            <Link to={`/customer/properties/${request.propertyId}`} className="viewing-secondary-btn">View Property</Link>
            {!past && (
              <button
                type="button"
                className="viewing-danger-btn"
                disabled={isUpdating === request.id}
                onClick={() => void updateStatus(request.id, 'Cancelled')}
              >
                {request.status === 'Pending' ? 'Cancel Request' : 'Cancel Viewing'}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="customer-page">
      <div className="customer-page-header">
        <div>
          <h1>Viewing Requests</h1>
          <p>Manage your property viewing appointments and requests.</p>
        </div>
        <Link to="/customer/properties" className="customer-primary-btn">Find a Property</Link>
      </div>
      {actionError && <p role="alert" className="customer-action-error">{actionError}</p>}

      <section className="viewing-section">
        <div className="viewing-section-header">
          <div><h2>Upcoming Viewings</h2><p>Your scheduled and pending viewing appointments.</p></div>
          <span className="viewing-section-count">{upcomingRequests.length}</span>
        </div>
        {upcomingRequests.length ? (
          <div className="viewing-list">{upcomingRequests.map((request) => renderRequest(request, false))}</div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">◷</div>
            <h2>No upcoming viewings</h2>
            <p>You don't have any scheduled property viewings.</p>
            <Link to="/customer/properties" className="customer-primary-btn">Browse Properties</Link>
          </div>
        )}
      </section>

      <section className="viewing-section">
        <div className="viewing-section-header">
          <div><h2>Viewing History</h2><p>Your completed, rejected, and cancelled requests.</p></div>
          <span className="viewing-section-count">{pastRequests.length}</span>
        </div>
        {pastRequests.length ? (
          <div className="viewing-list">{pastRequests.map((request) => renderRequest(request, true))}</div>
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
