import { useMemo, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  type AdminProperty,
  type PropertyStatus,
} from '../../data/adminDatabase';
import { updateProviderDatabase, useProviderDatabase } from '../../data/providerDatabase';

/*
  AdminProperties page
  -------------------
  This page lets the admin review property listings, filter them by status,
  and approve, reject, or deactivate listings before they go live.
*/

const formatPrice = (price: number) =>
  `D ${price.toLocaleString('en-GM')}`;

const AdminProperties = () => {
  const providerDatabase = useProviderDatabase();
  const properties: AdminProperty[] = providerDatabase.properties.map((property) => ({
    id: property.id,
    title: property.title,
    location: property.location,
    type: property.type,
    price: property.price,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    owner: providerDatabase.profile.fullName,
    ownerEmail: providerDatabase.profile.email,
    submitted: 'Oct 21, 2026',
    status: property.status,
    description: property.description,
  }));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedProperty, setSelectedProperty] =
    useState<AdminProperty | null>(null);

  // Filter published or pending listings by search text and current status selection.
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

  // Applies a new approval state to a listing and refreshes the selected detail view.
  const updateStatus = (
    propertyId: number,
    status: PropertyStatus,
  ) => {
    updateProviderDatabase((database) => ({
      ...database,
      properties: database.properties.map((property) =>
        property.id === propertyId ? { ...property, status } : property,
      ),
    }));

    setSelectedProperty((current) =>
      current?.id === propertyId
        ? { ...current, status }
        : current,
    );
  };

  const handleApprove = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Approve "${property.title}" and publish it on RentGM?`,
      )
    ) {
      return;
    }

    updateStatus(property.id, 'Active');
  };

  const handleReject = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Reject "${property.title}"? It will not be published.`,
      )
    ) {
      return;
    }

    updateStatus(property.id, 'Rejected');
  };

  const handleDeactivate = (property: AdminProperty) => {
    if (
      !window.confirm(
        `Deactivate "${property.title}"? It will no longer be active.`,
      )
    ) {
      return;
    }

    updateStatus(property.id, 'Inactive');
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
  };

  return (
    <AdminLayout>

        {/* Property summary cards and listing table are grouped into this content section. */}
        <section>
          <div className="admin-page-heading">
            <div>
              <h2>Property Listings</h2>
              <p>
                Review listings and manage the properties published on
                RentGM.
              </p>
            </div>
          </div>

          <div className="admin-property-stats">
            <div className="admin-property-stat">
              <span className="admin-stat-icon">⌂</span>
              <div>
                <p>Total Properties</p>
                <strong>{counts.total}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon pending">◷</span>
              <div>
                <p>Pending Review</p>
                <strong>{counts.pending}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon active">✓</span>
              <div>
                <p>Active Listings</p>
                <strong>{counts.active}</strong>
              </div>
            </div>

            <div className="admin-property-stat">
              <span className="admin-stat-icon rejected">!</span>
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
                <span>⌕</span>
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
                  {filteredProperties.map((property) => (
                    <tr key={property.id}>
                      <td>
                        <div className="admin-property-name">
                          <div className="admin-property-placeholder">
                            {property.type === 'Studio' ? 'S' : '⌂'}
                          </div>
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

                      <td>{property.submitted}</td>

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
                                onClick={() => handleApprove(property)}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="admin-property-reject"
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
                              onClick={() => handleDeactivate(property)}
                            >
                              Deactivate
                            </button>
                          )}

                          {property.status === 'Inactive' && (
                            <button
                              type="button"
                              className="admin-property-approve"
                              onClick={() => handleApprove(property)}
                            >
                              Reactivate
                            </button>
                          )}

                          {property.status === 'Rejected' && (
                            <button
                              type="button"
                              className="admin-property-approve"
                              onClick={() => handleApprove(property)}
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredProperties.length === 0 && (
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
            Property updates are saved in this browser only. They are
            not shared with other devices or sent to a server.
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
                ×
              </button>
            </div>

            <div className="admin-property-modal-body">
              <div className="admin-property-modal-banner">⌂</div>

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
                <p>Submitted: {selectedProperty.submitted}</p>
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
                    onClick={() => handleReject(selectedProperty)}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="admin-property-approve"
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