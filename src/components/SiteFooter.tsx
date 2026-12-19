"use client";

import Link from "next/link";
import { Building2, Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { usePropertyStore } from "@/lib/store";

export function SiteFooter() {
  const { settings } = usePropertyStore();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-emerald-800 text-lime-300 flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </span>
              <div className="leading-tight">
                <span className="block font-bold text-white text-lg">Morgan&apos;s Property</span>
                <span className="block text-[10px] uppercase tracking-[0.14em] text-emerald-300 font-semibold">
                  Sales &amp; Lettings
                </span>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Independent local estate and letting agency based in Selston, serving buyers, sellers,
              landlords, and tenants across Nottinghamshire and the Derbyshire border.
            </p>
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 text-slate-300">
                <MapPin className="w-4 h-4 text-lime-300 shrink-0" />
                {settings.location}
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Phone className="w-4 h-4 text-lime-300 shrink-0" />
                {settings.phone ? (
                  <a href="tel:+447523402437" className="hover:text-white">
                    {settings.phone}
                  </a>
                ) : (
                  <span className="text-slate-400">Office telephone</span>
                )}
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Mail className="w-4 h-4 text-lime-300 shrink-0" />
                {settings.email ? (
                  <a href={`mailto:${settings.email}`} className="hover:text-white">
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-slate-400">Office email</span>
                )}
              </p>
              <p className="flex items-center gap-2 text-slate-400 text-xs pt-1">
                <Clock className="w-3.5 h-3.5 text-lime-300 shrink-0" />
                {settings.officeHours}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Property Search
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/properties?tab=sale" className="hover:text-white transition-colors">Properties for Sale</Link></li>
              <li><Link href="/properties?tab=rent" className="hover:text-white transition-colors">Properties to Let</Link></li>
              <li><Link href="/sold" className="hover:text-white transition-colors">Recently Sold</Link></li>
              <li><Link href="/valuation" className="hover:text-white transition-colors">Instant Online Valuation</Link></li>
              <li><Link href="/properties?saved=1" className="hover:text-white transition-colors">Saved Favourites</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Areas Covered
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              <span className="text-white font-semibold">20-mile radius covering
              Nottinghamshire &amp; Derbyshire</span>.
            </p>
            <Link
              href="/areas"
              className="inline-block mt-3 text-sm font-medium text-lime-300 hover:text-lime-200 transition-colors"
            >
              View all areas covered →
            </Link>
            <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-slate-400">
              {[
                ["selston", "Selston"],
                ["eastwood", "Eastwood"],
                ["heanor", "Heanor"],
                ["alfreton", "Alfreton"],
                ["hucknall", "Hucknall"],
                ["ripley", "Ripley"],
                ["mansfield", "Mansfield"],
              ].map(([slug, name]) => (
                <li key={slug}>
                  <Link href={"/areas/" + slug} className="hover:text-white transition-colors">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Clients &amp; Agency
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Seller &amp; Landlord Portal</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Morgan&apos;s Property</Link></li>
              <li><Link href="/hub" className="hover:text-white transition-colors">Property News &amp; Hub</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        {/* Compliance & Redress Placeholder Slots (honest, non-fabricated) */}
        <div className="mt-12 pt-8 border-t border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Compliance &amp; Redress Logo Slots (add active membership logos &amp; numbers once registered):</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Property Redress Scheme Slot", "Client Money Protection Slot", "ICO Registration Slot"].map(
                (slot) => (
                  <span
                    key={slot}
                    className="px-3 py-1.5 rounded-lg border border-dashed border-slate-700 text-[11px] text-slate-400 bg-slate-900/60"
                  >
                    {slot}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Morgan&apos;s Property ({settings.domain}). All rights reserved.</p>
            <Link
              href="/admin"
              className="inline-flex items-center px-2.5 py-1 rounded-full border border-slate-800 text-[11px] text-slate-500 hover:text-slate-300 hover:border-slate-600 transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
