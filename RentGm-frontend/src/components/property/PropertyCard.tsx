import { Bath, BedDouble, Camera, Heart, MapPin, Ruler } from "lucide-react";
import { Link } from "react-router-dom";

import type { ProviderProperty } from "../../data/providerDatabase";
import { formatDalasi } from "../../utils/format";
import "./PropertyCard.css";

interface PropertyCardProps {
  property: ProviderProperty;
  to: string;
  saved?: boolean;
  onToggleSave?: (id: number) => void;
}

const PropertyCard = ({ property, to, saved = false, onToggleSave }: PropertyCardProps) => {
  const photo = property.images[0];

  return (
    <article className="pcard">
      <div className="pcard-media">
        <Link to={to} className="pcard-media-link" aria-label={`View ${property.title}`} tabIndex={-1}>
          {photo ? (
            <img src={photo} alt="" loading="lazy" />
          ) : (
            <span className="pcard-placeholder">No photo yet</span>
          )}
        </Link>

        <span className="pcard-type">{property.type}</span>

        {onToggleSave && (
          <button
            type="button"
            className={`pcard-save${saved ? " is-saved" : ""}`}
            aria-label={saved ? `Remove ${property.title} from saved` : `Save ${property.title}`}
            aria-pressed={saved}
            onClick={() => onToggleSave(property.id)}
          >
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        )}

        {property.images.length > 1 && (
          <span className="pcard-photos">
            <Camera size={13} aria-hidden="true" />
            {property.images.length}
          </span>
        )}
      </div>

      <div className="pcard-body">
        <p className="pcard-price">
          {formatDalasi(property.price)}
          <span> / month</span>
        </p>
        <h3 className="pcard-title">
          <Link to={to}>{property.title}</Link>
        </h3>
        <p className="pcard-location">
          <MapPin size={14} aria-hidden="true" />
          {property.location}
        </p>

        <ul className="pcard-meta">
          {property.bedrooms > 0 && (
            <li>
              <BedDouble size={15} aria-hidden="true" />
              {property.bedrooms} {property.bedrooms === 1 ? "bed" : "beds"}
            </li>
          )}
          <li>
            <Bath size={15} aria-hidden="true" />
            {property.bathrooms} {property.bathrooms === 1 ? "bath" : "baths"}
          </li>
          {property.area > 0 && (
            <li>
              <Ruler size={15} aria-hidden="true" />
              {property.area} m²
            </li>
          )}
        </ul>
      </div>
    </article>
  );
};

export const PropertyCardSkeleton = () => (
  <div className="pcard pcard--skeleton" aria-hidden="true">
    <div className="pcard-media ui-skeleton" />
    <div className="pcard-body">
      <span className="ui-skeleton" style={{ width: "40%", height: 20 }} />
      <span className="ui-skeleton" style={{ width: "85%", height: 16 }} />
      <span className="ui-skeleton" style={{ width: "55%", height: 14 }} />
      <span className="ui-skeleton" style={{ width: "70%", height: 14, marginTop: 8 }} />
    </div>
  </div>
);

export default PropertyCard;
