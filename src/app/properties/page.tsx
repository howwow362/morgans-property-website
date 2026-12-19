"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Heart, LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import { usePropertyStore } from "@/lib/store";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyType } from "@/lib/types";

const TYPES: PropertyType[] = [
  "Detached",
  "Semi-Detached",
  "Terraced",
  "Bungalow",
  "Cottage",
  "Flat / Apartment",
];

function PropertiesContent() {
  const params = useSearchParams();
  const { properties, favourites } = usePropertyStore();

  const initialTab = (params.get("tab") as "all" | "sale" | "rent" | "sold") || "sale";
  const [tab, setTab] = useState<"all" | "sale" | "rent" | "sold">(
    ["all", "sale", "rent", "sold"].includes(initialTab) ? initialTab : "sale"
  );
  const [q, setQ] = useState(params.get("q") || "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") || "");
  const [minBeds, setMinBeds] = useState(params.get("minBeds") || "");
  const [type, setType] = useState(params.get("type") || "");
  const [sort, setSort] = useState<"newest" | "price-asc" | "price-desc">("newest");
  const [savedOnly, setSavedOnly] = useState(params.get("saved") === "1");
  const [view, setView] = useState<"grid" | "list">("grid");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return properties
      .filter((p) => {
        if (savedOnly && !favourites.includes(p.id)) return false;
        if (!savedOnly) {
          if (tab === "sale" && !(p.status === "For Sale" || p.status === "Sold STC")) return false;
          if (tab === "rent" && p.status !== "To Let") return false;
          if (tab === "sold" && !(p.status === "Sold" || p.status === "Sold STC")) return false;
        }
        if (query) {
          const hay = `${p.title} ${p.address} ${p.town} ${p.postcode} ${p.type}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        if (minPrice && p.price < Number(minPrice)) return false;
        if (maxPrice && p.price > Number(maxPrice)) return false;
        if (minBeds && p.bedrooms < Number(minBeds)) return false;
        if (type && p.type !== type) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === "price-asc") return a.price - b.price;
        if (sort === "price-desc") return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [properties, favourites, tab, q, minPrice, maxPrice, minBeds, type, sort, savedOnly]);

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                Property Search
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
                {savedOnly
                  ? "Your Saved Properties"
                  : tab === "rent"
                  ? "Properties to Let"
                  : tab === "sold"
                  ? "Recently Sold & Sold STC"
                  : "Properties for Sale"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "sale", label: "Buy" },
                  { id: "rent", label: "Rent" },
                  { id: "sold", label: "Sold" },
                  { id: "all", label: "All" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSavedOnly(false);
                    setTab(item.id);
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    !savedOnly && tab === item.id
                      ? "bg-emerald-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSavedOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  savedOnly
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Heart className={`w-4 h-4 ${savedOnly ? "fill-current" : ""}`} />
                Saved ({favourites.length})
              </button>
            </div>
          </div>

          {/* Filter bar */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search town, street or postcode..."
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
              />
            </div>

            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min price (£)"
              className="h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            />

            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max price (£)"
              className="h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            />

            <select
              value={minBeds}
              onChange={(e) => setMinBeds(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            >
              <option value="">Any bedrooms</option>
              <option value="1">1+ bedrooms</option>
              <option value="2">2+ bedrooms</option>
              <option value="3">3+ bedrooms</option>
              <option value="4">4+ bedrooms</option>
            </select>

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
            >
              <option value="">Any property type</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results toolbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <p className="text-sm text-slate-600 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-800" />
            Showing <strong className="text-slate-950">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "property" : "properties"}
          </p>

          <div className="flex items-center gap-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort properties"
              className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-800"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  view === "grid" ? "bg-emerald-900 text-white" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  view === "list" ? "bg-emerald-900 text-white" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <p className="text-lg font-semibold text-slate-900">No matching properties found</p>
            <p className="text-sm text-slate-500 mt-1">
              Try widening your price range, clearing your postcode filter, or switching tabs.
            </p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setMinPrice("");
                setMaxPrice("");
                setMinBeds("");
                setType("");
                setSavedOnly(false);
                setTab("all");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-5"
            }
          >
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} layout={view} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10 text-slate-500">Loading properties…</div>}>
      <PropertiesContent />
    </Suspense>
  );
}
