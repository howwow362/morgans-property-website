import {
  Bath,
  BedDouble,
  CheckCircle2,
  Clock,
  Globe,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Sofa,
} from "lucide-react";
import type { AgencySettings, Property } from "@/lib/types";

interface PrintBrochureProps {
  property: Property;
  settings: AgencySettings;
  priceText: string;
}

const LOGO = "/images/brand/morgans-property-logo.png";
const GALLERY_PER_PAGE = 6;

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

/**
 * Print-only multi-page A4 property brochure, designed to be printed in the office and
 * handed to walk-in clients:
 *   Page 1  – front cover: brand banner, large main (first) photo, status, title, price, key specs
 *   Page 2+ – key features and full description
 *   Next    – complete photo gallery: ALL remaining photos, 6 large photos per page
 *   Last    – floorplan (if supplied) with the branded contact footer
 * Hidden on screen (kept off-screen rather than display:none so the browser still
 * loads every photo); shown by the @media print rules in globals.css.
 */
export function PrintBrochure({ property, settings, priceText }: PrintBrochureProps) {
  const images = property.images ?? [];
  const hero = images[0];
  // Every photo after the main cover photo – no cap.
  const gallery = images.slice(1);
  const galleryPages = chunk(gallery, GALLERY_PER_PAGE);
  const priceLabel = property.status === "Sold" ? "Sold for" : property.priceQualifier;
  const hours = settings.officeHours || "Monday to Friday 9am – 5pm, Saturday 9am – 12pm";
  const website = settings.domain || "morganssales.co.uk";

  const specs: { label: string; value: string; Icon?: typeof BedDouble }[] = [
    { label: "Bedrooms", value: String(property.bedrooms), Icon: BedDouble },
    { label: "Bathrooms", value: String(property.bathrooms), Icon: Bath },
    { label: "Receptions", value: property.receptions != null ? String(property.receptions) : "On request", Icon: Sofa },
    {
      label: "Floor Area",
      value: property.sqft != null ? (property.sqft.toLocaleString() + " sq ft") : "On request",
      Icon: Maximize2,
    },
    { label: "Property Type", value: property.type },
    { label: "Tenure", value: property.tenure },
    { label: "Council Tax Band", value: property.councilTaxBand ? ("Band " + property.councilTaxBand) : "Available on request" },
    { label: "EPC Rating", value: property.epcRating ? ("EPC " + property.epcRating) : "Available on request" },
  ];

  const contactBits = [settings.phone, settings.email, website].filter(Boolean).join(" · ");

  const RunningHeader = ({ section }: { section: string }) => (
    <div className="pb-runhead">
      <div className="pb-runhead-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO} alt="Morgan's Property" className="pb-runhead-logo" loading="eager" decoding="sync" />
        <span className="pb-runhead-sub">Sales &amp; Lettings</span>
      </div>
      <div className="pb-runhead-prop">
        <p className="pb-runhead-title">{property.title}</p>
        <p className="pb-runhead-price">
          {section} · {priceLabel ? priceLabel + " " : ""}
          {priceText}
        </p>
      </div>
    </div>
  );

  const Footer = () => (
    <div className="pb-footer">
      <p className="pb-footer-brand">
        <strong>Morgan&apos;s Property Sales &amp; Lettings</strong>
        {settings.location ? " · " + settings.location : ""}
        {contactBits ? " · " + contactBits : ""}
      </p>
      <p>{hours} · 20-mile radius covering Nottinghamshire and Derbyshire</p>
      <p className="pb-disclaimer">
        Particulars for guidance only — contact Morgan&apos;s Property to arrange a viewing.
      </p>
    </div>
  );

  return (
    <div className="print-brochure" aria-hidden="true">
      {/* ---------- Page 1: Front cover ---------- */}
      <section className="pb-page pb-cover">
        <div className="pb-cover-banner">
          <div className="pb-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="Morgan's Property" className="pb-cover-logo" loading="eager" decoding="sync" />
            <p className="pb-brand-sub">Sales &amp; Lettings</p>
          </div>
          <div className="pb-cover-contact">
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

        {hero && (
          <div className="pb-cover-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={property.title} loading="eager" decoding="sync" />
          </div>
        )}

        <div className="pb-cover-info">
          <div className="pb-badges">
            <span className="pb-badge">{property.status}</span>
            <span className="pb-meta">
              {property.type} · {property.postcode}
            </span>
          </div>
          <div className="pb-cover-title-row">
            <div>
              <h1 className="pb-cover-title">{property.title}</h1>
              <p className="pb-cover-address">
                <MapPin className="print-icon" />
                {property.address}, {property.postcode}
              </p>
            </div>
            <div className="pb-cover-price">
              {priceLabel && <p className="pb-price-label">{priceLabel}</p>}
              <p className="pb-price-value">{priceText}</p>
            </div>
          </div>
        </div>

        <div className="pb-specs pb-cover-specs">
          {specs.map(({ label, value, Icon }) => (
            <div key={label} className="pb-spec">
              <p className="pb-spec-label">
                {Icon && <Icon className="print-icon" />} {label}
              </p>
              <p className="pb-spec-value">{value}</p>
            </div>
          ))}
        </div>

        <div className="pb-cover-cta">
          <span className="pb-cover-cta-title">Arrange a Viewing</span>
          <span className="pb-cover-cta-bits">
            {[settings.phone && "Call " + settings.phone, settings.email, website].filter(Boolean).join("   ·   ")}
          </span>
        </div>
      </section>

      {/* ---------- Page 2: Full details & key features ---------- */}
      <section className="pb-page pb-details">
        <RunningHeader section="Property Details" />

        {property.features.length > 0 && (
          <div className="pb-section pb-features-box">
            <h2>Key Features</h2>
            <ul className="pb-features">
              {property.features.map((f) => (
                <li key={f}>
                  <CheckCircle2 className="print-icon" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="pb-section">
          <h2>Full Property Description</h2>
          <p className="pb-description">{property.description}</p>
        </div>

        <div className="pb-section">
          <h2>Property Specifications</h2>
          <div className="pb-specs">
            {specs.map(({ label, value, Icon }) => (
              <div key={label} className="pb-spec">
                <p className="pb-spec-label">
                  {Icon && <Icon className="print-icon" />} {label}
                </p>
                <p className="pb-spec-value">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {gallery.length === 0 && !property.floorplanImageUrl && <Footer />}
      </section>

      {/* ---------- Photo gallery: ALL remaining photos ---------- */}
      {galleryPages.map((page, pi) => {
        const isLastGallery = pi === galleryPages.length - 1;
        return (
          <section key={"gallery-" + pi} className="pb-page pb-gallery">
            <RunningHeader
              section={galleryPages.length > 1 ? ("Photo Gallery (" + (pi + 1) + " of " + galleryPages.length + ")") : "Photo Gallery"}
            />
            {pi === 0 && <h2 className="pb-gallery-heading">Property Gallery</h2>}
            <div className={"pb-gallery-grid" + (page.length === 1 ? " pb-gallery-grid-single" : "")}>
              {page.map((src, i) => {
                const n = pi * GALLERY_PER_PAGE + i + 2;
                return (
                  <figure key={src + i} className="pb-gallery-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={property.title + " photo " + n} loading="eager" decoding="sync" />
                    <figcaption>
                      Photo {n} of {images.length}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
            {isLastGallery && !property.floorplanImageUrl && <Footer />}
          </section>
        );
      })}

      {/* ---------- Final page: Floorplan ---------- */}
      {property.floorplanImageUrl && (
        <section className="pb-page pb-floorplan-page">
          <RunningHeader section="Floorplan" />
          <h2 className="pb-gallery-heading">Floorplan</h2>
          <div className="pb-floorplan">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={property.floorplanImageUrl} alt={"Floorplan for " + property.title} loading="eager" decoding="sync" />
          </div>
          <p className="pb-floorplan-note">Floorplan not to scale. Measurements are approximate.</p>
          <Footer />
        </section>
      )}
    </div>
  );
}
