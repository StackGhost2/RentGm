import {
  Bath,
  BedDouble,
  Building2,
  Plus,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { ProviderProperty } from '../../data/providerDatabase';
import {
  deleteOwnedProperty,
  fetchOwnedProperties,
  updateOwnedPropertyStatus,
} from '../../services/propertiesApi';
import { submitPropertyVerification } from '../../services/adminApi';
import './Provider.css';

const ProviderProperties = () => {
  const [properties, setProperties] = useState<ProviderProperty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [actionError, setActionError] = useState('');
  const [verificationPropertyId, setVerificationPropertyId] = useState<number | null>(null);
  const [verificationDocuments, setVerificationDocuments] = useState('');
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    fetchOwnedProperties()
      .then((ownedProperties) => {
        if (isCurrent) setProperties(ownedProperties);
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setActionError(error instanceof Error ? error.message : 'Could not load your properties.');
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });
    return () => {
      isCurrent = false;
    };
  }, []);

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.title.toLowerCase().includes(search.toLowerCase()) ||
      property.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      property.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDeactivate = async (propertyId: number, propertyName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${propertyName}"?`
    );

    if (confirmed) {
      try {
        const updated = await updateOwnedPropertyStatus(propertyId, 'Inactive');
        setProperties((current) => current.map((property) =>
          property.id === propertyId ? updated : property
        ));
        setActionError('');
      } catch (error: unknown) {
        setActionError(error instanceof Error ? error.message : 'Could not deactivate this property.');
      }
    }
  };

  const handleReactivate = async (propertyId: number) => {
    try {
      const updated = await updateOwnedPropertyStatus(propertyId, 'Pending');
      setProperties((current) => current.map((property) =>
        property.id === propertyId ? updated : property
      ));
      setActionError('');
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not resubmit this property.');
    }
  };

  const handleDelete = async (propertyId: number, propertyName: string) => {
    const confirmed = window.confirm(
      `Remove "${propertyName}" from your property list? Its listing history will be retained.`
    );

    if (confirmed) {
      try {
        await deleteOwnedProperty(propertyId);
        setProperties((current) => current.filter((property) => property.id !== propertyId));
        setActionError('');
      } catch (error: unknown) {
        setActionError(error instanceof Error ? error.message : 'Could not remove this property.');
      }
    }
  };

  const handleSubmitVerification = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (verificationPropertyId === null || isSubmittingVerification) return;
    const documents = verificationDocuments.split(',').map((item) => item.trim()).filter(Boolean);
    if (documents.length === 0) {
      setActionError('Add at least one document label.');
      return;
    }
    setIsSubmittingVerification(true);
    try {
      await submitPropertyVerification(verificationPropertyId, documents);
      setActionError('Verification request submitted. Documents are labels only; uploads are not supported yet.');
      setVerificationPropertyId(null);
      setVerificationDocuments('');
    } catch (error: unknown) {
      setActionError(error instanceof Error ? error.message : 'Could not submit verification.');
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  return (
    <main className="provider-main">
    <div className="provider-page">

      {/* Header */}
      <header className="provider-page-header">
        <div>
          <p className="provider-breadcrumb">
            Dashboard / My Properties
          </p>

          <h1>My Properties</h1>

          <p>
            Manage your rental properties and listings.
          </p>
        </div>

        <Link
          to="/provider/properties/add"
          className="provider-primary-btn"
        >
          <Plus size={18} aria-hidden="true" />
          Add property
        </Link>
      </header>

      {/* Summary */}
      <div className="provider-property-summary">

        <div>
          <span>Total Properties</span>
          <strong>{properties.length}</strong>
        </div>

        <div>
          <span>Active</span>
          <strong>{properties.filter((property) => property.status === 'Active').length}</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>{properties.filter((property) => property.status === 'Pending').length}</strong>
        </div>

        <div>
          <span>Rented</span>
          <strong>{properties.filter((property) => property.status === 'Rented').length}</strong>
        </div>

      </div>

      {/* Filters */}
      <section className="provider-properties-container">
        {actionError && <p className="provider-action-error" role="alert">{actionError}</p>}

        <div className="provider-property-toolbar">

          <div className="provider-search">
            <Search size={18} aria-hidden="true" />

            <input
              type="text"
              placeholder="Search properties..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Properties</option>
            <option value="Active">Active</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
            <option value="Rented">Rented</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        {/* Property Grid */}
        {isLoading && <p role="status">Loading your properties...</p>}

        <div className="provider-property-grid">

          {!isLoading && filteredProperties.map((property) => (
            <article
              className="provider-property-card"
              key={property.id}
            >

              <div className="provider-property-image">

                <img
                  src={property.images[0]}
                  alt={property.title}
                />

                <span
                  className={`provider-status ${property.status.toLowerCase()}`}
                >
                  {property.status}
                </span>


              </div>

              <div className="provider-property-card-body">

                <div className="provider-property-heading">
                  <h3>{property.title}</h3>

                  <p>{property.location}</p>
                </div>

                <strong className="provider-property-price">
                  D{property.price.toLocaleString('en-GM')}
                  <span> / month</span>
                </strong>

                <div className="provider-property-meta">

                  {property.bedrooms > 0 && (
                    <span>
                      <BedDouble size={15} aria-hidden="true" /> {property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'}
                    </span>
                  )}

                  <span>
                    <Bath size={15} aria-hidden="true" /> {property.bathrooms} {property.bathrooms === 1 ? 'bath' : 'baths'}
                  </span>

                  <span>
                    {property.type}
                  </span>

                </div>

                <div className="provider-property-actions">

                  <Link
                    to={`/provider/properties/${property.id}/view`}
                    className="provider-outline-btn"
                  >
                    View
                  </Link>

                  <Link
                    to={`/provider/properties/${property.id}/edit`}
                    className="provider-outline-btn"
                  >
                    Edit
                  </Link>

                  {property.status === 'Active' && (
                    <button
                      className="provider-warning-btn"
                      onClick={() =>
                        void handleDeactivate(property.id, property.title)
                      }
                    >
                      Deactivate
                    </button>
                  )}
                  {property.status === 'Inactive' && (
                    <button
                      className="provider-outline-btn"
                      onClick={() => void handleReactivate(property.id)}
                    >
                      Resubmit for review
                    </button>
                  )}
                  {property.status === 'Rejected' && (
                    <button
                      className="provider-outline-btn"
                      onClick={() => void handleReactivate(property.id)}
                    >
                      Resubmit for review
                    </button>
                  )}

                  <button
                    type="button"
                    className="provider-outline-btn"
                    onClick={() => {
                      setVerificationPropertyId((current) => current === property.id ? null : property.id);
                      setVerificationDocuments('');
                    }}
                  >
                    Request verification
                  </button>

                  <button
                    className="provider-delete-btn"
                    onClick={() =>
                      void handleDelete(property.id, property.title)
                    }
                  >
                    Delete
                  </button>

                </div>

                {verificationPropertyId === property.id && (
                  <form className="provider-verification-form" onSubmit={(event) => void handleSubmitVerification(event)}>
                    <label htmlFor={`verification-documents-${property.id}`}>
                      Document labels (comma-separated)
                    </label>
                    <input
                      id={`verification-documents-${property.id}`}
                      required
                      maxLength={1200}
                      value={verificationDocuments}
                      onChange={(event) => setVerificationDocuments(event.target.value)}
                      placeholder="Ownership certificate, ID"
                    />
                    <button type="submit" className="provider-primary-btn" disabled={isSubmittingVerification}>
                      {isSubmittingVerification ? 'Submitting...' : 'Submit for review'}
                    </button>
                    <small>Labels only for now; document uploads are not yet available.</small>
                  </form>
                )}

              </div>

            </article>
          ))}

        </div>

        {/* Empty State */}
        {!isLoading && filteredProperties.length === 0 && (
          <div className="provider-empty-state">
            <div><Building2 size={32} aria-hidden="true" /></div>

            <h3>No properties found</h3>

            <p>
              Try changing your search or filter.
            </p>
          </div>
        )}

      </section>
    </div>
    </main>
  );
};

export default ProviderProperties;