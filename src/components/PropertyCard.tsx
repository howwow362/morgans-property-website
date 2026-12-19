"use client";

import Link from "next/link";
import { useState } from "react";
import { Bath, BedDouble, ChevronLeft, ChevronRight, Heart, Maximize2, Sofa } from "lucide-react";
import { Property } from "@/lib/types";
import { formatGBP } from "@/lib/calculators";
import { usePropertyStore } from "@/lib/store";

const STATUS_STYLE: Record<Property["status"], string> = {
  "For Sale": "bg-emerald-900 text-white",
  "To Let": "bg-sky-900 text-white",
  "Sold STC": "bg-amber-600 text-white",
  Sold: "bg-slate-900 text-lime-300",
};

export function PropertyCard({
  property,
  layout = "grid",
}: {
  property: Property;
  layout?: "grid" | "list";
}) {
  const [imgIdx, setImgIdx] = useState(0);
  const { favourites, toggleFavourite } = usePropertyStore();
  const isSaved = favourites.includes(property.id);
  const totalImages = property.images.length || 1;

  const prevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i - 1 + totalImages) % totalImages);
  };

  const nextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIdx((i) => (i + 1) % totalImages);
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavourite(property.id);
  };

  const priceText =
    property.category === "rent"
      ? `${formatGBP(property.price)} pcm`
      : formatGBP(property.price);

  const isList = layout === "list";

  return (
    <article
      className={`group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all ${
        isList ? "grid grid-cols-1 md:grid-cols-12" : "flex flex-col"
      }`}
    >
      <div
        className={`relative overflow-hidden bg-slate-100 ${
          isList ? "md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[240px]" : "aspect-[16/10]"
        }`}
      >
        <Link href={`/properties/${property.slug}`} className="block w-full h-full">
          <img
            src={property.images[imgIdx] || property.images[0]}
            alt={property.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${STATUS_STYLE[property.status]}`}
          >
            {property.status}
          </span>
          {property.isSample && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-700 border border-slate-200 shadow-sm">
              Sample Listing
            </span>
          )}
        </div>

        {/* Favourite button */}
        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? "Remove from saved properties" : "Save property"}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors ${
            isSaved
              ? "bg-rose-600 text-white"
              : "bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600"
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
        </button>

        {/* Multi-photo controls */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-black/75"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-black/75"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/45 px-2 py-1 rounded-full">
              {property.images.slice(0, 5).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIdx(idx);
                  }}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === imgIdx ? "w-4 bg-white" : "w-1.5 bg-white/55 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className={`p-5 flex flex-col justify-between flex-1 ${isList ? "md:col-span-7" : ""}`}>
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold text-slate-950 tracking-tight">{priceText}</p>
            <span className="text-xs font-medium text-slate-500">
              {property.status === "Sold" && property.soldDate
                ? `Sold ${property.soldDate}`
                : property.priceQualifier}
            </span>
          </div>

          <Link href={`/properties/${property.slug}`} className="block mt-1.5 group/title">
            <h3 className="text-[17px] font-semibold text-slate-900 group-hover/title:text-emerald-800 transition-colors line-clamp-1">
              {property.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {property.type} · {property.postcode}
            </p>
          </Link>

          <p className={`text-sm text-slate-600 mt-3 leading-relaxed ${isList ? "line-clamp-3" : "line-clamp-2"}`}>
            {property.summary}
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1" title="Bedrooms">
              <BedDouble className="w-4 h-4 text-emerald-800" />
              {property.bedrooms}
            </span>
            <span className="inline-flex items-center gap-1" title="Bathrooms">
              <Bath className="w-4 h-4 text-emerald-800" />
              {property.bathrooms}
            </span>
            {property.receptions != null && (
              <span className="inline-flex items-center gap-1" title="Receptions">
                <Sofa className="w-4 h-4 text-emerald-800" />
                {property.receptions}
              </span>
            )}
            {property.sqft != null && (
              <span className="hidden sm:inline-flex items-center gap-1" title="Floor area">
                <Maximize2 className="w-3.5 h-3.5 text-emerald-800" />
                {property.sqft.toLocaleString()} sq ft
              </span>
            )}
          </div>
          <Link
            href={`/properties/${property.slug}`}
            className="text-xs font-semibold text-emerald-900 hover:text-emerald-700 shrink-0"
          >
            View home →
          </Link>
        </div>
      </div>
    </article>
  );
}
