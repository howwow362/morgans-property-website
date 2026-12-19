"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Home, MapPin, Sparkles } from "lucide-react";
import { usePropertyStore } from "@/lib/store";
import { formatGBP } from "@/lib/calculators";

function computeIndicativeRange(type: string, beds: number, condition: string) {
  const baseByType: Record<string, number> = {
    Detached: 265000,
    "Semi-Detached": 195000,
    Terraced: 145000,
    Bungalow: 235000,
    Cottage: 175000,
    "Flat / Apartment": 120000,
  };
  const base = (baseByType[type] || 195000) + Math.max(0, beds - 2) * 32000;
  const mult =
    condition === "Newly Refurbished"
      ? 1.08
      : condition === "Needs Modernisation"
      ? 0.9
      : 1.0;
  const mid = Math.round((base * mult) / 5000) * 5000;
  return {
    low: mid - 15000,
    high: mid + 15000,
    rentLow: Math.round((mid * 0.0042) / 25) * 25,
    rentHigh: Math.round((mid * 0.0048) / 25) * 25,
  };
}

export default function ValuationPage() {
  const { addEnquiry, settings } = usePropertyStore();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [postcode, setPostcode] = useState("");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] = useState("Semi-Detached");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(1);
  const [condition, setCondition] = useState("Good Condition");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const estimate = computeIndicativeRange(propertyType, bedrooms, condition);

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendError(null);
    setSending(true);
    const saved = await addEnquiry({
      type: "valuation",
      name,
      email,
      phone,
      postcode: postcode.toUpperCase(),
      address,
      propertyType,
      bedrooms,
      bathrooms,
      condition,
      message: notes,
      estimatedRange: `${formatGBP(estimate.low)} – ${formatGBP(estimate.high)}`,
    });
    setSending(false);
    if (saved) {
      setStep(4);
    } else {
      setSendError("Could not send your valuation request just now. Please try again, or call us on " + settings.phone + ".");
    }
  };

  return (
    <div id="book" className="bg-slate-50 min-h-screen py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Free Instant Valuation
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-3">
            How much is your Nottinghamshire home worth?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Complete three quick steps for an instant indicative guide and a tailored face-to-face
            valuation from Morgan&apos;s Property.
          </p>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          {[
            { n: 1, label: "1. Address" },
            { n: 2, label: "2. Property" },
            { n: 3, label: "3. Your Estimate" },
          ].map((s) => (
            <div
              key={s.n}
              className={`rounded-xl px-3 py-2.5 text-center text-xs font-semibold border ${
                step >= s.n
                  ? "bg-emerald-900 text-white border-emerald-900"
                  : "bg-white text-slate-500 border-slate-200"
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
          {step === 1 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(2);
              }}
              className="space-y-5"
            >
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-lg">
                <MapPin className="w-5 h-5" />
                Where is your property?
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Postcode *
                </label>
                <input
                  required
                  type="text"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  placeholder="e.g. NG16 6DH"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  House Number / Street Name *
                </label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 14 Nottingham Road, Selston"
                  className="w-full h-12 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Continue to Property Details <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 2 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep(3);
              }}
              className="space-y-5"
            >
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-lg">
                <Home className="w-5 h-5" />
                Tell us about the property
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Property Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    "Detached",
                    "Semi-Detached",
                    "Terraced",
                    "Bungalow",
                    "Cottage",
                    "Flat / Apartment",
                  ].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPropertyType(t)}
                      className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        propertyType === t
                          ? "bg-emerald-900 text-white border-emerald-900"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Bedrooms
                  </label>
                  <select
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Bedroom" : "Bedrooms"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Bathrooms
                  </label>
                  <select
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Bathroom" : "Bathrooms"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Overall Condition
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {["Newly Refurbished", "Good Condition", "Needs Modernisation"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCondition(c)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        condition === c
                          ? "bg-emerald-900 text-white border-emerald-900"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 h-12 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Continue to Final Step <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleFinish} className="space-y-4">
              <h2 className="text-lg font-bold text-slate-950">Where should we send your valuation?</h2>
              <p className="text-xs text-slate-500">
                Your instant indicative guide appears immediately on the next screen, and your
                details go directly to Morgan&apos;s Property so we can follow up if you&apos;d like
                an accurate in-person appraisal.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Telephone *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="UK phone number"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Selling or Letting timescale (optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Planning to sell in the next 3 months"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 h-12 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex-1 h-12 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm cursor-pointer"
                >
                  {sending ? "Sending…" : "Show My Instant Valuation"}
                </button>
              </div>
              {sendError && (
                <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                  {sendError}
                </div>
              )}
            </form>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <CheckCircle2 className="w-5 h-5" />
                Valuation lead saved for {address} ({postcode.toUpperCase()})
              </div>

              <div className="rounded-2xl bg-emerald-950 text-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-xs uppercase tracking-wider text-lime-300 font-semibold">
                    Indicative Sale Guide
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold mt-1">
                    {formatGBP(estimate.low)} – {formatGBP(estimate.high)}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    {bedrooms} bed {propertyType} · {condition}
                  </p>
                </div>
                <div className="sm:border-l sm:border-white/15 sm:pl-6">
                  <p className="text-xs uppercase tracking-wider text-lime-300 font-semibold">
                    Indicative Rental Guide
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold mt-1">
                    {formatGBP(estimate.rentLow)} – {formatGBP(estimate.rentHigh)} pcm
                  </p>
                  <p className="text-xs text-slate-300 mt-1">Local Nottinghamshire guide range</p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed">
                <strong className="text-slate-900">About this estimate:</strong> This instant figure
                is a broad local guide based on property type, bedrooms, and condition. A live
                automated valuation model (such as ValPal or UK Land Registry comparable feed) can
                be connected anytime via API key. For a precise market appraisal, Morgan&apos;s
                Property will follow up directly.
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="px-4 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
                >
                  Book a Free Valuation Visit →
                </Link>
                <Link
                  href="/properties"
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
                >
                  Browse Properties
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
