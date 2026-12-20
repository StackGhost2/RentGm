import { useEffect, useMemo, useState } from 'react';
import { Building2, CircleCheck, CircleX, Clock, Search, X } from 'lucide-react';
import { formatAdminDate } from './adminFormat';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  type AdminProperty,
  type PropertyStatus,
} from '../../data/adminDatabase';
import {
  fetchAdminProperties,
  updateAdminPropertyStatus,
} from '../../services/adminPropertiesApi';

/*
  AdminProperties page
  -------------------
  This page lets the admin review property listings, filter them by status,
  and approve, reject, or deactivate listings before they go live.
*/

const formatPrice = (price: number) =>
  `D ${price.toLocaleString('en-GM')}`;

const AdminProperties = () => {
  const [properties, setProperties] = useState<AdminProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [actionError, setActionError] = useState('');
  const [updatingPropertyId, setUpdatingPropertyId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedProperty, setSelectedProperty] =
    useState<AdminProperty | null>(null);

  useEffect(() => {
    let isCurrent = true;
    fetchAdminProperties()
      .then((adminProperties) => {
        if (isCurrent) setProperties(adminProperties);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setLoadError(error instanceof Error ? error.message : 'Could not load property listings.');
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [loadAttempt]);

  // Keep search and status filters local to the already-scoped admin API result.
  const filteredProperties = useMemo(() => {
    const query = search.trim().toLowerCase();

    return properties.filter((property) => {
      const matchesSearch =
        property.title.toLowerCase().includes(query) ||
        property.location.toLowerCase().includes(query) ||
        property.owner.toLowerCase().includes(query) ||
        property.ownerEmail.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'All' || property.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, statusFilter]);

  // Summary metrics for the dashboard overview cards.
  const counts = {
    total: properties.length,
    pending: properties.filter((p) => p.status === 'Pending').length,
    active: properties.filter((p) => p.status === 'Active').length,
    rejected: properties.filter((p) => p.status === 'Rejected').length,
  };

  // Persist status changes through the admin-only API before updating the UI.
  const updateStatus = async (
    propertyId: number,
    status: Extract<PropertyStatus, 'Active' | 'Rejected' | 'Inactive'>,
  ): Promise<void> => {
    setUpdatingPropertyId(propertyId);
    setActionError('');
    try {
      const updatedProperty = await updateAdminPropertyStatus(propertyId, status);
      setProperties((current) => current.map((property) =>
        property.id === propertyId ? updatedProperty : property
      ));
      setSelectedProperty((current) =>
        current?.id === propertyId ? updatedProperty : current
      );
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not update this listing.');
    } finally {
      setUpdatingPropertyId(null);
    }
  };

  const handleApprove = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Approve "${property.title}" and publish it on RentGM?`,
      )
    ) {
      return;
    }

    void updateStatus(property.id, 'Active');
  };

  const handleReject = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Reject "${property.title}"? It will not be published.`,
      )
    ) {
      return;
    }

    void updateStatus(property.id, 'Rejected');
  };

  const handleDeactivate = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Deactivate "${property.title}"? It will no longer be active.`,
      )
    ) {
      return;
    }

    void updateStatus(property.id, 'Inactive');
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
  };

  return (
    <AdminLayout>

        {/* Property summary cards and listing table are grouped into this content section. */}
        <section>
          <header className="admin-page-header">
            <div>
              <span className="ui-eyebrow">Moderation</span>
              <h1>Property listings</h1>
              <p>Review new listings and manage the properties published on RentGM.</p>
            </div>
          </header>

          <div className="admin-property-stats">
            <div className="admin-property-stat">
              <span className="admin-stat-icon blue"><Building2 size={22} aria-hidden="true" /></span>
              <div>
                <p>Total Properties</p>
                <strong>{counts.total}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon orange"><Clock size={22} aria-hidden="true" /></span>
              <div>
                <p>Pending Review</p>
                <strong>{counts.pending}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon green"><CircleCheck size={22} aria-hidden="true" /></span>
              <div>
                <p>Active Listings</p>
                <strong>{counts.active}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon red"><CircleX size={22} aria-hidden="true" /></span>
              <div>
                <p>Rejected Listings</p>
                <strong>{counts.rejected}</strong>
              </div>
            </div>
          </div>

          <section className="admin-properties-panel">
            <div className="admin-properties-panel-heading">
              <div>
                <h3>All Properties</h3>
                <p>Search, review and update property listings.</p>
              </div>
              <span className="admin-properties-total">
                {filteredProperties.length} result
                {filteredProperties.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="admin-property-filters">
              <div className="admin-property-search">
                <Search size={17} aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search title, location or owner..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                aria-label="Filter properties by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Active">Active</option>
                <option value="Rejected">Rejected</option>
                <option value="Inactive">Inactive</option>
                <option value="Rented">Rented</option>
              </select>

              <button
                type="button"
                className="admin-property-reset"
                onClick={resetFilters}
              >
                Reset
              </button>
            </div>

            <div className="admin-properties-table-wrap">
              {loadError && (
                <div className="admin-properties-empty" role="alert">
                  <strong>Could not load property listings</strong>
                  <p>{loadError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsLoading(true);
                      setLoadError('');
                      setLoadAttempt((attempt) => attempt + 1);
                    }}
                  >
                    Try again
                  </button>
                </div>
              )}
              {actionError && <p className="admin-property-demo-note" role="alert">{actionError}</p>}
              {isLoading && <p className="admin-loading" role="status">Loading property listings…</p>}
              <table className="admin-properties-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Owner / Agent</th>
                    <th>Monthly Rent</th>
                    <th>Date Submitted</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {!isLoading && !loadError && filteredProperties.map((property) => (
                    <tr key={property.id}>
                      <td>
                        <div className="admin-property-name">
                          {property.images.length > 0 ? (
                            <img
                              className="admin-property-thumbnail"
                              src={property.images[0]}
                              alt={`${property.title} property`}
                              loading="lazy"
                            />
                          ) : (
                            <div className="admin-property-placeholder">
                              <Building2 size={20} aria-hidden="true" />
                            </div>
                          )}
                          <div>
                            <strong>{property.title}</strong>
                            <span>{property.location}</span>
                            <small>
                              {property.bedrooms} bed ·{' '}
                              {property.bathrooms} bath · {property.type}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-property-owner">
                          <strong>{property.owner}</strong>
                          <span>{property.ownerEmail}</span>
                        </div>
                      </td>

                      <td className="admin-property-price">
                        {formatPrice(property.price)}
                        <span>/ month</span>
                      </td>

                      <td>{formatAdminDate(property.submitted)}</td>

                      <td>
                        <span
                          className={`admin-property-status status-${property.status.toLowerCase()}`}
                        >
                          {property.status}
                        </span>
                      </td>

                      <td>
                        <div className="admin-property-actions">
                          <button
                            type="button"
                            className="admin-property-view"
                            onClick={() => setSelectedProperty(property)}
                          >
                            View
                          </button>

                          {property.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                className="admin-property-approve"
                                disabled={updatingPropertyId === property.id}
                                onClick={() => handleApprove(property)}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="admin-property-reject"
                                disabled={updatingPropertyId === property.id}
                                onClick={() => handleReject(property)}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {property.status === 'Active' && (
                            <button
                              type="button"
                              className="admin-property-reject"
                              disabled={updatingPropertyId === property.id}
                              onClick={() => handleDeactivate(property)}
                            >
                              Deactivate
                            </button>
                          )}

                          {property.status === 'Inactive' && (
                            <button
                              type="button"
                              className="admin-property-approve"
                              disabled={updatingPropertyId === property.id}
                              onClick={() => handleApprove(property)}
                            >
                              Reactivate
                            </button>
                          )}

                          {property.status === 'Rejected' && (
                            <button
                              type="button"
                              className="admin-property-approve"
                              disabled={updatingPropertyId === property.id}
                              onClick={() => handleApprove(property)}
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {!isLoading && !loadError && filteredProperties.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="admin-properties-empty">
                          <strong>No properties found</strong>
                          <p>
                            Try changing your search terms or filters.
                          </p>
                          <button
                            type="button"
                            onClick={resetFilters}
                          >
                            Clear filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="admin-property-demo-note">
            Approving a listing publishes it to renters straight away. Rejected and deactivated listings are hidden from the public site.
          </p>
        </section>

      {selectedProperty && (
        <div
          className="admin-property-modal-overlay"
          onClick={() => setSelectedProperty(null)}
        >
          <section
            className="admin-property-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-property-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-property-modal-header">
              <div>
                <span className="admin-modal-eyebrow">
                  PROPERTY DETAILS
                </span>
                <h2 id="admin-property-modal-title">
                  {selectedProperty.title}
                </h2>
              </div>
              <button
                type="button"
                className="admin-property-modal-close"
                aria-label="Close property details"
                onClick={() => setSelectedProperty(null)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="admin-property-modal-body">
              {selectedProperty.images.length > 0 ? (
                <div className="admin-property-modal-gallery">
                  {selectedProperty.images.map((image, index) => (
                    <img
                      key={`${selectedProperty.id}-${image}-${index}`}
                      src={image}
                      alt={`${selectedProperty.title} photo ${index + 1}`}
                      loading={index === 0 ? 'eager' : 'lazy'}
                    />
                  ))}
                </div>
              ) : (
                <div className="admin-property-modal-banner">
                  <Building2 size={28} aria-hidden="true" />
                  <span>No property photos available</span>
                </div>
              )}

              <div className="admin-property-modal-tags">
                <span
                  className={`admin-property-status status-${selectedProperty.status.toLowerCase()}`}
                >
                  {selectedProperty.status}
                </span>
                <span>{selectedProperty.type}</span>
              </div>

              <h3 className="admin-property-modal-price">
                {formatPrice(selectedProperty.price)}
                <span> / month</span>
              </h3>

              <p className="admin-property-modal-location">
                {selectedProperty.location}
              </p>

              <div className="admin-property-modal-specs">
                <div>
                  <strong>{selectedProperty.bedrooms}</strong>
                  <span>Bedrooms</span>
                </div>
                <div>
                  <strong>{selectedProperty.bathrooms}</strong>
                  <span>Bathrooms</span>
                </div>
                <div>
                  <strong>{selectedProperty.type}</strong>
                  <span>Property type</span>
                </div>
              </div>

              <div className="admin-property-modal-section">
                <h4>Description</h4>
                <p>{selectedProperty.description}</p>
              </div>

              <div className="admin-property-modal-section">
                <h4>Submitted by</h4>
                <p>
                  <strong>{selectedProperty.owner}</strong>
                  <br />
                  {selectedProperty.ownerEmail}
                </p>
                <p>Submitted: {formatAdminDate(selectedProperty.submitted)}</p>
              </div>
            </div>

            <div className="admin-property-modal-footer">
              <button
                type="button"
                className="admin-property-modal-secondary"
                onClick={() => setSelectedProperty(null)}
              >
                Close
              </button>

              {selectedProperty.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    className="admin-property-reject"
                    disabled={updatingPropertyId === selectedProperty.id}
                    onClick={() => handleReject(selectedProperty)}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="admin-property-approve"
                    disabled={updatingPropertyId === selectedProperty.id}
                    onClick={() => handleApprove(selectedProperty)}
                  >
                    Approve Listing
                  </button>
                </>
              )}

              {selectedProperty.status === 'Active' && (
                <button
                  type="button"
                  className="admin-property-reject"
                  disabled={updatingPropertyId === selectedProperty.id}
                  onClick={() => handleDeactivate(selectedProperty)}
                >
                  Deactivate Listing
                </button>
              )}

              {(selectedProperty.status === 'Inactive' ||
                selectedProperty.status === 'Rejected') && (
                <button
                  type="button"
                  className="admin-property-approve"
                  disabled={updatingPropertyId === selectedProperty.id}
                  onClick={() => handleApprove(selectedProperty)}
                >
                  Approve / Reactivate
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProperties;