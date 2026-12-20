import { Bath, BedDouble, CheckCircle2, Clock, Globe, Mail, MapPin, Maximize2, Phone, Sofa } from "lucide-react";
import type { AgencySettings, Property } from "@/lib/types";

interface PrintBrochureProps {
  property: Property;
  settings: AgencySettings;
  priceText: string;
}

const STRIP_PHOTOS = 4;

/**
 * Print-only A4 property brochure for a property page, designed to be printed in the
 * office and handed to walk-in clients. Hidden on screen; shown by the @media print
 * rules in globals.css. Always rendered, so printing works no matter which media tab
 * (Photos / Floorplan / Map) is open on screen.
 */
export function PrintBrochure({ property, settings, priceText }: PrintBrochureProps) {
  const images = property.images ?? [];
  const hero = images[0];
  const strip = images.slice(1, 1 + STRIP_PHOTOS);
  const priceLabel = property.status === "Sold" ? "Sold for" : property.priceQualifier;
  const hours = settings.officeHours || "Monday to Friday 9am – 5pm, Saturday 9am – 12pm";
  const website = settings.domain || "morganssales.co.uk";

  const specs: { label: string; value: string; Icon?: typeof BedDouble }[] = [
    { label: "Bedrooms", value: String(property.bedrooms), Icon: BedDouble },
    { label: "Bathrooms", value: String(property.bathrooms), Icon: Bath },
    { label: "Receptions", value: property.receptions != null ? String(property.receptions) : "On request", Icon: Sofa },
    {
      label: "Floor Area",
      value: property.sqft != null ? `${property.sqft.toLocaleString()} sq ft` : "On request",
      Icon: Maximize2,
    },
    { label: "Property Type", value: property.type },
    { label: "Tenure", value: property.tenure },
    { label: "Council Tax Band", value: property.councilTaxBand ? `Band ${property.councilTaxBand}` : "Available on request" },
    { label: "EPC Rating", value: property.epcRating ? `EPC ${property.epcRating}` : "Available on request" },
  ];

  return (
    <div className="print-brochure" aria-hidden="true">
      {/* Brand header */}
      <div className="print-header">
        <div className="print-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/brand/morgans-property-logo.png" alt="Morgan's Property" className="print-logo" />
          <p className="print-brand-sub">Sales &amp; Lettings</p>
        </div>
        <div className="print-contact">
          {settings.phone && (
            <p>
              <Phone className="print-icon" /> {settings.phone}
            </p>
          )}
          {settings.email && (
            <p>
              <Mail className="print-icon" /> {settings.email}
            </p>
          )}
          <p>
            <Globe className="print-icon" /> {website}
          </p>
          <p>
            <Clock className="print-icon" /> {hours}
          </p>
        </div>
      </div>

      {/* Title, status, price */}
      <div className="print-title-row">
        <div>
          <div className="print-badges">
            <span className="print-badge">{property.status}</span>
            <span className="print-meta">
              {property.type} · {property.postcode}
            </span>
          </div>
          <h1 className="print-title">{property.title}</h1>
          <p className="print-address">
            <MapPin className="print-icon" />
            {property.address}, {property.postcode}
          </p>
        </div>
        <div className="print-price">
          <p className="print-price-label">{priceLabel}</p>
          <p className="print-price-value">{priceText}</p>
        </div>
      </div>

      {/* Hero photo + compact secondary photo strip */}
      {hero && (
        <div className="print-photos">
          <div className="print-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={property.title} />
          </div>
          {strip.length > 0 && (
            <div className="print-strip" style={{ gridTemplateColumns: `repeat(${strip.length}, 1fr)` }}>
              {strip.map((src, i) => (
                <div key={src + i} className="print-strip-item">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${property.title} photo ${i + 2}`} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Key specs */}
      <section className="print-section">
        <h2>Key Details</h2>
        <div className="print-specs">
          {specs.map(({ label, value, Icon }) => (
            <div key={label} className="print-spec">
              <p className="print-spec-label">
                {Icon && <Icon className="print-icon" />} {label}
              </p>
              <p className="print-spec-value">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Key features */}
      {property.features.length > 0 && (
        <section className="print-section">
          <h2>Key Features</h2>
          <ul className="print-features">
            {property.features.map((f) => (
              <li key={f}>
                <CheckCircle2 className="print-icon" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Description */}
      <section className="print-section">
        <h2>About this property</h2>
        <p className="print-description">{property.description}</p>
      </section>

      {/* Floorplan image, if supplied */}
      {property.floorplanImageUrl && (
        <section className="print-section print-floorplan-section">
          <h2>Floorplan</h2>
          <div className="print-floorplan">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={property.floorplanImageUrl} alt={`Floorplan for ${property.title}`} />
          </div>
        </section>
      )}

      {/* Contact footer */}
      <div className="print-footer">
        <p className="print-footer-brand">
          <strong>Morgan&apos;s Property Sales &amp; Lettings</strong>
          {settings.location ? ` · ${settings.location}` : ""}
          {` · ` + [settings.phone, settings.email, website].filter(Boolean).join(" · ")}
        </p>
        <p>{hours} · 20-mile radius covering Nottinghamshire and Derbyshire</p>
        <p className="print-disclaimer">
          Particulars for guidance only — contact Morgan&apos;s Property to arrange a viewing.
        </p>
      </div>
    </div>
  );
}
