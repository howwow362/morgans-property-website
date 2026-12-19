"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Home,
  LineChart,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react";
import { usePropertyStore } from "@/lib/store";
import { AREA_GUIDES, HUB_ARTICLES } from "@/data/seed";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { PropertyCard } from "@/components/PropertyCard";
import { formatGBP } from "@/lib/calculators";

export default function HomePage() {
  const { properties } = usePropertyStore();

  const recentlySold = properties.filter((p) => p.status === "Sold" || p.status === "Sold STC").slice(0, 3);
  const featuredActive = properties
    .filter((p) => p.status === "For Sale" || p.status === "To Let")
    .slice(0, 6);

  return (
    <div>
      {/* Hero section — clean, high-impact, Coppenwall-inspired rhythm */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/70 to-slate-950/90" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-lime-300 text-xs font-semibold tracking-wide uppercase mb-6">
              <MapPin className="w-3.5 h-3.5" />
              Selston &amp; Nottinghamshire · NG16
            </span>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.06] text-white">
              Morgan&apos;s <span className="mp-highlight text-white">Property.</span>
              <span className="block text-2xl sm:text-4xl lg:text-[42px] font-semibold text-slate-200 mt-3 leading-snug">
                Estate &amp; Letting Agents built for faster, clearer moves.
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Independent local expertise across Selston, Eastwood, Heanor, Alfreton,
              Kirkby-in-Ashfield, and Hucknall — paired with instant valuations and a live client
              dashboard that keeps every viewing and milestone in your pocket.
            </p>
          </div>

          <div className="mt-9">
            <HeroSearchBar />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-300">
            <Link
              href="/valuation"
              className="inline-flex items-center gap-1.5 text-lime-300 font-semibold hover:text-lime-200"
            >
              <Sparkles className="w-4 h-4" />
              Get an instant online valuation →
            </Link>
            <span className="text-slate-500 hidden sm:inline">•</span>
            <Link href="/dashboard" className="hover:text-white transition-colors">
              Already selling with us? Open your Client Portal →
            </Link>
          </div>
        </div>
      </section>

      {/* Recently Sold showcase strip */}
      <section className="bg-slate-50 border-b border-slate-200/80 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                Local Track Record
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">Recently sold.</h2>
            </div>
            <Link
              href="/sold"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
            >
              View all sold properties <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentlySold.map((prop) => (
              <Link
                key={prop.id}
                href={`/properties/${prop.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all"
              >
                <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={prop.images[0]}
                    alt={prop.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-950 text-lime-300">
                      {prop.status}
                    </span>
                    {prop.isSample && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-700">
                        Sample Listing
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <p className="text-lg font-bold text-slate-950">{formatGBP(prop.price)}</p>
                  <h3 className="font-semibold text-slate-900 mt-1 group-hover:text-emerald-800 transition-colors">
                    {prop.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {prop.type} · {prop.bedrooms} bedrooms
                    {prop.soldDate ? ` · Sold ${prop.soldDate}` : ""}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties Grid */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                Available Homes
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
                Find your next home.
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                Preview multiple photos right on each card, save your favourites, or open full
                floorplans, maps, and calculators.
              </p>
            </div>
            <Link
              href="/properties"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 hover:border-emerald-800 hover:text-emerald-900 transition-colors"
            >
              Browse all listings <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredActive.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Client Dashboard Highlight ("Your move. In your pocket.") */}
      <section className="bg-emerald-950 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
              Your Move. All In One Place.
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold leading-tight">
              Your move. In your pocket.
            </h2>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              No more chasing updates by phone. Every Morgan&apos;s Property seller and landlord
              gets access to a clean online portal showing upcoming viewings, genuine buyer
              feedback, compliance documents, and live sale progression from instruction to
              completion.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {[
                "Live viewing calendar & instant viewer feedback",
                "Step-by-step sale progression tracker",
                "Downloadable EPC, floorplans & marketing stats anytime",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-lime-300 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-lime-300 text-slate-950 font-bold text-sm hover:bg-lime-200 transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                See the Client Portal in action
              </Link>
              <Link
                href="/valuation"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                Book a free valuation
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white/10 backdrop-blur rounded-2xl border border-white/15 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-lime-300 font-semibold">
                    Live Portal Preview
                  </p>
                  <p className="font-bold text-lg text-white mt-0.5">
                    Nottingham Road, Selston (Demo)
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-lime-300/20 text-lime-300 text-xs font-semibold">
                  Offer Accepted
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Portal Views", value: "1,420" },
                  { label: "Viewings Held", value: "9" },
                  { label: "Saved Searches", value: "38" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-slate-950/50 rounded-xl p-3.5 border border-white/10">
                    <p className="text-xs text-slate-400">{stat.label}</p>
                    <p className="text-xl font-bold text-white mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs text-slate-300 font-medium mb-2.5">Sale Progression</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {["Instructed", "Viewings", "Offer", "Legal", "Exchange", "Complete"].map(
                    (step, i) => (
                      <div key={step} className="space-y-1.5">
                        <div
                          className={`h-2 rounded-full ${
                            i < 4 ? "bg-lime-300" : "bg-white/15"
                          }`}
                        />
                        <p className="text-[10px] text-slate-300 truncate">{step}</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Morgan's Property */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Independent Local Agency
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
              Why move with Morgan&apos;s Property?
            </h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              Rooted in Selston and hands-on across Nottinghamshire, we combine local street-level
              knowledge with modern property marketing and transparent communication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Compass,
                title: "True NG16 & local focus",
                desc: "We know the streets, schools, and buyer demand across Selston, Eastwood, Heanor, Alfreton, Kirkby, and Hucknall.",
              },
              {
                icon: Home,
                title: "Standout presentation",
                desc: "Crisp photography, clear floorplans, interactive maps, and fast mobile-first listing pages that convert enquiries.",
              },
              {
                icon: LineChart,
                title: "Honest, evidence-led pricing",
                desc: "Straight-talking valuations backed by comparable local sales — never inflated just to win an instruction.",
              },
              {
                icon: ShieldCheck,
                title: "Dedicated progression",
                desc: "From first viewing to key handover, we stay close to buyers, sellers, and solicitors to keep chains moving.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-900/10 text-emerald-900 flex items-center justify-center mb-4">
                  <card.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-950 text-lg">{card.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Honest Client Reviews Slot (no fabricated testimonials) */}
      <section className="py-14 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1 text-amber-500 mb-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
                <span className="text-xs font-semibold text-slate-500 ml-2 uppercase tracking-wider">
                  Verified Reviews Slot
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
                Real client reviews, never invented.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                This section is ready to connect directly to Morgan&apos;s Property&apos;s Google
                Business Profile or Trustpilot feed so verified client reviews appear here
                automatically as instructions complete.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/valuation"
                className="px-5 py-3 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors"
              >
                Request a Valuation
              </Link>
              <Link
                href="/contact"
                className="px-5 py-3 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Local Area Guides strip */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                Nottinghamshire &amp; Derbyshire Border
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
                Explore our local areas.
              </h2>
            </div>
            <Link
              href="/areas"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
            >
              All 6 area guides <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AREA_GUIDES.map((area) => (
              <Link
                key={area.slug}
                href={`/areas#${area.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[16/10] bg-slate-900 flex items-end p-5"
              >
                <img
                  src={area.image}
                  alt={area.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
                <div className="relative z-10">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-lime-300 text-slate-950 text-[11px] font-bold mb-2">
                    {area.postcode}
                  </span>
                  <h3 className="text-xl font-bold text-white">{area.name}</h3>
                  <p className="text-xs text-slate-200 mt-1 line-clamp-2">{area.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Property News / Hub */}
      <section className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
                Property Hub
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-1">
                Advice for movers &amp; landlords.
              </h2>
            </div>
            <Link
              href="/hub"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
            >
              Visit the Hub <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {HUB_ARTICLES.map((post) => (
              <Link
                key={post.slug}
                href={`/hub#${post.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                      <span>{post.category}</span>
                      <span className="text-slate-400">{post.readTime}</span>
                    </div>
                    <h3 className="font-bold text-slate-950 mt-2 leading-snug group-hover:text-emerald-800 transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-semibold text-emerald-900">Read guide →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
