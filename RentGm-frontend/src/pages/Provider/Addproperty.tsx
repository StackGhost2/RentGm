import {
  ArrowLeft,
  Check,
  ImagePlus,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ProviderProperty } from '../../data/providerDatabase';
import {
  createOwnedProperty,
  fetchOwnedProperty,
  uploadPropertyImages,
  updateOwnedProperty,
  type PropertyInput,
} from '../../services/propertiesApi';
import './Provider.css';

const toFormData = (property?: ProviderProperty) => ({
  title: property?.title ?? '',
  description: property?.description ?? '',
  propertyType: property?.type.toUpperCase().replaceAll(' ', '_') ?? '',
  price: property ? String(property.price) : '',
  bedrooms: property ? String(property.bedrooms) : '',
  bathrooms: property ? String(property.bathrooms) : '',
  area: property ? String(property.area) : '',
  location: property?.location.split(',')[0].trim().toUpperCase().replaceAll(' ', '_') ?? '',
  address: property?.address ?? '',
  furnished: property?.furnished.toUpperCase().replaceAll('-', '_') ?? '',
});

const AddProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [existingProperty, setExistingProperty] = useState<ProviderProperty>();
  const [loadedPropertyId, setLoadedPropertyId] = useState<string>();
  const isLoading = Boolean(id && loadedPropertyId !== id);
  const [formData, setFormData] = useState(() => toFormData());
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const imagePreviews = useMemo(
    () => images.map((image) => URL.createObjectURL(image)),
    [images],
  );
  const [saveError, setSaveError] = useState('');

  useEffect(() => () => imagePreviews.forEach((preview) => URL.revokeObjectURL(preview)), [imagePreviews]);

  useEffect(() => {
    if (!id) return;
    let isCurrent = true;
    fetchOwnedProperty(id)
      .then((property) => {
        if (!isCurrent) return;
        setExistingProperty(property);
        setFormData(toFormData(property));
        setAmenities(property.amenities);
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        setSaveError(error instanceof Error ? error.message : 'Could not load this property.');
      })
      .finally(() => {
        if (isCurrent) setLoadedPropertyId(id);
      });
    return () => {
      isCurrent = false;
    };
  }, [id]);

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
    const input = e.currentTarget;
    const selectedImages = Array.from(input.files ?? []);
    input.value = '';
    if (selectedImages.length === 0) return;

    const nextImages = [...images, ...selectedImages];
    if (
      nextImages.length > 5 ||
      nextImages.reduce((total, file) => total + file.size, 0) > 6_000_000 ||
      nextImages.some((file) => !['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type))
    ) {
      setSaveError('Choose up to 5 images with a combined size under 6 MB.');
      return;
    }
    setImages(nextImages);
    setSaveError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const uploadedImages = images.length ? await uploadPropertyImages(images) : [];
      const propertyData: PropertyInput = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        type: formData.propertyType.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()),
        price: Number(formData.price),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        area: Number(formData.area || 0),
        location: existingProperty?.location.split(',')[0].trim().toUpperCase() === formData.location
          ? existingProperty.location
          : formData.location.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()),
        address: formData.address.trim(),
        furnished: formData.furnished.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase()),
        amenities,
        images: uploadedImages.length ? uploadedImages : existingProperty?.images ?? [],
      };

      if (existingProperty) {
        await updateOwnedProperty(existingProperty.id, propertyData);
      } else {
        await createOwnedProperty(propertyData);
      }
      navigate('/provider/properties');
    } catch (error) {
      setSaveError(error instanceof Error
        ? `Could not save the property: ${error.message}`
        : 'Could not save the property. Please try again.');
    }
  };

  if (isLoading) {
    return <main className="provider-main"><div className="provider-page"><p role="status">Loading property...</p></div></main>;
  }

  if (id && !existingProperty) {
    return (
      <main className="provider-main">
        <div className="provider-page">
          <h1>Property not found</h1>
          <p>{saveError || 'The listing may have been removed or does not belong to your account.'}</p>
          <Link to="/provider/properties" className="provider-secondary-btn">
            Back to Properties
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="provider-main">
    <div className="provider-page">

      {/* Header */}
      <header className="provider-page-header">

        <div>
          <p className="provider-breadcrumb">
            Dashboard / My Properties / {existingProperty ? 'Edit' : 'Add'}
          </p>

          <h1>{existingProperty ? 'Edit Property' : 'Add New Property'}</h1>

          <p>{existingProperty ? 'Update your listing details.' : 'Add a rental property to your RentGM listings.'} New and resubmitted listings require admin approval.</p>
        </div>

        <Link
          to="/provider/properties"
          className="provider-secondary-btn"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Back to properties
        </Link>

      </header>

      <form
        className="add-property-form"
        onSubmit={handleSubmit}
      >
        {saveError && <p className="provider-action-error" role="alert">{saveError}</p>}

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
                  min="1"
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
                  {amenities.includes(amenity) && <Check size={14} strokeWidth={3} aria-hidden="true" />}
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
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={handleImageChange}
            />

            <div className="property-upload-icon">
              <ImagePlus size={24} aria-hidden="true" />
            </div>

            <strong>
              Click to choose images
            </strong>

            <span>
              Select multiple images at once or add them one by one · PNG, JPG, WEBP or AVIF · Up to 5 images, 6 MB total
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
                    src={imagePreviews[index]}
                    alt={`Property ${index + 1}`}
                  />
                  <button
                    type="button"
                    className="selected-image-remove"
                    aria-label={`Remove property image ${index + 1}`}
                    onClick={() => {
                      setImages((current) => current.filter((_, currentIndex) => currentIndex !== index));
                      setSaveError('');
                    }}
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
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
            {existingProperty ? 'Save Changes' : 'Publish Property'}
          </button>

        </div>

      </form>
    </div>
    </main>
  );
};

export default AddProperty;