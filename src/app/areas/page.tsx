import Link from "next/link";
import { MapPin, Train } from "lucide-react";
import { AREA_GUIDES } from "@/data/seed";

export const metadata = {
  title: "Local Area Guides",
  description:
    "Morgan's Property covers a 20-mile radius from Ball Hill, Heanor across Nottinghamshire & Derbyshire. Explore our local area guides.",
};

export default function AreasPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
            Local Knowledge
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
            Nottinghamshire &amp; Derbyshire Border Area Guides
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Covering a 20-mile radius from Ball Hill, Heanor across Nottinghamshire &amp;
            Derbyshire. Explore our local area guides below.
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
      </div>
    </div>
  );
}
