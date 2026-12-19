"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Lock,
  LogOut,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const PROGRESSION_STEPS = [
  { name: "Instruction", status: "done", detail: "Photos, floorplan & marketing live" },
  { name: "Viewings", status: "done", detail: "9 accompanied viewings completed" },
  { name: "Offer Accepted", status: "done", detail: "Proceedable buyer verified & Memo issued" },
  { name: "Conveyancing", status: "current", detail: "Searches returned · Enquiries under review" },
  { name: "Exchange", status: "upcoming", detail: "Target exchange date pending" },
  { name: "Completion", status: "upcoming", detail: "Key handover & completion" },
] as const;

const DEMO_VIEWINGS = [
  {
    id: "v1",
    date: "Sat 20 Dec · 11:00",
    viewer: "Mr & Mrs Patel (Proceedable · Chain-free)",
    status: "Confirmed",
    feedback: "Awaiting viewing",
  },
  {
    id: "v2",
    date: "Thu 18 Dec · 16:30",
    viewer: "J. Harrison (First-time buyer · DIP verified)",
    status: "Completed",
    feedback:
      "Loved the open-plan kitchen diner and south-facing garden. Checking commute times to Nottingham before submitting a second viewing.",
  },
  {
    id: "v3",
    date: "Tue 16 Dec · 14:00",
    viewer: "S. & R. Davies (Sold STC in Eastwood)",
    status: "Completed",
    feedback:
      "Very impressed with the presentation and driveway space. Strong interest — requested utility bills and EPC details.",
  },
];

const DEMO_DOCS = [
  { name: "Energy Performance Certificate (EPC Rating C)", type: "PDF · Verified", updated: "12 Dec 2026" },
  { name: "Measured Floorplan & Key Particulars", type: "PDF · Approved", updated: "12 Dec 2026" },
  { name: "Agency Marketing Agreement", type: "PDF · Signed", updated: "10 Dec 2026" },
  { name: "Memorandum of Sale (Draft Sample)", type: "PDF · In Progress", updated: "18 Dec 2026" },
];

export default function ClientDashboardPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "viewings" | "documents">("overview");

  if (!loggedIn) {
    return (
      <div className="bg-slate-50 min-h-screen py-14 sm:py-20">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-900 text-lime-300 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold text-slate-950">Client Portal Login</h1>
              <p className="text-xs text-slate-500 leading-relaxed">
                Sellers and landlords can sign in to view live marketing stats, upcoming viewings,
                buyer feedback, and sales progression.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setLoggedIn(true)}
              className="w-full h-12 rounded-xl bg-lime-300 hover:bg-lime-200 text-slate-950 font-bold text-sm transition-colors cursor-pointer shadow-xs"
            >
              One-Click Demo Seller Login →
            </button>

            <div className="relative text-center">
              <span className="bg-white px-3 text-xs text-slate-400 relative z-10">
                or sign in with client credentials
              </span>
              <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLoggedIn(true);
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Access PIN
                </label>
                <input
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-sm cursor-pointer"
              >
                Sign In to Portal
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="bg-emerald-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-300/20 text-lime-300 text-xs font-semibold">
              Demo Seller View · Sample Data
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-2">
              Nottingham Road, Selston, NG16 6DH
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200 mt-1">
              Guide Price £325,000 · Status: Offer Accepted (Conveyancing)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/properties/nottingham-road-selston-ng16"
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white"
            >
              View Live Listing
            </Link>
            <button
              type="button"
              onClick={() => setLoggedIn(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/20 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Eye, label: "Online Property Views", value: "1,420", sub: "+18% this week" },
            { icon: Calendar, label: "Viewings Completed", value: "9", sub: "1 upcoming Saturday" },
            { icon: MessageSquare, label: "Buyer Feedback", value: "100%", sub: "All viewings followed up" },
            { icon: TrendingUp, label: "Current Stage", value: "4 / 6", sub: "Conveyancing active" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-5">
              <stat.icon className="w-5 h-5 text-emerald-800 mb-2" />
              <p className="text-xs text-slate-500">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-950 mt-0.5">{stat.value}</p>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">{stat.sub}</p>
            </div>
          ))}
        </div>

        {/* Visual 6-stage Sale Progression Tracker */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 mb-5">Sale Progression Tracker</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {PROGRESSION_STEPS.map((step, i) => (
              <div
                key={step.name}
                className={`rounded-xl p-4 border ${
                  step.status === "done"
                    ? "bg-emerald-50/70 border-emerald-200"
                    : step.status === "current"
                    ? "bg-lime-50 border-emerald-700 ring-1 ring-emerald-700"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500">Step {i + 1}</span>
                  {step.status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  {step.status === "current" && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-900 text-lime-300 text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <p className="font-bold text-slate-950 text-sm">{step.name}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(
            [
              { id: "overview", label: "Viewings & Feedback" },
              { id: "documents", label: "Documents & Compliance" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
                activeTab === t.id || (activeTab === "viewings" && t.id === "overview")
                  ? "bg-emerald-900 text-white"
                  : "bg-white border border-slate-200 text-slate-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab !== "documents" ? (
          <div className="space-y-4">
            {DEMO_VIEWINGS.map((v) => (
              <div
                key={v.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-full">
                      {v.date}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{v.status}</span>
                  </div>
                  <p className="font-bold text-slate-950 pt-1">{v.viewer}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{v.feedback}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {DEMO_DOCS.map((doc) => (
              <div key={doc.name} className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-emerald-800 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-950 text-sm">{doc.name}</p>
                    <p className="text-xs text-slate-500">
                      {doc.type} · Updated {doc.updated}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="w-4 h-4" />
                  On File
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
