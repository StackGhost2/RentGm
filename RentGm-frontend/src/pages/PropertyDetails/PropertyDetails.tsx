import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Grid2x2,
  Heart,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Ruler,
  Share2,
  ShieldCheck,
  Sofa,
  Wifi,
  Wind,
  X,
  Zap,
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

  const photoCount = providerProperty?.images.length ?? 0;

  useEffect(() => {
    if (lightboxImageIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxImageIndex(null);
      if (event.key === "ArrowRight") setLightboxImageIndex((index) => (index === null ? index : (index + 1) % photoCount));
      if (event.key === "ArrowLeft") setLightboxImageIndex((index) => (index === null ? index : (index - 1 + photoCount) % photoCount));
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxImageIndex, photoCount]);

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
        <div className="container" role="status" aria-label="Loading property">
          <div className="details-skeleton">
            <span className="ui-skeleton details-skeleton-gallery" />
            <span className="ui-skeleton" style={{ width: "45%", height: 34 }} />
            <span className="ui-skeleton" style={{ width: "25%", height: 18 }} />
          </div>
        </div>
      </main>
    );
  }

  if (propertyLoadError || !providerProperty) {
    return (
      <main className="property-details-page">
        <div className="container">
          <div className="details-state" role={propertyLoadError ? "alert" : undefined}>
            <Home size={30} aria-hidden="true" />
            <h1>{propertyLoadError ? "Could not load property" : "Property unavailable"}</h1>
            <p>{propertyLoadError || "This listing may have been removed or is no longer available."}</p>
            <div className="details-state-actions">
              {propertyLoadError && (
                <button type="button" className="ui-btn ui-btn--primary" onClick={() => setReloadCount((count) => count + 1)}>
                  Try again
                </button>
              )}
              <Link to={basePath} className="ui-btn ui-btn--ghost">Back to properties</Link>
            </div>
          </div>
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

  const amenityIcon = (name: string) =>
    name === "WiFi" || name === "Internet" ? Wifi
      : name === "Air Conditioning" ? Wind
        : name === "Parking" ? Car
          : name.includes("Security") ? Lock
            : name === "Electricity" || name === "Generator" ? Zap
              : name === "Balcony" || name === "Garden" ? Building2
                : CheckCircle2;
  const images = providerProperty.images;
  const sidePhotos = images.slice(1, 5);
  const showLightboxStep = (step: number) =>
    setLightboxImageIndex((index) => (index === null ? index : (index + step + images.length) % images.length));

  return (
    <main className="property-details-page">
      <div className="container">
        <div className="details-topbar">
          <button className="back-button" type="button" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} aria-hidden="true" />
            Back to listings
          </button>

          <div className="details-actions">
            <button type="button" onClick={handleShare}>
              <Share2 size={17} aria-hidden="true" />
              Share
            </button>
            {!isProviderPortal && (
              <button type="button" onClick={() => void toggleSaved()} aria-pressed={isSaved} className={isSaved ? "is-saved" : ""}>
                <Heart size={17} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                {isSaved ? "Saved" : "Save"}
              </button>
            )}
          </div>
        </div>

        {/* Gallery */}
        <section className={`property-gallery property-gallery--${Math.min(images.length, 5)}`} aria-label="Photos">
          {images.length === 0 && <div className="gallery-empty">No photos yet</div>}
          {images[0] && (
            <button
              type="button"
              className="gallery-tile gallery-tile--main"
              aria-label={`View larger photo of ${providerProperty.title}`}
              onClick={() => setLightboxImageIndex(0)}
            >
              <img src={images[0]} alt={providerProperty.title} />
            </button>
          )}
          {sidePhotos.map((image, index) => (
            <button
              type="button"
              className="gallery-tile"
              key={image}
              aria-label={`View larger photo ${index + 2} of ${providerProperty.title}`}
              onClick={() => setLightboxImageIndex(index + 1)}
            >
              <img src={image} alt="" />
            </button>
          ))}
          {images.length > 1 && (
            <button type="button" className="gallery-all" onClick={() => setLightboxImageIndex(0)}>
              <Grid2x2 size={16} aria-hidden="true" />
              Show all {images.length} photos
            </button>
          )}
        </section>

        {lightboxImageIndex !== null && images[lightboxImageIndex] && (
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
              aria-label="Close photos"
              onClick={() => setLightboxImageIndex(null)}
            >
              <X size={24} />
            </button>
            {images.length > 1 && (
              <>
                <button type="button" className="lightbox-nav lightbox-nav--prev" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); showLightboxStep(-1); }}>
                  <ChevronLeft size={26} />
                </button>
                <button type="button" className="lightbox-nav lightbox-nav--next" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); showLightboxStep(1); }}>
                  <ChevronRight size={26} />
                </button>
              </>
            )}
            <img
              src={images[lightboxImageIndex]}
              alt={`${providerProperty.title} photo ${lightboxImageIndex + 1}`}
              onClick={(event) => event.stopPropagation()}
            />
            <span className="property-image-lightbox-count">
              {lightboxImageIndex + 1} / {images.length}
            </span>
          </div>
        )}

        <section className="details-layout">
          <div className="details-main">
            <header className="details-header">
              <div className="details-badges">
                <span className="details-type">{providerProperty.type}</span>
                {providerProperty.status === "Active" && (
                  <span className="details-reviewed">
                    <ShieldCheck size={14} aria-hidden="true" />
                    Reviewed by RentGM
                  </span>
                )}
              </div>
              <h1>{providerProperty.title}</h1>
              <p className="details-location">
                <MapPin size={17} aria-hidden="true" />
                {providerProperty.address && providerProperty.address !== providerProperty.location
                  ? `${providerProperty.address}, ${providerProperty.location}`
                  : providerProperty.location}
              </p>
            </header>

            <ul className="property-facts">
              {providerProperty.bedrooms > 0 && (
                <li>
                  <BedDouble size={22} aria-hidden="true" />
                  <span><strong>{providerProperty.bedrooms}</strong> {providerProperty.bedrooms === 1 ? "Bedroom" : "Bedrooms"}</span>
                </li>
              )}
              <li>
                <Bath size={22} aria-hidden="true" />
                <span><strong>{providerProperty.bathrooms}</strong> {providerProperty.bathrooms === 1 ? "Bathroom" : "Bathrooms"}</span>
              </li>
              {providerProperty.area > 0 && (
                <li>
                  <Ruler size={22} aria-hidden="true" />
                  <span><strong>{providerProperty.area} m²</strong> Floor area</span>
                </li>
              )}
              {providerProperty.furnished && (
                <li>
                  <Sofa size={22} aria-hidden="true" />
                  <span><strong>{providerProperty.furnished}</strong> Furnishing</span>
                </li>
              )}
            </ul>

            <div className="details-section">
              <h2>About this property</h2>
              <p className="details-description">{providerProperty.description}</p>
            </div>

            {providerProperty.amenities.length > 0 && (
              <div className="details-section">
                <h2>What this place offers</h2>
                <ul className="amenities-grid">
                  {providerProperty.amenities.map((name) => {
                    const Icon = amenityIcon(name);
                    return (
                      <li className="amenity" key={name}>
                        <Icon size={20} aria-hidden="true" />
                        <span>{name}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="details-section">
              <h2>Location</h2>
              <div className="details-location-card">
                <span className="details-location-pin"><MapPin size={22} aria-hidden="true" /></span>
                <div>
                  <strong>{providerProperty.location}</strong>
                  {providerProperty.address && <p>{providerProperty.address}</p>}
                  <p className="details-muted">The exact address is shared by the owner once your viewing is confirmed.</p>
                </div>
              </div>
            </div>

            {!isProviderPortal && (
              <div className="details-safety">
                <AlertTriangle size={20} aria-hidden="true" />
                <div>
                  <strong>Stay safe when renting</strong>
                  <p>Always view a property in person before paying, and never send money outside RentGM to someone you haven't met.</p>
                </div>
              </div>
            )}
          </div>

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
              <p className="sidebar-sub">{providerProperty.type} · {providerProperty.location}</p>

              {isProviderPortal ? (
                <Link
                  className="ui-btn ui-btn--primary ui-btn--lg sidebar-cta"
                  to={`/provider/properties/${providerProperty.id}/edit`}
                >
                  Edit listing
                </Link>
              ) : (
                <>
                  {isViewingFormOpen ? (
                    <form className="property-viewing-form" onSubmit={submitViewingRequest}>
                      <div className="viewing-form-head">
                        <h2>Request a viewing</h2>
                        <button type="button" onClick={() => setIsViewingFormOpen(false)} aria-label="Cancel viewing request">
                          <X size={18} />
                        </button>
                      </div>
                      <div className="viewing-form-row">
                        <label>
                          <span>Date</span>
                          <input id="viewing-date" type="date" required value={viewingDate} onChange={(event) => setViewingDate(event.target.value)} />
                        </label>
                        <label>
                          <span>Time</span>
                          <input id="viewing-time" type="time" required value={viewingTime} onChange={(event) => setViewingTime(event.target.value)} />
                        </label>
                      </div>
                      <label>
                        <span>Message (optional)</span>
                        <textarea id="viewing-message" rows={3} placeholder="Introduce yourself and share any questions" value={viewingMessage} onChange={(event) => setViewingMessage(event.target.value)} />
                      </label>
                      <button type="submit" className="ui-btn ui-btn--primary ui-btn--lg sidebar-cta">Send request</button>
                    </form>
                  ) : (
                    <button className="ui-btn ui-btn--primary ui-btn--lg sidebar-cta" type="button" onClick={() => {
                      if (requireCustomer()) setIsViewingFormOpen(true);
                    }}>
                      <CalendarDays size={19} aria-hidden="true" />
                      Request a viewing
                    </button>
                  )}

                  <button className="ui-btn ui-btn--ghost ui-btn--lg sidebar-cta" type="button" onClick={contactProvider}>
                    <MessageCircle size={19} aria-hidden="true" />
                    Message the owner
                  </button>
                  <p className="sidebar-note">Enquiring is free and doesn&apos;t commit you to anything.</p>
                </>
              )}

              {(feedback || error) && (
                <p className={error ? "property-action-error" : "property-action-success"} role={error ? "alert" : "status"}>
                  {error || feedback}
                </p>
              )}

              <div className="property-meta-info">
                <span>Listing ID: RGM-{String(providerProperty.id).padStart(5, "0")}</span>
                {session?.role === "customer" && (
                  <button
                    type="button"
                    className="property-report-button"
                    onClick={() => setIsReportFormOpen((open) => !open)}
                    aria-expanded={isReportFormOpen}
                  >
                    <Flag size={14} aria-hidden="true" />
                    Report listing
                  </button>
                )}
              </div>

              {isReportFormOpen && (
                <form className="property-viewing-form property-report-form" onSubmit={(event) => void submitReport(event)}>
                  <h2>Report this listing</h2>
                  <label>
                    <span>Reason</span>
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
                  </label>
                  <label>
                    <span>Describe the issue</span>
                    <textarea
                      id="report-description"
                      rows={3}
                      required
                      minLength={10}
                      maxLength={5000}
                      value={reportDescription}
                      onChange={(event) => setReportDescription(event.target.value)}
                    />
                  </label>
                  <button type="submit" className="ui-btn ui-btn--ghost sidebar-cta">Submit report</button>
                </form>
              )}
            </div>
          </aside>
        </section>
      </div>

      {!isProviderPortal && (
        <div className="details-mobile-bar">
          <div>
            <strong>{price}</strong>
            <span> / month</span>
          </div>
          <button type="button" className="ui-btn ui-btn--primary" onClick={() => {
            if (requireCustomer()) {
              setIsViewingFormOpen(true);
              document.querySelector(".property-sidebar")?.scrollIntoView({ behavior: "smooth" });
            }
          }}>
            Request viewing
          </button>
        </div>
      )}
    </main>
  );
};

export default PropertyDetails;
