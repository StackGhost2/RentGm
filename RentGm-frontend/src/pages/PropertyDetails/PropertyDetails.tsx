import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  Share2,
  ShieldCheck,
  Wifi,
  Wind,
  Car,
  Lock,
  Zap,
  Building2,
  X,
} from "lucide-react";
import { useDemoSession } from "../../data/demoSession";
import { reloadConversations } from "../../data/conversations";
import { createConversation } from "../../services/messagingApi";
import { toggleSavedProperty, useSavedProperties } from "../../data/savedProperties";
import { createViewingRequest } from "../../data/viewings";
import { submitListingReport } from "../../services/adminApi";
import { fetchActiveProperty, fetchOwnedProperty } from "../../services/propertiesApi";
import type { ProviderProperty } from "../../data/providerDatabase";

import "./PropertyDetails.css";

const PropertyDetails = ({ providerView = false }: { providerView?: boolean }) => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const savedPropertyIds = useSavedProperties();
  const session = useDemoSession();
  const [reloadCount, setReloadCount] = useState(0);
  const [lightboxImageIndex, setLightboxImageIndex] = useState<number | null>(null);
  const [propertyResult, setPropertyResult] = useState<{
    requestKey: string;
    property: ProviderProperty | null;
    error: string | null;
  } | null>(null);
  const [isViewingFormOpen, setIsViewingFormOpen] = useState(false);
  const [viewingDate, setViewingDate] = useState("");
  const [viewingTime, setViewingTime] = useState("");
  const [viewingMessage, setViewingMessage] = useState("");
  const [isReportFormOpen, setIsReportFormOpen] = useState(false);
  const [reportReason, setReportReason] = useState<"Suspected scam" | "Incorrect information" | "Duplicate listing" | "Inappropriate content" | "Other">("Other");
  const [reportDescription, setReportDescription] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const isCustomerPortal = location.pathname.startsWith("/customer/");
  const isProviderPortal = providerView || location.pathname.startsWith("/provider/");
  const basePath = isProviderPortal
    ? "/provider/properties"
    : isCustomerPortal ? "/customer/properties" : "/properties";
  const propertyRequestKey = `${id ?? ""}:${reloadCount}`;
  const currentPropertyResult = propertyResult?.requestKey === propertyRequestKey
    ? propertyResult
    : null;
  const providerProperty = currentPropertyResult?.property ?? null;
  const isLoadingProperty = Boolean(id) && currentPropertyResult === null;
  const propertyLoadError = id
    ? currentPropertyResult?.error ?? ""
    : "Property ID is missing.";

  useEffect(() => {
    if (lightboxImageIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxImageIndex(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxImageIndex]);

  useEffect(() => {
    // Ignore a response if the user navigates to another property before it finishes.
    let active = true;

    if (!id) {
      return () => {
        active = false;
      };
    }

    (providerView ? fetchOwnedProperty(id) : fetchActiveProperty(id))
      .then((loadedProperty) => {
        if (active) {
          setPropertyResult({
            requestKey: propertyRequestKey,
            property: loadedProperty,
            error: null,
          });
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setPropertyResult({
            requestKey: propertyRequestKey,
            property: null,
            error: loadError instanceof Error ? loadError.message : "Could not load property.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, propertyRequestKey, providerView]);

  if (isLoadingProperty) {
    return (
      <main className="property-details-page">
        <div className="container">
          <p role="status">Loading property...</p>
        </div>
      </main>
    );
  }

  if (propertyLoadError) {
    return (
      <main className="property-details-page">
        <div className="container">
          <h1>Could not load property</h1>
          <p role="alert">{propertyLoadError}</p>
          <button type="button" onClick={() => setReloadCount((count) => count + 1)}>
            Try again
          </button>
          <Link to={basePath}>Back to properties</Link>
        </div>
      </main>
    );
  }

  if (!providerProperty) {
    return (
      <main className="property-details-page">
        <div className="container">
          <h1>Property unavailable</h1>
          <p>This listing may have been removed or is no longer available.</p>
          <Link to={basePath}>Back to properties</Link>
        </div>
      </main>
    );
  }

  const price = `D${providerProperty.price.toLocaleString("en-GM")}`;
  const isSaved = savedPropertyIds.includes(providerProperty.id);

  const toggleSaved = async () => {
    if (!requireCustomer()) return;
    try {
      await toggleSavedProperty(providerProperty.id);
      setFeedback(isSaved ? "Removed from saved properties." : "Property saved.");
      setError("");
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : "Could not update saved properties.");
    }
  };

  const requireCustomer = () => {
    if (session?.role === "customer") return true;
    setError("Sign in to a customer demo portal to use this action.");
    navigate("/login", { state: { from: location.pathname } });
    return false;
  };

  const submitViewingRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requireCustomer()) return;
    try {
      await createViewingRequest(
        providerProperty.id,
        viewingDate,
        viewingTime,
        viewingMessage.trim(),
      );
      setFeedback("Viewing request sent to the provider.");
      setError("");
      setIsViewingFormOpen(false);
      setViewingDate("");
      setViewingTime("");
      setViewingMessage("");
    } catch (requestError: unknown) {
      setError(requestError instanceof Error ? requestError.message : "Could not save the viewing request.");
    }
  };

  const contactProvider = async () => {
    if (!requireCustomer()) return;
    try {
      await createConversation(
        providerProperty.id,
        `Hello, I'm interested in ${providerProperty.title}.`,
      );
      await reloadConversations();
      setError("");
      navigate("/customer/messages");
    } catch (conversationError: unknown) {
      setError(conversationError instanceof Error ? conversationError.message : "Could not start a conversation.");
    }
  };

  const submitReport = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requireCustomer()) return;
    try {
      await submitListingReport(providerProperty.id, reportReason, reportDescription.trim());
      setFeedback("Thank you. Your report has been submitted for review.");
      setError("");
      setIsReportFormOpen(false);
      setReportDescription("");
    } catch (reportError: unknown) {
      setError(reportError instanceof Error ? reportError.message : "Could not submit your report.");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setFeedback("Property link copied.");
    } catch {
      setError("Could not copy the property link. Copy it from the address bar instead.");
    }
  };

  return (
    <main className="property-details-page">
      <div className="container">
        {/* The detail page is split into a gallery, main information, and a sidebar CTA. */}

        {/* Top actions */}

        <div className="details-topbar">
          <button className="back-button" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            Back to listings
          </button>

          <div className="details-actions">
            <button type="button" onClick={handleShare}>
              <Share2 size={16} />
              Share
            </button>

            {!isProviderPortal && (
              <button type="button" onClick={() => void toggleSaved()} aria-pressed={isSaved}>
                <Heart size={16} />
                Save
              </button>
            )}
          </div>
        </div>

        {/* Gallery */}

        <section className="property-gallery">
          <div className="gallery-main">
            {providerProperty.images[0] && (
              <button
                type="button"
                className="gallery-image-button"
                aria-label={`View larger photo of ${providerProperty.title}`}
                onClick={() => setLightboxImageIndex(0)}
              >
                <img src={providerProperty.images[0]} alt={providerProperty.title} />
              </button>
            )}

            <span className="gallery-favorite">
              <Heart size={17} />
            </span>
          </div>

          <div className="gallery-side">
            {providerProperty.images.slice(1).map((image, index) => (
              <div className="gallery-small" key={image}>
                <button
                  type="button"
                  className="gallery-image-button"
                  aria-label={`View larger photo ${index + 2} of ${providerProperty.title}`}
                  onClick={() => setLightboxImageIndex(index + 1)}
                >
                  <img src={image} alt={`${providerProperty.title} ${index + 2}`} />
                </button>

                {index === 2 && <span className="more-images">+5 more</span>}
              </div>
            ))}
          </div>
        </section>
        {lightboxImageIndex !== null && providerProperty.images[lightboxImageIndex] && (
          <div
            className="property-image-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`${providerProperty.title} photos`}
            onClick={() => setLightboxImageIndex(null)}
          >
            <button
              type="button"
              className="property-image-lightbox-close"
              aria-label="Close enlarged image"
              onClick={() => setLightboxImageIndex(null)}
            >
              <X size={24} />
            </button>
            <img
              src={providerProperty.images[lightboxImageIndex]}
              alt={`${providerProperty.title} photo ${lightboxImageIndex + 1}`}
              onClick={(event) => event.stopPropagation()}
            />
            <span className="property-image-lightbox-count">
              {lightboxImageIndex + 1} / {providerProperty.images.length}
            </span>
          </div>
        )}

        {/* Main information */}

        <section className="details-layout">
          {/* Left */}

          <div className="details-main">
            <div className="details-title-row">
              <div>
                <div className="verified-property">
                  <CheckCircle2 size={14} />
                  Verified
                </div>

                <h1>{providerProperty.title}</h1>

                <p className="details-location">
                  <MapPin size={16} />
                  {providerProperty.location}
                </p>
              </div>
            </div>

            {/* Price */}

            <div className="property-price-large">
              {price}
              <span>/ month</span>
            </div>

            {/* Property facts */}

            <div className="property-facts">
              <div>
                <BedDouble size={19} />
                <span>
                  <strong>{providerProperty.bedrooms}</strong>
                  Bedrooms
                </span>
              </div>

              <div>
                <Bath size={19} />
                <span>
                  <strong>{providerProperty.bathrooms}</strong>
                  Bathrooms
                </span>
              </div>

              <div>
                <Ruler size={19} />
                <span>
                  <strong>{providerProperty.area} m²</strong>
                  Area
                </span>
              </div>

              <div>
                <Home size={19} />
                <span>
                  <strong>{providerProperty.type}</strong>
                  Property
                </span>
              </div>
            </div>

            {/* Description */}

            <div className="details-section">
              <h2>Description</h2>

              <p>{providerProperty.description}</p>
            </div>

            {/* Amenities */}

            <div className="details-section">
              <h2>Amenities</h2>

              <div className="amenities-grid">
                {providerProperty.amenities.map((name) => {
                  const Icon = name === "WiFi" || name === "Internet" ? Wifi
                    : name === "Air Conditioning" ? Wind
                      : name === "Parking" ? Car
                        : name === "Security" ? Lock
                          : name === "Electricity" ? Zap
                            : name === "Balcony" || name === "Garden" ? Building2
                              : Home;

                  return (
                    <div className="amenity" key={name}>
                      <Icon size={17} />
                      <span>{name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right sidebar */}

          <aside className="property-sidebar">
            <div className="sidebar-card">
              {isProviderPortal && (
                <div className={`provider-status ${providerProperty.status.toLowerCase()}`}>
                  Listing status: {providerProperty.status}
                </div>
              )}
              <div className="sidebar-price">
                {price}
                <span>/ month</span>
              </div>

              {isProviderPortal ? (
                <Link
                  className="request-viewing-button provider-preview-edit"
                  to={`/provider/properties/${providerProperty.id}/edit`}
                >
                  Edit Listing
                </Link>
              ) : (
                <>
                  <button className="request-viewing-button" type="button" onClick={() => {
                    if (requireCustomer()) setIsViewingFormOpen((open) => !open);
                  }}>
                    <CalendarDays size={17} />
                    Request Viewing
                  </button>

                  <button className="contact-button" type="button" onClick={contactProvider}>
                    <MessageCircle size={17} />
                    Contact Owner/Agent
                  </button>
                </>
              )}

              <div className="provider">
                <div className="provider-avatar">SJ</div>

                <div className="provider-info">
                  <h3>{providerProperty.status === "Active" ? "RentGM Provider" : "Provider"}</h3>

                  <p>Property Agent</p>

                  <span>
                    <CheckCircle2 size={12} />
                    Verified
                  </span>
                </div>
              </div>

              {!isProviderPortal && (
                <div className="provider-actions">
                  <button type="button">
                    <Phone size={15} />
                    Call
                  </button>

                  <button type="button" onClick={contactProvider}>
                    <MessageCircle size={15} />
                    Message
                  </button>
                </div>
              )}

              <div className="property-meta-info">
                <div>
                  <CalendarDays size={14} />
                  Posted 2 days ago
                </div>

                <div>
                  <ShieldCheck size={14} />
                  Property ID: RGM-{String(providerProperty.id).padStart(5, "0")}
                </div>
                {session?.role === "customer" && (
                  <button
                    type="button"
                    className="property-report-button"
                    onClick={() => setIsReportFormOpen((open) => !open)}
                  >
                    Report this listing
                  </button>
                )}
              </div>
            </div>
          </aside>
        </section>
        {(feedback || error) && <p className={error ? "property-action-error" : "property-action-success"} role={error ? "alert" : "status"}>{error || feedback}</p>}
        {isViewingFormOpen && (
          <form className="property-viewing-form" onSubmit={submitViewingRequest}>
            <h2>Request a viewing</h2>
            <label htmlFor="viewing-date">Preferred date</label>
            <input id="viewing-date" type="date" required value={viewingDate} onChange={(event) => setViewingDate(event.target.value)} />
            <label htmlFor="viewing-time">Preferred time</label>
            <input id="viewing-time" type="time" required value={viewingTime} onChange={(event) => setViewingTime(event.target.value)} />
            <label htmlFor="viewing-message">Message</label>
            <textarea id="viewing-message" value={viewingMessage} onChange={(event) => setViewingMessage(event.target.value)} />
            <button type="submit" className="request-viewing-button">Send Request</button>
          </form>
        )}
        {isReportFormOpen && (
          <form className="property-viewing-form" onSubmit={(event) => void submitReport(event)}>
            <h2>Report this listing</h2>
            <label htmlFor="report-reason">Reason</label>
            <select
              id="report-reason"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value as typeof reportReason)}
            >
              <option>Suspected scam</option>
              <option>Incorrect information</option>
              <option>Duplicate listing</option>
              <option>Inappropriate content</option>
              <option>Other</option>
            </select>
            <label htmlFor="report-description">Describe the issue</label>
            <textarea
              id="report-description"
              required
              minLength={10}
              maxLength={5000}
              value={reportDescription}
              onChange={(event) => setReportDescription(event.target.value)}
            />
            <button type="submit" className="request-viewing-button">Submit Report</button>
          </form>
        )}
      </div>
    </main>
  );
};

export default PropertyDetails;
