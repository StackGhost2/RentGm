import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProviderProperty } from '../../data/providerDatabase';
import { useDemoSession } from '../../data/demoSession';
import { useConversations } from '../../data/conversations';
import { fetchOwnedProperties } from '../../services/propertiesApi';
import { updateViewingRequest, useViewings } from '../../data/viewings';
import './Provider.css';

const ProviderDashboard = () => {
  const session = useDemoSession();
  const viewings = useViewings();
  const conversations = useConversations();
  const [properties, setProperties] = useState<ProviderProperty[]>([]);
  const [isLoadingProperties, setIsLoadingProperties] = useState(true);
  const [propertiesError, setPropertiesError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isUpdatingViewing, setIsUpdatingViewing] = useState<string | null>(null);
  useEffect(() => {
    let isCurrent = true;
    fetchOwnedProperties()
      .then((ownedProperties) => {
        if (isCurrent) setProperties(ownedProperties);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setPropertiesError(error instanceof Error ? error.message : 'Could not load your properties.');
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingProperties(false);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  const updateViewing = async (id: string, status: 'Confirmed' | 'Rejected') => {
    setIsUpdatingViewing(id);
    try {
      await updateViewingRequest(id, status);
      setActionError('');
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not save this viewing update.');
    } finally {
      setIsUpdatingViewing(null);
    }
  };
  const activeProperties = properties.filter((property) => property.status === 'Active').length;
  const pendingViewings = viewings.filter((request) => request.status === 'Pending').length;
  const unreadMessages = conversations.reduce((total, conversation) => total + conversation.unreadCount, 0);
  const recentProperties = properties.slice(0, 3);
  const recentViewings = viewings.slice(0, 3);
  const name = session?.name || 'Provider';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
      <main className="provider-main">

        {/* Header */}
        <header className="provider-header">
          <div>
            <p className="ui-eyebrow">Landlord dashboard</p>
            <h1>{greeting}, {name.split(' ')[0]}</h1>
            <p>
              Here's what's happening with your properties today.
            </p>
          </div>

        </header>
        {propertiesError && <p className="provider-action-error" role="alert">{propertiesError}</p>}
        {actionError && <p className="provider-action-error" role="alert">{actionError}</p>}

        {/* Stats */}
        <section className="provider-stats">

          <div className="provider-stat-card">
            <div className="provider-stat-icon"><Building2 size={22} aria-hidden="true" /></div>

            <div>
              <span>Total Properties</span>
              <strong>{properties.length}</strong>
              <small>All your listings</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon success"><CheckCircle2 size={22} aria-hidden="true" /></div>

            <div>
              <span>Active Listings</span>
              <strong>{activeProperties}</strong>
              <small>Currently available</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon warning"><CalendarClock size={22} aria-hidden="true" /></div>

            <div>
              <span>Pending Viewings</span>
              <strong>{pendingViewings}</strong>
              <small>Need your attention</small>
            </div>
          </div>

          <div className="provider-stat-card">
            <div className="provider-stat-icon"><MessageCircle size={22} aria-hidden="true" /></div>

            <div>
              <span>Unread Messages</span>
              <strong>{unreadMessages}</strong>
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
              <div className="provider-action-icon"><Plus size={22} aria-hidden="true" /></div>

              <div>
                <h3>Add Property</h3>
                <p>Create a new rental listing</p>
              </div>

              <ArrowRight size={18} aria-hidden="true" />
            </Link>

            <Link
              to="/provider/viewings"
              className="provider-action-card"
            >
              <div className="provider-action-icon"><CalendarClock size={22} aria-hidden="true" /></div>

              <div>
                <h3>View Requests</h3>
                <p>Manage viewing appointments</p>
              </div>

              <ArrowRight size={18} aria-hidden="true" />
            </Link>

            <Link
              to="/provider/messages"
              className="provider-action-card"
            >
              <div className="provider-action-icon"><MessageCircle size={22} aria-hidden="true" /></div>

              <div>
                <h3>Messages</h3>
                <p>Reply to property seekers</p>
              </div>

              <ArrowRight size={18} aria-hidden="true" />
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
              View all <ArrowRight size={16} aria-hidden="true" />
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

            {isLoadingProperties && <p className="provider-table-note" role="status">Loading your properties...</p>}
            {recentProperties.map((property) => (
              <div
                className="provider-property-row"
                key={property.id}
              >
                <div className="provider-property-info">

                  <img
                    src={property.images[0]}
                    alt={property.title}
                  />

                  <div>
                    <strong>{property.title}</strong>
                    <span>Property #{property.id}</span>
                  </div>

                </div>

                <span>{property.location}</span>

                <strong>D{property.price.toLocaleString('en-GM')}<small> /mo</small></strong>

                <span
                  className={`provider-status ${property.status.toLowerCase()}`}
                >
                  {property.status}
                </span>

                <Link
                  to={`/provider/properties/${property.id}/view`}
                  className="provider-view-btn"
                >
                  View
                </Link>
              </div>
            ))}

            {recentProperties.length === 0 && !isLoadingProperties && (
              <p className="provider-table-note">{propertiesError ? 'Your properties could not be loaded.' : 'You have not added a property yet.'}</p>
            )}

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
              View all <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <div className="provider-viewing-list">

            {recentViewings.map((request) => (
              <div
                className="provider-viewing-card"
                key={request.id}
              >

                <div className="provider-customer-avatar">
                  {request.initials ?? 'CU'}
                </div>

                <div className="provider-viewing-info">
                  <strong>{request.customer ?? 'Customer'}</strong>

                  <span>{request.property}</span>

                  <small>
                    {new Date(request.preferredAt).toLocaleString('en-GM', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </small>
                </div>

                <span
                  className={`provider-status ${request.status.toLowerCase()}`}
                >
                  {request.status}
                </span>

                {request.status === 'Pending' && (
                  <div className="provider-request-actions">
                    <button
                      className="provider-accept-btn"
                      disabled={isUpdatingViewing === request.id}
                      onClick={() => void updateViewing(request.id, 'Confirmed')}
                    >
                      {isUpdatingViewing === request.id ? 'Saving...' : 'Accept'}
                    </button>

                    <button
                      className="provider-reject-btn"
                      disabled={isUpdatingViewing === request.id}
                      onClick={() => void updateViewing(request.id, 'Rejected')}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {request.status === 'Confirmed' && (
                  <Link to="/provider/viewings" className="provider-details-btn">
                    Details
                  </Link>
                )}

              </div>
            ))}

            {recentViewings.length === 0 && <p className="provider-table-note">No viewing requests yet.</p>}

          </div>
        </section>

      </main>
  );
};

export default ProviderDashboard;