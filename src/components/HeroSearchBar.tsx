"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroSearchBar() {
  const router = useRouter();
  const [tab, setTab] = useState<"sale" | "rent" | "sold">("sale");
  const [q, setQ] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minBeds, setMinBeds] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set("tab", tab);
    if (q.trim()) params.set("q", q.trim());
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (minBeds) params.set("minBeds", minBeds);
    router.push(`/properties?${params.toString()}`);
  };

  const priceOptions =
    tab === "rent"
      ? [
          { value: "750", label: "Up to £750 pcm" },
          { value: "1000", label: "Up to £1,000 pcm" },
          { value: "1250", label: "Up to £1,250 pcm" },
          { value: "1500", label: "Up to £1,500 pcm" },
        ]
      : [
          { value: "175000", label: "Up to £175,000" },
          { value: "250000", label: "Up to £250,000" },
          { value: "350000", label: "Up to £350,000" },
          { value: "450000", label: "Up to £450,000" },
        ];

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-3 sm:p-4 max-w-4xl">
      <div className="flex items-center gap-1.5 mb-3">
        {(
          [
            { id: "sale", label: "Buy" },
            { id: "rent", label: "Rent" },
            { id: "sold", label: "Recently Sold" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setMaxPrice("");
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === item.id
                ? "bg-emerald-900 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <div className="sm:col-span-5">
          <label htmlFor="hero-q" className="sr-only">
            Location or postcode
          </label>
          <input
            id="hero-q"
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Area or postcode (e.g. Selston, NG16, Eastwood)"
            className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
          />
        </div>

        <div className="sm:col-span-3">
          <label htmlFor="hero-price" className="sr-only">
            Maximum price
          </label>
          <select
            id="hero-price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
          >
            <option value="">Any max price</option>
            {priceOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="hero-beds" className="sr-only">
            Minimum bedrooms
          </label>
          <select
            id="hero-beds"
            value={minBeds}
            onChange={(e) => setMinBeds(e.target.value)}
            className="w-full h-12 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:bg-white"
          >
            <option value="">Any beds</option>
            <option value="1">1+ bed</option>
            <option value="2">2+ beds</option>
            <option value="3">3+ beds</option>
            <option value="4">4+ beds</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full h-12 px-4 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </form>
    </div>
  );
}
