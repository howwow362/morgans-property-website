import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, Phone, Train } from "lucide-react";
import { AREA_GUIDES } from "@/data/seed";
import { AREA_TOWNS, COVERAGE_TEXT, PHONE } from "@/data/areaTowns";

export const metadata: Metadata = {
  title: "Areas Covered: Estate & Letting Agents across Nottinghamshire & Derbyshire",
  description: `Morgan's Property covers ${COVERAGE_TEXT}, including Selston, Eastwood, Heanor, Alfreton, Hucknall, Ripley and Mansfield. Local estate and letting agents offering free, no-obligation valuations.`,
  alternates: { canonical: "https://morganssales.co.uk/areas" },
};

const TOWN_SLUGS = new Set(AREA_TOWNS.map((t) => t.slug));

export default function AreasPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
            Areas Covered
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Estate &amp; Letting Agents across Nottinghamshire &amp; Derbyshire
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            From our base in Selston, Morgan&apos;s Property helps sellers and landlords across{" "}
            {COVERAGE_TEXT}. Choose your town below for local information, or{" "}
            <Link href="/valuation" className="font-semibold text-emerald-900 hover:text-emerald-700">
              request a free, no-obligation valuation
            </Link>
            .
          </p>
        </div>

        {/* Town landing pages */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
          {AREA_TOWNS.map((town) => (
            <Link
              key={town.slug}
              href={`/areas/${town.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:border-emerald-700 transition-colors flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-slate-900">
                <img
                  src={town.image}
                  alt={`Homes in ${town.name}`}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-lime-300 text-slate-950 text-[11px] font-bold">
                    {town.postcode}
                  </span>
                  {town.homeBase && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-900 text-lime-300 text-[11px] font-bold">
                      Home base
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-xl font-bold text-slate-950">
                  Estate &amp; Letting Agents in {town.name}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 flex-1">{town.tagline}</p>
                <span className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-emerald-900">
                  {town.name} area page <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
          <div className="rounded-2xl bg-emerald-900 text-white p-6 flex flex-col justify-center">
            <h2 className="text-xl font-bold">Somewhere else nearby?</h2>
            <p className="text-sm text-emerald-50 mt-2">
              We cover villages and towns across {COVERAGE_TEXT}. Call{" "}
              <a href="tel:+447523402437" className="font-semibold text-lime-300">
                {PHONE}
              </a>{" "}
              to check your area.
            </p>
            <Link
              href="/valuation"
              className="inline-flex items-center justify-center gap-2 mt-5 px-4 py-2.5 rounded-xl bg-lime-300 text-slate-950 text-sm font-bold hover:bg-lime-200"
            >
              Free valuation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="max-w-2xl mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
            Local Knowledge
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
            Nottinghamshire &amp; Derbyshire Border Area Guides
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            {COVERAGE_TEXT.charAt(0).toUpperCase() + COVERAGE_TEXT.slice(1)}. Explore our local area
            guides below.
          </p>
        </div>

        <div className="space-y-8">
          {AREA_GUIDES.map((area) => (
            <article
              key={area.slug}
              id={area.slug}
              className="scroll-mt-24 bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xs"
            >
              <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto bg-slate-100">
                <img
                  src={area.image}
                  alt={area.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-900 text-lime-300 text-xs font-bold">
                      {area.postcode}
                    </span>
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-800" />
                      Local Area Guide
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">{area.name}</h2>
                  <p className="text-sm font-medium text-emerald-800 mt-1">{area.tagline}</p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">{area.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {area.highlights.map((h) => (
                      <span
                        key={h}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                    <p className="flex items-start gap-1.5">
                      <Train className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-900">Commute:</strong> {area.commute}
                      </span>
                    </p>
                    <p>
                      <strong className="text-slate-900">Typical Homes:</strong> {area.propertyMix}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {TOWN_SLUGS.has(area.slug) && (
                    <Link
                      href={`/areas/${area.slug}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-lime-300 text-slate-950 text-sm font-bold hover:bg-lime-200"
                    >
                      {area.name} area page <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  <Link
                    href={`/properties?q=${encodeURIComponent(area.name)}`}
                    className="px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
                  >
                    Homes in {area.name}
                  </Link>
                  <Link
                    href="/valuation"
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
                  >
                    Value my {area.name} home
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 text-sm text-slate-600 flex items-center gap-2">
          <Phone className="w-4 h-4 text-emerald-800" />
          Questions about selling or letting in your area? Call {PHONE}.
        </p>
      </div>
    </div>
  );
}
