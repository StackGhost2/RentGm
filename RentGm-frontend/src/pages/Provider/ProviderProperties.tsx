import { Link } from 'react-router-dom';
import { useState } from 'react';
import './Provider.css';

const properties = [
  {
    id: 1,
    name: 'Modern 2 Bedroom Apartment',
    location: 'Kotu, Kanifing',
    rent: 'D12,000',
    type: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    status: 'Active',
    image:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    name: 'Spacious Family House',
    location: 'Serrekunda',
    rent: 'D18,000',
    type: 'House',
    bedrooms: 4,
    bathrooms: 3,
    status: 'Active',
    image:
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    name: 'Sea View Apartment',
    location: 'Kotu',
    rent: 'D16,000',
    type: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    status: 'Pending',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    name: 'Luxury 3 Bedroom House',
    location: 'Kololi',
    rent: 'D22,000',
    type: 'House',
    bedrooms: 3,
    bathrooms: 3,
    status: 'Rented',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 5,
    name: 'Affordable Studio Apartment',
    location: 'Bakau',
    rent: 'D7,500',
    type: 'Apartment',
    bedrooms: 1,
    bathrooms: 1,
    status: 'Inactive',
    image:
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
  },
];

const ProviderProperties = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.name.toLowerCase().includes(search.toLowerCase()) ||
      property.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      property.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDeactivate = (propertyName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${propertyName}"?`
    );

    if (confirmed) {
      alert('Property deactivated successfully.');
    }
  };

  const handleDelete = (propertyName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${propertyName}"?`
    );

    if (confirmed) {
      alert('Property deleted successfully.');
    }
  };

  return (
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
          + Add Property
        </Link>
      </header>

      {/* Summary */}
      <div className="provider-property-summary">

        <div>
          <span>Total Properties</span>
          <strong>5</strong>
        </div>

        <div>
          <span>Active</span>
          <strong>2</strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>1</strong>
        </div>

        <div>
          <span>Rented</span>
          <strong>1</strong>
        </div>

      </div>

      {/* Filters */}
      <section className="provider-properties-container">

        <div className="provider-property-toolbar">

          <div className="provider-search">
            <span>⌕</span>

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
            <option value="Rented">Rented</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        {/* Property Grid */}
        <div className="provider-property-grid">

          {filteredProperties.map((property) => (
            <article
              className="provider-property-card"
              key={property.id}
            >

              <div className="provider-property-image">

                <img
                  src={property.image}
                  alt={property.name}
                />

                <span
                  className={`provider-status ${property.status.toLowerCase()}`}
                >
                  {property.status}
                </span>

                <button className="provider-property-menu">
                  ⋮
                </button>

              </div>

              <div className="provider-property-card-body">

                <div className="provider-property-heading">
                  <h3>{property.name}</h3>

                  <p>{property.location}</p>
                </div>

                <strong className="provider-property-price">
                  {property.rent}
                  <span>/month</span>
                </strong>

                <div className="provider-property-meta">

                  <span>
                    🛏 {property.bedrooms} Beds
                  </span>

                  <span>
                    ◉ {property.bathrooms} Baths
                  </span>

                  <span>
                    {property.type}
                  </span>

                </div>

                <div className="provider-property-actions">

                  <Link
                    to={`/properties/${property.id}`}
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
                        handleDeactivate(property.name)
                      }
                    >
                      Deactivate
                    </button>
                  )}

                  <button
                    className="provider-delete-btn"
                    onClick={() =>
                      handleDelete(property.name)
                    }
                  >
                    Delete
                  </button>

                </div>

              </div>

            </article>
          ))}

        </div>

        {/* Empty State */}
        {filteredProperties.length === 0 && (
          <div className="provider-empty-state">
            <div>⌂</div>

            <h3>No properties found</h3>

            <p>
              Try changing your search or filter.
            </p>
          </div>
        )}

      </section>
    </div>
  );
};

export default ProviderProperties;