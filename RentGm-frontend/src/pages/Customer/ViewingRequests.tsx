import { Link } from 'react-router-dom';
import { CalendarDays, Clock3, History, MapPin, Search } from 'lucide-react';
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

  const getStatusClass = (status: string) =>
    status === 'Confirmed' || status === 'Completed'
      ? 'customer-pill--success'
      : status === 'Pending'
        ? 'customer-pill--warning'
        : 'customer-pill--danger';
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
              <p className="viewing-location"><MapPin size={15} aria-hidden="true" />{request.location}</p>
            </div>
            <span className={`customer-pill ${getStatusClass(request.status)}`}>{request.status}</span>
          </div>
          <div className="viewing-when">
            <div><CalendarDays size={16} aria-hidden="true" /><span className="sr-only">Date: </span>{preferredAt.toLocaleDateString('en-GM', { dateStyle: 'full' })}</div>
            <div><Clock3 size={16} aria-hidden="true" /><span className="sr-only">Time: </span>{preferredAt.toLocaleTimeString('en-GM', { hour: 'numeric', minute: '2-digit' })}</div>
          </div>
          {request.message && <p className="viewing-message">“{request.message}”</p>}
          <div className="viewing-actions">
            <Link to={`/customer/properties/${request.propertyId}`} className="ui-btn ui-btn--ghost">View property</Link>
            {!past && (
              <button
                type="button"
                className="ui-btn viewing-danger-btn"
                disabled={isUpdating === request.id}
                onClick={() => void updateStatus(request.id, 'Cancelled')}
              >
                {request.status === 'Pending' ? 'Cancel request' : 'Cancel viewing'}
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
          <h1>Viewing requests</h1>
          <p>Track your upcoming property visits and past requests.</p>
        </div>
        <Link to="/customer/properties" className="ui-btn ui-btn--primary"><Search size={17} aria-hidden="true" />Find a property</Link>
      </div>
      {actionError && <p role="alert" className="customer-action-error">{actionError}</p>}

      <section className="viewing-section">
        <div className="viewing-section-header">
          <div><h2>Upcoming</h2><p>Confirmed visits and requests awaiting the owner's reply.</p></div>
          <span className="viewing-section-count">{upcomingRequests.length}</span>
        </div>
        {upcomingRequests.length ? (
          <div className="viewing-list">{upcomingRequests.map((request) => renderRequest(request, false))}</div>
        ) : (
          <div className="customer-empty">
            <span className="customer-empty-icon"><CalendarDays size={24} aria-hidden="true" /></span>
            <h2>No upcoming viewings</h2>
            <p>Request a viewing from any listing and it will show up here.</p>
            <Link to="/customer/properties" className="ui-btn ui-btn--primary">Browse rentals</Link>
          </div>
        )}
      </section>

      <section className="viewing-section">
        <div className="viewing-section-header">
          <div><h2>History</h2><p>Completed, declined and cancelled requests.</p></div>
          <span className="viewing-section-count">{pastRequests.length}</span>
        </div>
        {pastRequests.length ? (
          <div className="viewing-list">{pastRequests.map((request) => renderRequest(request, true))}</div>
        ) : (
          <div className="customer-empty customer-empty--compact">
            <span className="customer-empty-icon"><History size={22} aria-hidden="true" /></span>
            <h2>No viewing history</h2>
            <p>Your previous viewing requests will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default ViewingRequests;
