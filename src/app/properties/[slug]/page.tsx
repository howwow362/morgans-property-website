"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  Sofa,
  X,
} from "lucide-react";
import { usePropertyStore } from "@/lib/store";
import { formatGBP } from "@/lib/calculators";
import { InteractiveFloorplan } from "@/components/InteractiveFloorplan";
import { PropertyCalculators } from "@/components/PropertyCalculators";
import { PropertyShareActions } from "@/components/PropertyShareActions";
import { PrintBrochure } from "@/components/PrintBrochure";

const EPC_COLORS: Record<string, string> = {
  A: "bg-emerald-700 text-white",
  B: "bg-emerald-600 text-white",
  C: "bg-lime-600 text-white",
  D: "bg-amber-500 text-slate-950",
  E: "bg-orange-600 text-white",
};

export default function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { properties, favourites, toggleFavourite, addEnquiry, settings } = usePropertyStore();
  const property = properties.find((p) => p.slug === slug);

  const [mediaTab, setMediaTab] = useState<"photos" | "floorplan" | "map">("photos");
  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  if (!property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-950">Property not found</h1>
        <p className="text-slate-600 mt-2">
          This listing may have been removed or is no longer available. Please browse our other properties.
        </p>
        <Link
          href="/properties"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all properties
        </Link>
      </div>
    );
  }

  const isSaved = favourites.includes(property.id);
  const images = property.images.length > 0 ? property.images : [];
  const priceText =
    property.category === "rent"
      ? `${formatGBP(property.price)} pcm`
      : formatGBP(property.price);

  const bbox = `${property.lng - 0.015},${property.lat - 0.01},${property.lng + 0.015},${property.lat + 0.01}`;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${property.lat},${property.lng}`;

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSendError(null);
    setSending(true);
    const saved = await addEnquiry({
      type: "viewing",
      name,
      email,
      phone,
      propertyId: property.id,
      propertyTitle: property.title,
      preferredDate,
      message,
    });
    setSending(false);
    if (saved) {
      setSubmitted(true);
    } else {
      setSendError("Could not send your viewing request just now. Please try again, or call us on " + settings.phone + ".");
    }
  };

  return (
    <>
    <PrintBrochure property={property} settings={settings} priceText={priceText} />
    <div className="property-detail-page bg-slate-50 min-h-screen pb-20">
      {/* Top breadcrumb */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/properties"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to search
          </Link>

          <div className="flex items-center gap-2">
            {property.isSample && (
              <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                Sample Listing
              </span>
            )}
            <PropertyShareActions
              title={property.title}
              priceText={priceText}
              priceQualifier={
                property.category === "rent" || property.status === "Sold" ? undefined : property.priceQualifier
              }
            />
            <button
              type="button"
              onClick={() => toggleFavourite(property.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? "bg-rose-600 border-rose-600 text-white"
                  : "bg-white border-slate-200 text-slate-700 hover:border-rose-300 hover:text-rose-600"
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Title & Price Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full bg-emerald-900 text-white text-xs font-semibold">
                {property.status}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {property.type} · {property.postcode}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950">{property.title}</h1>
            <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-800" />
              {property.address}, {property.postcode}
            </p>
          </div>

          <div className="md:text-right">
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-500">
              {property.status === "Sold" ? "Sold for" : property.priceQualifier}
            </p>
            <p className="text-3xl sm:text-4xl font-bold text-slate-950">{priceText}</p>
          </div>
        </div>

        {/* Media Switcher Tabs (Photos / Floorplan / Interactive Map) */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {(
              [
                { id: "photos", label: `Photos (${images.length})` },
                { id: "floorplan", label: "Floorplan" },
                { id: "map", label: "Interactive Map" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setMediaTab(t.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  mediaTab === t.id
                    ? "bg-emerald-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {mediaTab === "photos" && images.length > 0 && (
            <div className="space-y-3">
              <div className="relative aspect-[16/9] max-h-[540px] w-full rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={images[photoIdx]}
                  alt={`${property.title} photo ${photoIdx + 1}`}
                  onClick={() => setLightboxOpen(true)}
                  className="w-full h-full object-cover cursor-zoom-in"
                />
                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((i) => (i - 1 + images.length) % images.length)}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((i) => (i + 1) % images.length)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/65 text-white text-xs font-semibold hover:bg-black/85 cursor-pointer"
                >
                  Open Fullscreen ({photoIdx + 1}/{images.length})
                </button>
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setPhotoIdx(i)}
                      className={`aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        i === photoIdx ? "border-emerald-800 ring-2 ring-emerald-800/30" : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {mediaTab === "floorplan" && (
            <InteractiveFloorplan
              rooms={property.floorplanRooms}
              floorplanImageUrl={property.floorplanImageUrl}
              title={property.title}
              sqft={property.sqft}
            />
          )}

          {mediaTab === "map" && (
            <div className="space-y-2">
              <div className="rounded-xl overflow-hidden border border-slate-200 h-[420px] bg-slate-100">
                <iframe
                  title={`Map of ${property.title}`}
                  src={osmUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
              <p className="text-xs text-slate-500">
                Interactive OpenStreetMap location for {property.town} ({property.postcode}).
              </p>
            </div>
          )}
        </div>

        {/* Main 2-column content + sticky viewing form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {/* Key Specs & UK Material Information */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-950 mb-4">Key Details &amp; UK Material Info</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-slate-100">
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <BedDouble className="w-3.5 h-3.5 text-emerald-800" /> Bedrooms
                  </p>
                  <p className="text-lg font-bold text-slate-950 mt-0.5">{property.bedrooms}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Bath className="w-3.5 h-3.5 text-emerald-800" /> Bathrooms
                  </p>
                  <p className="text-lg font-bold text-slate-950 mt-0.5">{property.bathrooms}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Sofa className="w-3.5 h-3.5 text-emerald-800" /> Receptions
                  </p>
                  <p className="text-lg font-bold text-slate-950 mt-0.5">{property.receptions ?? "On request"}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50">
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Maximize2 className="w-3.5 h-3.5 text-emerald-800" /> Floor Area
                  </p>
                  <p className="text-lg font-bold text-slate-950 mt-0.5">{property.sqft != null ? `${property.sqft.toLocaleString()} sq ft` : "On request"}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 text-sm">
                <div className="flex items-center justify-between sm:block">
                  <span className="text-xs text-slate-500 block">Tenure</span>
                  <span className="font-semibold text-slate-950">{property.tenure}</span>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <span className="text-xs text-slate-500 block">Council Tax Band</span>
                  <span className="font-semibold text-slate-950">{property.councilTaxBand ? `Band ${property.councilTaxBand}` : "Available on request"}</span>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <span className="text-xs text-slate-500 block">EPC Rating</span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold mt-0.5 ${
                      (property.epcRating && EPC_COLORS[property.epcRating]) || "bg-slate-800 text-white"
                    }`}
                  >
                    {property.epcRating ? `EPC ${property.epcRating}` : "Available on request"}
                  </span>
                </div>
              </div>
            </div>

            {/* Key Features */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-950 mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-800" />
                Key Features
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                {property.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Full Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-lg font-bold text-slate-950 mb-3">About this property</h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>
          </div>

          {/* Right column: Book a Viewing / Enquire form */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-xl font-bold text-slate-950">Book a Viewing</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enquire directly with Morgan&apos;s Property — saved straight to our team dashboard.
              </p>

              {submitted ? (
                <div className="mt-5 p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <p className="font-bold text-emerald-950 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    Viewing request received!
                  </p>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    Thank you, {name}. Your viewing enquiry for {property.title} has been
                    received and a member of our team will contact you shortly to confirm.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleEnquiry} className="mt-5 space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Telephone *
                    </label>
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="UK phone number"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-800" />
                      Preferred Viewing Day
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Message (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Buying position, preferred times, or questions..."
                      className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                  </div>
                  {sendError && (
                    <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                      {sendError}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full h-11 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {sending ? "Sending…" : "Request Viewing"}
                  </button>
                  <a
                    href="tel:+447523402437"
                    className="w-full h-11 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 hover:border-emerald-800"
                  >
                    Call Steven on 07523 402437
                  </a>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Mortgage & Stamp Duty Calculators (for sales properties) */}
        {property.category === "sale" && <PropertyCalculators defaultPrice={property.price} />}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={images[photoIdx]}
            alt={property.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-[92vw] object-contain rounded-lg"
          />
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoIdx((i) => (i - 1 + images.length) % images.length);
                }}
                aria-label="Previous photo"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPhotoIdx((i) => (i + 1) % images.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
    </>
  );
}
