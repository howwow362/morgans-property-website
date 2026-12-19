"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Settings,
  Trash2,
  Users,
  FileText,
} from "lucide-react";
import { usePropertyStore } from "@/lib/store";
import { AdminClientsPanel } from "@/components/AdminClientsPanel";
import { AdminDocumentsPanel } from "@/components/AdminDocumentsPanel";
import { Property, PropertyStatus, PropertyType } from "@/lib/types";
import { formatGBP } from "@/lib/calculators";

const STATUSES: PropertyStatus[] = ["For Sale", "To Let", "Sold STC", "Sold"];
const TYPES: PropertyType[] = [
  "Detached",
  "Semi-Detached",
  "Terraced",
  "Bungalow",
  "Cottage",
  "Flat / Apartment",
];

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80";

export default function AdminPage() {
  const {
    properties,
    enquiries,
    settings,
    loadEnquiries,
    addProperty,
    updateProperty,
    deleteProperty,
    deleteAllSampleProperties,
    resetSeedProperties,
    updateEnquiryStatus,
    updateSettings,
  } = usePropertyStore();

  const [authState, setAuthState] = useState<"checking" | "authenticated" | "unauthenticated">(
    "checking"
  );
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"listings" | "enquiries" | "clients" | "documents" | "settings">("listings");
  const [showAddForm, setShowAddForm] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Inline price editing state
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState("");

  // Add property form state
  const [title, setTitle] = useState("");
  const [town, setTown] = useState("Selston");
  const [postcode, setPostcode] = useState("NG16 ");
  const [price, setPrice] = useState("250000");
  const [category, setCategory] = useState<"sale" | "rent">("sale");
  const [status, setStatus] = useState<PropertyStatus>("For Sale");
  const [type, setType] = useState<PropertyType>("Semi-Detached");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("1");
  const [receptions, setReceptions] = useState("2");
  const [sqft, setSqft] = useState("1050");
  const [tenure, setTenure] = useState<Property["tenure"]>("Freehold");
  const [epcRating, setEpcRating] = useState<NonNullable<Property["epcRating"]>>("C");
  const [councilTaxBand, setCouncilTaxBand] =
    useState<NonNullable<Property["councilTaxBand"]>>("B");
  const [imageUrls, setImageUrls] = useState(DEFAULT_IMAGE);
  const [floorplanImageUrl, setFloorplanImageUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [featuresText, setFeaturesText] = useState(
    "Off-street parking\nModern fitted kitchen\nPrivate rear garden"
  );

  // Agency settings local form state
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [officeHours, setOfficeHours] = useState(settings.officeHours);
  const [location, setLocation] = useState(settings.location);
  const [savedBanner, setSavedBanner] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    setPhone(settings.phone);
    setEmail(settings.email);
    setOfficeHours(settings.officeHours);
    setLocation(settings.location);
  }, [settings]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean }) => {
        if (!active) return;
        if (data.authenticated) {
          setAuthState("authenticated");
          loadEnquiries().catch(() => {});
        } else {
          setAuthState("unauthenticated");
        }
      })
      .catch(() => {
        if (active) setAuthState("unauthenticated");
      });
    return () => {
      active = false;
    };
  }, [loadEnquiries]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Sign in failed. Please check your password.");
        return;
      }
      setPasswordInput("");
      setSessionNotice(null);
      setAuthState("authenticated");
      await loadEnquiries().catch(() => {});
    } catch {
      setLoginError("Could not reach the server. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setAuthState("unauthenticated");
  };

  // Auto-logout when leaving /admin: on page hide/close/refresh (pagehide) and when
  // navigating to another page inside the site (React unmount).
  const authedRef = useRef(false);
  useEffect(() => {
    authedRef.current = authState === "authenticated";
  }, [authState]);

  const sendLogoutBeacon = useCallback(() => {
    if (!authedRef.current) return;
    let sent = false;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        sent = navigator.sendBeacon("/api/admin/logout");
      }
    } catch {
      sent = false;
    }
    if (!sent) {
      fetch("/api/admin/logout", { method: "POST", keepalive: true }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onPageHide = () => sendLogoutBeacon();
    const onPageShow = (e: PageTransitionEvent) => {
      // Restored from the back/forward cache: re-check the session.
      if (e.persisted) {
        fetch("/api/admin/session", { cache: "no-store" })
          .then((r) => r.json())
          .then((d: { authenticated?: boolean }) => {
            if (!d.authenticated) {
              setSessionNotice("You were signed out of the admin panel. Please sign in again.");
              setAuthState("unauthenticated");
            }
          })
          .catch(() => {});
      }
    };
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
      sendLogoutBeacon();
    };
  }, [sendLogoutBeacon]);

  // 15-minute inactivity auto-logout while signed in on /admin.
  useEffect(() => {
    if (authState !== "authenticated") return;
    const IDLE_MS = 15 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const expire = () => {
      authedRef.current = false;
      fetch("/api/admin/logout", { method: "POST", keepalive: true }).catch(() => {});
      setSessionNotice("You were signed out after 15 minutes of inactivity. Please sign in again.");
      setPasswordInput("");
      setAuthState("unauthenticated");
    };
    const reset = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(expire, IDLE_MS);
    };
    const events: (keyof WindowEventMap)[] = ["mousemove", "mousedown", "keydown", "scroll", "touchstart", "click"];
    events.forEach((ev) => window.addEventListener(ev, reset, { passive: true }));
    reset();
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, reset));
    };
  }, [authState]);

  const runAction = async (fn: () => Promise<unknown>) => {
    setActionError(null);
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const handleAddProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const imgs = imageUrls
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    await runAction(async () => {
      await addProperty({
        title: title.trim(),
        address: `${title.trim()}, ${town.trim()}`,
        town: town.trim(),
        postcode: postcode.trim().toUpperCase(),
        price: Number(price) || 0,
        priceQualifier: category === "rent" ? "PCM" : "Guide Price",
        category,
        status,
        type,
        bedrooms: Number(bedrooms) || 1,
        bathrooms: Number(bathrooms) || 1,
        receptions: Number(receptions) || 1,
        sqft: Number(sqft) || 850,
        tenure: category === "rent" ? "N/A (Rental)" : tenure,
        epcRating,
        councilTaxBand,
        lat: 53.0685,
        lng: -1.3125,
        summary: summary.trim() || "Well-presented property marketed by Morgan's Property.",
        description:
          description.trim() ||
          summary.trim() ||
          "Contact Morgan's Property for full particulars and viewing availability.",
        features: featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        images: imgs.length > 0 ? imgs : [DEFAULT_IMAGE],
        floorplanImageUrl: floorplanImageUrl.trim() || undefined,
        isSample: false,
        featured: true,
      });
      setTitle("");
      setSummary("");
      setDescription("");
      setFloorplanImageUrl("");
      setShowAddForm(false);
    });
  };

  const handleSavePrice = async (id: string) => {
    const parsed = Number(editingPriceValue);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    await runAction(async () => {
      await updateProperty(id, { price: Math.round(parsed) });
      setEditingPriceId(null);
      setEditingPriceValue("");
    });
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await updateSettings({ phone, email, officeHours, location });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
    });
  };

  if (authState === "checking") {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center px-4">
        <div className="text-sm font-medium text-slate-500">Checking staff session…</div>
      </div>
    );
  }

  if (authState === "unauthenticated") {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-900 text-lime-300 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Morgan&apos;s Property
            </p>
            <h1 className="text-2xl font-bold text-slate-950">Staff Sign In</h1>
            {sessionNotice && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 font-medium text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{sessionNotice}</span>
              </div>
            )}
            <p className="text-xs text-slate-500">
              Sign in to manage live listings, prices, enquiries, and office contact settings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Password
              </label>
              <input
                type="password"
                required
                autoFocus
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter staff password"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-800/20 focus:border-emerald-800"
              />
            </div>

            {loginError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full h-11 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
            >
              {loggingIn ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <div className="text-center">
            <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-emerald-800">
              ← Back to Morgan&apos;s Property website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sampleCount = properties.filter((p) => p.isSample).length;

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-800">
              Morgan&apos;s Property Staff Panel
            </p>
            <h1 className="text-3xl font-bold text-slate-950 mt-0.5">Admin Dashboard</h1>
            <p className="text-xs text-slate-500 mt-1">
              Add or edit listings, update prices and statuses, manage incoming leads, and update
              office contact details. All changes save permanently to the live database and appear
              for every visitor automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "listings", label: `Listings (${properties.length})`, icon: Building2 },
                { id: "enquiries", label: `Leads (${enquiries.length})`, icon: Inbox },
                { id: "clients", label: "Clients", icon: Users },
                { id: "documents", label: "Documents", icon: FileText },
                { id: "settings", label: "Contact Settings", icon: Settings },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                  tab === t.id
                    ? "bg-emerald-900 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {actionError}
            </span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="font-bold hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* TAB 1: LISTINGS */}
        {tab === "listings" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4">
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showAddForm ? "Close Form" : "Add New Property"}
              </button>

              <div className="flex flex-wrap items-center gap-2">
                {sampleCount > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runAction(deleteAllSampleProperties)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer disabled:opacity-60"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete All Sample Listings ({sampleCount})
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction(resetSeedProperties)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer disabled:opacity-60"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset to Default Listings
                </button>
              </div>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddProperty}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs"
              >
                <h2 className="text-lg font-bold text-slate-950">Add a New Live Property</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Street & Town Title (e.g. Victoria Road, Selston)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="Postcode (e.g. NG16 6AL)"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <input
                    required
                    placeholder="Town"
                    value={town}
                    onChange={(e) => setTown(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Price (£)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <select
                    value={category}
                    onChange={(e) => {
                      const c = e.target.value as "sale" | "rent";
                      setCategory(c);
                      setStatus(c === "rent" ? "To Let" : "For Sale");
                    }}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="sale">For Sale</option>
                    <option value="rent">To Let (PCM)</option>
                  </select>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PropertyStatus)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as PropertyType)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                  <input
                    type="number"
                    placeholder="Beds"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Baths"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Receptions"
                    value={receptions}
                    onChange={(e) => setReceptions(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    placeholder="Sq Ft"
                    value={sqft}
                    onChange={(e) => setSqft(e.target.value)}
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <select
                    value={epcRating}
                    onChange={(e) =>
                      setEpcRating(e.target.value as NonNullable<Property["epcRating"]>)
                    }
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {["A", "B", "C", "D", "E"].map((r) => (
                      <option key={r} value={r}>
                        EPC {r}
                      </option>
                    ))}
                  </select>
                  <select
                    value={councilTaxBand}
                    onChange={(e) =>
                      setCouncilTaxBand(e.target.value as NonNullable<Property["councilTaxBand"]>)
                    }
                    className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {["A", "B", "C", "D", "E", "F"].map((b) => (
                      <option key={b} value={b}>
                        Tax Band {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Photo URLs (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={imageUrls}
                      onChange={(e) => setImageUrls(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Floorplan Image URL (optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={floorplanImageUrl}
                      onChange={(e) => setFloorplanImageUrl(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                    />
                    <div className="mt-2">
                      <select
                        value={tenure}
                        onChange={(e) => setTenure(e.target.value as Property["tenure"])}
                        className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                      >
                        <option value="Freehold">Freehold</option>
                        <option value="Leasehold">Leasehold</option>
                      </select>
                    </div>
                  </div>
                </div>

                <input
                  placeholder="Short card summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea
                    rows={3}
                    placeholder="Full property description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                  <textarea
                    rows={3}
                    placeholder="Key features (one per line)"
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  {busy ? "Publishing…" : "Publish Property"}
                </button>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Property</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Tag</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {properties.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5">
                          <Link
                            href={`/properties/${p.slug}`}
                            className="font-semibold text-slate-950 hover:text-emerald-800"
                          >
                            {p.title}
                          </Link>
                          <p className="text-xs text-slate-500">
                            {p.bedrooms} bed {p.type} · {p.postcode}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {editingPriceId === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={editingPriceValue}
                                onChange={(e) => setEditingPriceValue(e.target.value)}
                                className="w-28 h-8 px-2 rounded-lg border border-slate-300 text-xs font-semibold"
                              />
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleSavePrice(p.id)}
                                className="px-2 py-1 rounded-lg bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPriceId(null)}
                                className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 text-xs cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(p.id);
                                setEditingPriceValue(String(p.price));
                              }}
                              title="Click to edit price"
                              className="hover:text-emerald-800 underline decoration-dotted underline-offset-4 cursor-pointer"
                            >
                              {formatGBP(p.price)}
                              {p.category === "rent" ? " pcm" : ""}
                            </button>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={p.status}
                            disabled={busy}
                            onChange={(e) =>
                              runAction(() =>
                                updateProperty(p.id, { status: e.target.value as PropertyStatus })
                              )
                            }
                            className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          {p.isSample ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                              Sample
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold">
                              Live
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => runAction(() => deleteProperty(p.id))}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer disabled:opacity-60"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRIES & VALUATION LEADS */}
        {tab === "enquiries" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-950 mb-4">
              Valuation &amp; Viewing Enquiries
            </h2>
            {enquiries.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No enquiries yet. Submit a viewing request on any listing or try the{" "}
                <Link href="/valuation" className="text-emerald-800 underline font-semibold">
                  Instant Valuation tool
                </Link>{" "}
                to see leads appear here automatically.
              </p>
            ) : (
              <div className="space-y-3">
                {enquiries.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-900 text-lime-300 text-[11px] font-bold uppercase">
                          {e.type}
                        </span>
                        <span className="font-bold text-slate-950 text-sm">{e.name}</span>
                        <span className="text-xs text-slate-500">
                          {e.email} · {e.phone}
                        </span>
                      </div>
                      {e.propertyTitle && (
                        <p className="text-xs font-semibold text-emerald-900">
                          Property: {e.propertyTitle}{" "}
                          {e.preferredDate ? `· Preferred: ${e.preferredDate}` : ""}
                        </p>
                      )}
                      {e.address && (
                        <p className="text-xs font-semibold text-emerald-900">
                          Valuation: {e.address} ({e.postcode}) · {e.bedrooms} bed {e.propertyType}{" "}
                          {e.estimatedRange ? `· Guide: ${e.estimatedRange}` : ""}
                        </p>
                      )}
                      {e.message && <p className="text-xs text-slate-600">{e.message}</p>}
                    </div>

                    <select
                      value={e.status}
                      disabled={busy}
                      onChange={(ev) =>
                        runAction(() =>
                          updateEnquiryStatus(e.id, ev.target.value as typeof e.status)
                        )
                      }
                      className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold shrink-0"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Booked">Booked</option>
                      <option value="Archived">Archived</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: CLIENT PORTAL ACCOUNTS */}
        {tab === "clients" && <AdminClientsPanel properties={properties} />}

        {/* TAB: DOCUMENTS (branded PDF library) */}
        {tab === "documents" && <AdminDocumentsPanel properties={properties} settings={settings} />}

        {/* TAB 3: AGENCY CONTACT SETTINGS */}
        {tab === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-950">Agency Contact Details</h2>
            <p className="text-xs text-slate-500">
              Update your live office telephone, business email, and hours — they save to the
              database and update across the header, footer, and contact page for all visitors.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Office Telephone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. hello@morganssales.co.uk"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Location Label
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Opening Hours
              </label>
              <input
                type="text"
                value={officeHours}
                onChange={(e) => setOfficeHours(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {busy ? "Saving…" : "Save Contact Details"}
              </button>
              {savedBanner && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" /> Saved live!
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
