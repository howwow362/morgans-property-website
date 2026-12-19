"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  LogOut,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { PublicClientAccount } from "@/lib/types";

const STEP_NAMES = ["Instruction", "Viewings", "Offer Accepted", "Conveyancing", "Exchange", "Completion"];

const DEMO_NOTES = [
  "Photos, floorplan & marketing live",
  "9 accompanied viewings completed",
  "Proceedable buyer verified & Memo issued",
  "Searches returned · Enquiries under review",
  "Target exchange date pending",
  "Key handover & completion",
];

const DEMO_CLIENT: PublicClientAccount = {
  id: "demo",
  name: "Demo Seller",
  email: "",
  propertySlug: "54-victoria-road-selston",
  propertyTitle: "54 Victoria Road, Selston, NG16 6AR",
  propertyPrice: "Offers in the Region of £225,000",
  onlineViews: 1420,
  viewsTrend: "+18% this week",
  progressionStage: 4,
  progressionNotes: DEMO_NOTES,
  viewings: [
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
  ],
  documents: [
    { id: "d1", name: "Energy Performance Certificate (EPC Rating C)", type: "PDF · Verified", updated: "12 Dec 2026" },
    { id: "d2", name: "Measured Floorplan & Key Particulars", type: "PDF · Approved", updated: "12 Dec 2026" },
    { id: "d3", name: "Agency Marketing Agreement", type: "PDF · Signed", updated: "10 Dec 2026" },
    { id: "d4", name: "Memorandum of Sale (Draft Sample)", type: "PDF · In Progress", updated: "18 Dec 2026" },
  ],
  createdAt: "",
  updatedAt: "",
};

type Mode = "checking" | "login" | "live" | "demo";

export default function ClientDashboardPage() {
  const [mode, setMode] = useState<Mode>("checking");
  const [client, setClient] = useState<PublicClientAccount | null>(null);
  const [emailInput, setEmailInput] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [activeTab, setActiveTab] = useState<"viewings" | "documents">("viewings");

  useEffect(() => {
    let active = true;
    fetch("/api/client/me", { cache: "no-store" })
      .then(async (r) => {
        const data = (await r.json().catch(() => ({}))) as {
          authenticated?: boolean;
          client?: PublicClientAccount;
        };
        if (!active) return;
        if (r.ok && data.authenticated && data.client) {
          setClient(data.client);
          setMode("live");
        } else {
          setMode("login");
        }
      })
      .catch(() => {
        if (active) setMode("login");
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSigningIn(true);
    try {
      const res = await fetch("/api/client/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, pin: pinInput }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        client?: PublicClientAccount;
      };
      if (!res.ok || !data.client) {
        setLoginError(data.error || "Incorrect email or access PIN.");
        return;
      }
      setClient(data.client);
      setPinInput("");
      setMode("live");
    } catch {
      setLoginError("Could not reach the server. Please try again.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    if (mode === "live") {
      await fetch("/api/client/logout", { method: "POST" }).catch(() => {});
    }
    setClient(null);
    setEmailInput("");
    setPinInput("");
    setActiveTab("viewings");
    setMode("login");
  };

  if (mode === "checking") {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center px-4">
        <p className="text-sm font-medium text-slate-500">Loading client portal…</p>
      </div>
    );
  }

  if (mode === "login" || !client) {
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

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label htmlFor="client-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Email
                </label>
                <input
                  id="client-email"
                  type="email"
                  required
                  autoComplete="username"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label htmlFor="client-pin" className="block text-xs font-semibold text-slate-700 mb-1">
                  Access PIN
                </label>
                <input
                  id="client-pin"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="••••••"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={signingIn}
                className="w-full h-11 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white font-semibold text-sm cursor-pointer"
              >
                {signingIn ? "Signing in…" : "Sign In to Portal"}
              </button>
            </form>

            <p className="text-[11px] text-slate-500 text-center leading-relaxed">
              Don&apos;t have your login details yet? Contact Morgan&apos;s Property and we&apos;ll set up your
              portal access.
            </p>

            <div className="relative text-center">
              <span className="bg-white px-3 text-xs text-slate-400 relative z-10">
                just browsing?
              </span>
              <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => {
                setClient(DEMO_CLIENT);
                setMode("demo");
              }}
              className="w-full h-12 rounded-xl bg-lime-300 hover:bg-lime-200 text-slate-950 font-bold text-sm transition-colors cursor-pointer shadow-xs"
            >
              Preview Demo Portal (Sample Data)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isDemo = mode === "demo";
  const c = client;
  const stage = Math.min(6, Math.max(1, c.progressionStage || 1));
  const viewings = Array.isArray(c.viewings) ? c.viewings : [];
  const documents = Array.isArray(c.documents) ? c.documents : [];
  const notes = Array.isArray(c.progressionNotes) ? c.progressionNotes : [];
  const completedViewings = viewings.filter((v) => v.status === "Completed").length;
  const upcomingViewings = viewings.filter((v) => v.status === "Confirmed").length;
  const withFeedback = viewings.filter((v) => v.status === "Completed" && v.feedback.trim()).length;
  const feedbackPct = completedViewings > 0 ? Math.round((withFeedback / completedViewings) * 100) + "%" : "—";

  const stats = [
    {
      icon: Eye,
      label: "Online Property Views",
      value: (c.onlineViews || 0).toLocaleString("en-GB"),
      sub: c.viewsTrend || "Updated by Morgan's Property",
    },
    {
      icon: Calendar,
      label: "Viewings Completed",
      value: String(completedViewings),
      sub: upcomingViewings > 0 ? upcomingViewings + " upcoming" : "No upcoming viewings",
    },
    {
      icon: MessageSquare,
      label: "Buyer Feedback",
      value: feedbackPct,
      sub: completedViewings > 0 ? withFeedback + " of " + completedViewings + " followed up" : "Awaiting viewings",
    },
    {
      icon: TrendingUp,
      label: "Current Stage",
      value: stage + " / 6",
      sub: STEP_NAMES[stage - 1] + (stage === 6 ? "" : " active"),
    },
  ];

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="bg-emerald-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-300/20 text-lime-300 text-xs font-semibold">
              {isDemo ? "Demo Preview · Sample Data" : "Live Client Portal"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-2">{c.propertyTitle}</h1>
            <p className="text-xs sm:text-sm text-emerald-200 mt-1">
              {!isDemo && <>Welcome, {c.name}{c.propertyPrice ? " · " : ""}</>}
              {c.propertyPrice}
              {isDemo ? " · Demo progression view" : ""}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {c.propertySlug && (
              <Link
                href={"/properties/" + c.propertySlug}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold text-white"
              >
                View Live Listing
              </Link>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/20 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {isDemo ? "Exit demo" : "Sign out"}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {isDemo && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 font-medium">
            This is a sample preview showing what sellers and landlords see. Nothing here is real client data.
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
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
            {STEP_NAMES.map((name, i) => {
              const stepNo = i + 1;
              const status = stepNo < stage || (stage === 6 && stepNo === 6) ? "done" : stepNo === stage ? "current" : "upcoming";
              return (
                <div
                  key={name}
                  className={
                    "rounded-xl p-4 border " +
                    (status === "done"
                      ? "bg-emerald-50/70 border-emerald-200"
                      : status === "current"
                      ? "bg-lime-50 border-emerald-700 ring-1 ring-emerald-700"
                      : "bg-slate-50 border-slate-200")
                  }
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500">Step {stepNo}</span>
                    {status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                    {status === "current" && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-900 text-lime-300 text-[10px] font-bold">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-slate-950 text-sm">{name}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{notes[i] || ""}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(
            [
              { id: "viewings", label: "Viewings & Feedback" },
              { id: "documents", label: "Documents & Compliance" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={
                "px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer " +
                (activeTab === t.id
                  ? "bg-emerald-900 text-white"
                  : "bg-white border border-slate-200 text-slate-700")
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === "viewings" ? (
          <div className="space-y-4">
            {viewings.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                No viewings booked yet. New viewings and buyer feedback will appear here.
              </div>
            )}
            {viewings.map((v) => (
              <div
                key={v.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded-full">
                      {v.date}
                    </span>
                    <span
                      className={
                        "text-xs font-semibold " + (v.status === "Cancelled" ? "text-rose-600" : "text-slate-500")
                      }
                    >
                      {v.status}
                    </span>
                  </div>
                  <p className="font-bold text-slate-950 pt-1">{v.viewer}</p>
                  {v.feedback && <p className="text-sm text-slate-600 leading-relaxed">{v.feedback}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {documents.length === 0 && (
              <div className="p-6 text-sm text-slate-500">No documents on file yet.</div>
            )}
            {documents.map((doc) => (
              <div key={doc.id} className="p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-emerald-800 shrink-0" />
                  <div>
                    <p className="font-semibold text-slate-950 text-sm">{doc.name}</p>
                    <p className="text-xs text-slate-500">
                      {[doc.type, doc.updated ? "Updated " + doc.updated : ""].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
                {doc.url ? (
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                    <ShieldCheck className="w-4 h-4" />
                    On File
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
