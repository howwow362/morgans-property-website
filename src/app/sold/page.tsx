"use client";

import Link from "next/link";
import { usePropertyStore } from "@/lib/store";
import { PropertyCard } from "@/components/PropertyCard";

export default function SoldPage() {
  const { properties } = usePropertyStore();
  const soldItems = properties.filter((p) => p.status === "Sold" || p.status === "Sold STC");

  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Completed &amp; Under Offer
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
              Recently Sold Properties
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              See examples of homes sold across Selston, Eastwood, Heanor, and surrounding
              Nottinghamshire towns. Sample listings are clearly labelled and can be replaced with
              your completed sales in /admin.
            </p>
          </div>
          <Link
            href="/valuation"
            className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 shrink-0"
          >
            Thinking of selling? Get a valuation
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {soldItems.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </div>
    </div>
  );
}
