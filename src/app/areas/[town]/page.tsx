import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Home,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Train,
} from "lucide-react";
import {
  AREA_TOWNS,
  COVERAGE_TEXT,
  EMAIL,
  OPENING_HOURS,
  PHONE,
  SITE_URL,
  getAreaTown,
} from "@/data/areaTowns";

interface TownPageProps {
  params: Promise<{ town: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return AREA_TOWNS.map((t) => ({ town: t.slug }));
}

export async function generateMetadata({ params }: TownPageProps): Promise<Metadata> {
  const { town } = await params;
  const area = getAreaTown(town);
  if (!area) return { title: "Area not found" };
  const title = `Estate & Letting Agents in ${area.name} (${area.postcode})`;
  const description = `Selling or letting in ${area.name}, ${area.postcode}? Morgan's Property is an independent estate and letting agent based in Selston, within ${COVERAGE_TEXT}. Book a free, no-obligation valuation on ${PHONE}.`;
  const url = `${SITE_URL}/areas/${area.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | Morgan's Property`,
      description,
      url,
      siteName: "Morgan's Property",
      locale: "en_GB",
      type: "website",
    },
  };
}

export default async function TownPage({ params }: TownPageProps) {
  const { town } = await params;
  const area = getAreaTown(town);
  if (!area) notFound();

  const others = AREA_TOWNS.filter((t) => t.slug !== area.slug);
  const nearby = area.nearbyTowns
    .map((slug) => getAreaTown(slug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "@id": `${SITE_URL}/areas/${area.slug}#agent`,
    name: "Morgan's Property",
    description: `Independent estate and letting agents serving ${area.name} (${area.postcode}), within ${COVERAGE_TEXT}.`,
    url: `${SITE_URL}/areas/${area.slug}`,
    telephone: "+447523402437",
    email: EMAIL,
    image: `${SITE_URL}/images/brand/morgans-property-logo.png`,
    areaServed: [
      { "@type": "City", name: area.name },
      ...area.nearby.map((n) => ({ "@type": "Place", name: n })),
      { "@type": "AdministrativeArea", name: "Nottinghamshire" },
      { "@type": "AdministrativeArea", name: "Derbyshire" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "17:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:00",
        closes: "12:00",
      },
    ],
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Areas Covered", item: `${SITE_URL}/areas` },
      {
        "@type": "ListItem",
        position: 3,
        name: area.name,
        item: `${SITE_URL}/areas/${area.slug}`,
      },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: area.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {[jsonLd, breadcrumbLd, faqLd].map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
        />
      ))}

      {/* Hero */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <img
          src={area.image}
          alt={`Homes in ${area.name}`}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 mb-5 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/areas" className="hover:text-white">Areas Covered</Link>
            <span>/</span>
            <span className="text-lime-300">{area.name}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-full bg-lime-300 text-slate-950 text-xs font-bold">
              {area.postcode}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-900/80 text-emerald-100 text-xs font-semibold">
              {area.county}
            </span>
            {area.homeBase && (
              <span className="px-2.5 py-1 rounded-full border border-lime-300/60 text-lime-300 text-xs font-semibold">
                Home base
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold max-w-3xl">
            Estate &amp; Letting Agents in {area.name}
          </h1>
          <p className="text-base sm:text-lg text-slate-200 mt-4 max-w-2xl">{area.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/valuation"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-lime-300 text-slate-950 text-sm font-bold hover:bg-lime-200"
            >
              Free {area.name} valuation <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="tel:+447523402437"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/30 text-white text-sm font-semibold hover:bg-white/10"
            >
              <Phone className="w-4 h-4" /> {PHONE}
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-2xl font-bold text-slate-950">
              Local estate and letting agents for {area.name}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">{area.intro}</p>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Morgan&apos;s Property is an independent estate and letting agency based in Selston, serving
              sellers, landlords, buyers and tenants across {COVERAGE_TEXT}, including {area.name} and
              nearby {area.nearby.slice(0, -1).join(", ")} and {area.nearby[area.nearby.length - 1]}.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {area.nearby.map((n) => (
                <span key={n} className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                  {n}
                </span>
              ))}
            </div>
            <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-600">
              <p className="flex items-start gap-2">
                <Train className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Getting around:</strong> {area.links}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Home className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">Typical homes:</strong> {area.propertyMix}
                </span>
              </p>
            </div>
          </article>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <article className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <span className="w-10 h-10 rounded-xl bg-emerald-900 text-lime-300 flex items-center justify-center mb-4">
                <Home className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-950">Selling in {area.name}</h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{area.sellers}</p>
              <Link
                href="/valuation"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
              >
                Get a free valuation <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
            <article className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <span className="w-10 h-10 rounded-xl bg-emerald-900 text-lime-300 flex items-center justify-center mb-4">
                <KeyRound className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-bold text-slate-950">Landlords in {area.name}</h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">{area.landlords}</p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 mt-4 text-sm font-semibold text-emerald-900 hover:text-emerald-700"
              >
                Talk to us about letting <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          </div>

          <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-2xl font-bold text-slate-950">{area.name} property FAQs</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {area.faqs.map((f) => (
                <div key={f.q} className="py-4">
                  <h3 className="font-semibold text-slate-900">{f.q}</h3>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-2xl bg-emerald-900 text-white p-6 sm:p-8">
            <h2 className="text-2xl font-bold">
              Book your free, no-obligation valuation in {area.name}
            </h2>
            <p className="text-sm sm:text-base text-emerald-50 mt-2 max-w-2xl">
              Whether you are selling or letting, find out what your {area.name} property could be worth.
              There is no obligation to instruct us.
            </p>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-emerald-50">
              {["Free and no obligation", "Local pricing advice", "Sales and lettings valuations", "Clear next steps"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-lime-300 shrink-0" /> {item}
                  </li>
                )
              )}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/valuation"
                className="px-5 py-3 rounded-xl bg-lime-300 text-slate-950 text-sm font-bold hover:bg-lime-200"
              >
                Request a free valuation
              </Link>
              <Link
                href={`/properties?q=${encodeURIComponent(area.name)}`}
                className="px-5 py-3 rounded-xl border border-white/30 text-white text-sm font-semibold hover:bg-white/10"
              >
                View properties in {area.name}
              </Link>
            </div>
          </article>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-950">Contact Morgan&apos;s Property</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-800 shrink-0" />
                <a href="tel:+447523402437" className="hover:text-emerald-900 font-medium">{PHONE}</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-800 shrink-0" />
                <a href={`mailto:${EMAIL}`} className="hover:text-emerald-900 font-medium break-all">{EMAIL}</a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>{OPENING_HOURS}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>Based in Selston, {COVERAGE_TEXT}</span>
              </li>
            </ul>
            <Link
              href="/valuation"
              className="mt-5 block text-center px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              Free valuation
            </Link>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-950">Nearby areas</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {nearby.map((t) => (
                <li key={t.slug}>
                  <Link href={`/areas/${t.slug}`} className="flex items-center justify-between text-slate-700 hover:text-emerald-900">
                    <span>Estate &amp; letting agents in {t.name}</span>
                    <span className="text-xs text-slate-400">{t.postcode}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <h3 className="text-sm font-semibold text-slate-900 mt-5 pt-4 border-t border-slate-100">
              All areas covered
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {others.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/areas/${t.slug}`}
                    className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    {t.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/areas"
                  className="inline-block px-3 py-1 rounded-full bg-emerald-900 text-lime-300 text-xs font-semibold"
                >
                  Areas Covered
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
