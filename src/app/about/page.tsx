"use client";

import Link from "next/link";
import { Building2, CheckCircle2, KeyRound, MapPin, ShieldCheck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-slate-950 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
            About Morgan&apos;s Property
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold mt-2 leading-tight">
            Independent, hands-on estate &amp; letting agents in Selston.
          </h1>
          <p className="text-slate-300 mt-4 text-base sm:text-lg leading-relaxed max-w-2xl">
            Founded by Nottinghamshire property specialist Steven Morgan, Morgan&apos;s Property
            exists to give local sellers, buyers, and landlords a sharper, faster, more transparent
            agency experience across NG16 and the surrounding towns.
          </p>
        </div>
      </section>

      <section id="why-morgans" className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
              Local knowledge backed by modern technology.
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Moving home shouldn&apos;t feel like chasing voicemail boxes or waiting a week for
              viewing feedback. We built our own fast web platform and live client dashboard so you
              can see viewings, buyer comments, and sale milestones in real time — backed by real
              local people who actually know the streets we market.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-slate-700">
              {[
                "Honest, comparable-backed valuations across NG16, DE75, DE55, NG17 & NG15",
                "High-impact photography, clear floorplans & interactive local maps",
                "Direct access to your own online seller & landlord portal",
                "Hands-on sales progression from offer to key handover",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <h3 className="text-xl font-bold text-slate-950 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-800" />
              Our Team
            </h3>
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-900 text-lime-300 font-bold flex items-center justify-center shrink-0">
                  SM
                </div>
                <div>
                  <h4 className="font-bold text-slate-950">Steven Morgan</h4>
                  <p className="text-xs font-semibold text-emerald-800">Founder &amp; Director</p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Nottinghamshire property investor and refurbishment specialist with deep local
                    knowledge across Selston, Eastwood, Heanor, and surrounding commuter towns.
                  </p>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-dashed border-slate-300 p-4 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Additional Team Profile Slot</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Ready to add negotiators, lettings managers, and headshots as the team grows.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="landlords" className="py-16 bg-slate-50 border-t border-slate-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Lettings &amp; Management
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mt-1">
              Straightforward Landlord Services
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: KeyRound,
                title: "Tenant Find",
                desc: "Marketing, accompanied viewings, referencing, right-to-rent checks, tenancy agreement, and deposit registration setup.",
              },
              {
                icon: ShieldCheck,
                title: "Full Management",
                desc: "Everything in Tenant Find plus rent collection, periodic inspections, maintenance coordination, and compliance reminders.",
              },
              {
                icon: MapPin,
                title: "Investor & Refurb Insight",
                desc: "Practical advice on local rental demand, realistic yields, and value-adding refurbishments across Nottinghamshire.",
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-6">
                <item.icon className="w-6 h-6 text-emerald-800 mb-3" />
                <h3 className="font-bold text-slate-950 text-lg">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Link
              href="/valuation"
              className="inline-flex items-center px-5 py-3 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
            >
              Request a Free Sales or Rental Appraisal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
