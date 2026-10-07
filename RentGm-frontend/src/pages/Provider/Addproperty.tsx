import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Provider.css';

const AddProperty = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    propertyType: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    location: '',
    address: '',
    furnished: '',
  });

  const [amenities, setAmenities] = useState<string[]>([]);

  const [images, setImages] = useState<File[]>([]);

  const availableAmenities = [
    'Parking',
    'Water',
    'Electricity',
    'Air Conditioning',
    'Internet',
    'Security',
    'Garden',
    'Kitchen',
    'Balcony',
    'Swimming Pool',
  ];

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const toggleAmenity = (amenity: string) => {
    setAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  };

  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!e.target.files) return;

    setImages(Array.from(e.target.files));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    console.log({
      ...formData,
      amenities,
      images,
    });

    alert('Property form submitted successfully!');
  };

  return (
    <div className="provider-page">

      {/* Header */}
      <header className="provider-page-header">

        <div>
          <p className="provider-breadcrumb">
            Dashboard / My Properties / Add Property
          </p>

          <h1>Add New Property</h1>

          <p>
            Add a rental property to your RentGM listings.
          </p>
        </div>

        <Link
          to="/provider/properties"
          className="provider-secondary-btn"
        >
          ← Back to Properties
        </Link>

      </header>

      <form
        className="add-property-form"
        onSubmit={handleSubmit}
      >

        {/* ================================
            BASIC INFORMATION
        ================================= */}

        <section className="add-property-section">

          <div className="add-property-section-header">
            <div className="add-property-number">1</div>

            <div>
              <h2>Basic Information</h2>
              <p>
                Provide the main information about your property.
              </p>
            </div>
          </div>

          <div className="add-property-form-grid">

            <div className="provider-form-group full-width">
              <label htmlFor="title">
                Property Title
              </label>

              <input
                id="title"
                name="title"
                type="text"
                placeholder="e.g. Modern 2 Bedroom Apartment"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="provider-form-group">
              <label htmlFor="propertyType">
                Property Type
              </label>

              <select
                id="propertyType"
                name="propertyType"
                value={formData.propertyType}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select property type
                </option>

                <option value="APARTMENT">
                  Apartment
                </option>

                <option value="HOUSE">
                  House
                </option>

                <option value="ROOM">
                  Room
                </option>

                <option value="STUDIO">
                  Studio
                </option>

                <option value="VILLA">
                  Villa
                </option>
              </select>
            </div>

            <div className="provider-form-group">
              <label htmlFor="furnished">
                Furnishing
              </label>

              <select
                id="furnished"
                name="furnished"
                value={formData.furnished}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select option
                </option>

                <option value="FURNISHED">
                  Furnished
                </option>

                <option value="SEMI_FURNISHED">
                  Semi-furnished
                </option>

                <option value="UNFURNISHED">
                  Unfurnished
                </option>
              </select>
            </div>

            <div className="provider-form-group full-width">
              <label htmlFor="description">
                Description
              </label>

              <textarea
                id="description"
                name="description"
                rows={6}
                placeholder="Describe the property, its features, nearby facilities, and anything a potential tenant should know..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

          </div>
        </section>

        {/* ================================
            PROPERTY DETAILS
        ================================= */}

        <section className="add-property-section">

          <div className="add-property-section-header">
            <div className="add-property-number">2</div>

            <div>
              <h2>Property Details</h2>
              <p>
                Specify the size and basic characteristics.
              </p>
            </div>
          </div>

          <div className="add-property-form-grid">

            <div className="provider-form-group">
              <label htmlFor="price">
                Monthly Rent (GMD)
              </label>

              <div className="input-prefix">
                <span>D</span>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  placeholder="12000"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="provider-form-group">
              <label htmlFor="area">
                Area (m²)
              </label>

              <input
                id="area"
                name="area"
                type="number"
                min="0"
                placeholder="120"
                value={formData.area}
                onChange={handleChange}
              />
            </div>

            <div className="provider-form-group">
              <label htmlFor="bedrooms">
                Bedrooms
              </label>

              <select
                id="bedrooms"
                name="bedrooms"
                value={formData.bedrooms}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>

                <option value="1">1 Bedroom</option>
                <option value="2">2 Bedrooms</option>
                <option value="3">3 Bedrooms</option>
                <option value="4">4 Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>
            </div>

            <div className="provider-form-group">
              <label htmlFor="bathrooms">
                Bathrooms
              </label>

              <select
                id="bathrooms"
                name="bathrooms"
                value={formData.bathrooms}
                onChange={handleChange}
                required
              >
                <option value="">Select</option>

                <option value="1">1 Bathroom</option>
                <option value="2">2 Bathrooms</option>
                <option value="3">3 Bathrooms</option>
                <option value="4">4 Bathrooms</option>
                <option value="5">5+ Bathrooms</option>
              </select>
            </div>

          </div>
        </section>

        {/* ================================
            LOCATION
        ================================= */}

        <section className="add-property-section">

          <div className="add-property-section-header">
            <div className="add-property-number">3</div>

            <div>
              <h2>Location</h2>
              <p>
                Tell potential tenants where the property is located.
              </p>
            </div>
          </div>

          <div className="add-property-form-grid">

            <div className="provider-form-group">
              <label htmlFor="location">
                Area / Neighborhood
              </label>

              <select
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select area
                </option>

                <option value="KOTU">
                  Kotu
                </option>

                <option value="KOLOLI">
                  Kololi
                </option>

                <option value="SEREKUNDA">
                  Serrekunda
                </option>

                <option value="BAKAU">
                  Bakau
                </option>

                <option value="KANIFING">
                  Kanifing
                </option>

                <option value="BRUFUT">
                  Brufut
                </option>

                <option value="BIJILO">
                  Bijilo
                </option>

                <option value="FARATO">
                  Farato
                </option>

                <option value="OTHER">
                  Other
                </option>
              </select>
            </div>

            <div className="provider-form-group">
              <label htmlFor="address">
                Address / Landmark
              </label>

              <input
                id="address"
                name="address"
                type="text"
                placeholder="e.g. Near Kotu Bridge"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

          </div>

        </section>

        {/* ================================
            AMENITIES
        ================================= */}

        <section className="add-property-section">

          <div className="add-property-section-header">
            <div className="add-property-number">4</div>

            <div>
              <h2>Amenities</h2>
              <p>
                Select the facilities available at the property.
              </p>
            </div>
          </div>

          <div className="amenities-grid">

            {availableAmenities.map((amenity) => (
              <label
                key={amenity}
                className={`amenity-option ${
                  amenities.includes(amenity)
                    ? 'selected'
                    : ''
                }`}
              >

                <input
                  type="checkbox"
                  checked={amenities.includes(amenity)}
                  onChange={() => toggleAmenity(amenity)}
                />

                <span className="amenity-check">
                  {amenities.includes(amenity) ? '✓' : ''}
                </span>

                <span>{amenity}</span>

              </label>
            ))}

          </div>

        </section>

        {/* ================================
            IMAGES
        ================================= */}

        <section className="add-property-section">

          <div className="add-property-section-header">
            <div className="add-property-number">5</div>

            <div>
              <h2>Property Images</h2>
              <p>
                Add clear images to help tenants understand the property.
              </p>
            </div>
          </div>

          <label className="property-image-upload">

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
            />

            <div className="property-upload-icon">
              ↑
            </div>

            <strong>
              Click to upload property images
            </strong>

            <span>
              PNG, JPG or WEBP · Multiple images allowed
            </span>

          </label>

          {images.length > 0 && (
            <div className="selected-images">

              {images.map((image, index) => (
                <div
                  className="selected-image"
                  key={`${image.name}-${index}`}
                >
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Property ${index + 1}`}
                  />
                </div>
              ))}

            </div>
          )}

        </section>

        {/* ================================
            ACTIONS
        ================================= */}

        <div className="add-property-actions">

          <Link
            to="/provider/properties"
            className="provider-secondary-btn"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="provider-primary-btn"
          >
            Publish Property
          </button>

        </div>

      </form>
    </div>
  );
};

export default AddProperty;