"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Building2, ChevronDown, Heart, Menu, Phone, UserCheck, X } from "lucide-react";
import { usePropertyStore } from "@/lib/store";

interface DropdownItem {
  href: string;
  label: string;
  desc?: string;
}

interface NavGroup {
  id: string;
  label: string;
  items: DropdownItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "buy",
    label: "Buy",
    items: [
      { href: "/properties?tab=sale", label: "Properties for Sale", desc: "Browse homes across NG16 & beyond" },
      { href: "/sold", label: "Recently Sold", desc: "See our completed local sales" },
      { href: "/properties?saved=1", label: "Saved Properties", desc: "Your shortlisted favourites" },
      { href: "/properties/nottingham-road-selston-ng16#calculators", label: "Mortgage & SDLT Calculator", desc: "Check monthly payments & stamp duty" },
    ],
  },
  {
    id: "rent",
    label: "Rent",
    items: [
      { href: "/properties?tab=rent", label: "Properties to Rent", desc: "Latest rentals across Nottinghamshire" },
      { href: "/about#landlords", label: "Landlord Services", desc: "Tenant find & full management" },
      { href: "/hub#landlord-compliance-essentials-nottinghamshire", label: "Landlord Compliance Guide", desc: "Certificates, EPC & deposit rules" },
    ],
  },
  {
    id: "sell",
    label: "Sell",
    items: [
      { href: "/valuation", label: "Instant Online Valuation", desc: "Get an indicative estimate in 60 seconds" },
      { href: "/valuation#book", label: "Book a Free Valuation", desc: "Arrange a face-to-face appraisal" },
      { href: "/about#why-morgans", label: "Why Sell With Us", desc: "Independent local agency advantage" },
      { href: "/sold", label: "Recently Sold", desc: "Explore our local track record" },
      { href: "/dashboard", label: "Seller Dashboard", desc: "Track viewings, feedback & progress" },
    ],
  },
  {
    id: "areas",
    label: "Areas",
    items: [
      { href: "/areas#selston", label: "Selston (NG16)", desc: "Our home base · M1 J27 & J28" },
      { href: "/areas#eastwood", label: "Eastwood (NG16)", desc: "Market town & fast Nottingham links" },
      { href: "/areas#heanor", label: "Heanor (DE75)", desc: "Beside Shipley Country Park" },
      { href: "/areas#alfreton", label: "Alfreton (DE55)", desc: "Rail & A38 commuter hub" },
      { href: "/areas#kirkby-in-ashfield", label: "Kirkby-in-Ashfield (NG17)", desc: "Robin Hood Line & Sherwood trails" },
      { href: "/areas#hucknall", label: "Hucknall (NG15)", desc: "Direct NET tram & rail to Nottingham" },
      { href: "/areas", label: "All Area Guides →", desc: "Compare neighbourhoods side by side" },
    ],
  },
  {
    id: "company",
    label: "About",
    items: [
      { href: "/about", label: "About & Team", desc: "Meet Morgan's Property in Selston" },
      { href: "/hub", label: "Property News & Hub", desc: "Local guides for buyers, sellers & landlords" },
      { href: "/contact", label: "Contact Us", desc: "Get in touch with our team" },
      { href: "/dashboard", label: "Client Portal", desc: "Live seller & landlord dashboard" },
      { href: "/admin", label: "Staff Admin Panel", desc: "Manage listings & enquiries" },
    ],
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDesktop, setOpenDesktop] = useState<string | null>(null);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>("buy");
  const navRef = useRef<HTMLDivElement>(null);
  const { favourites, settings } = usePropertyStore();

  useEffect(() => {
    setOpenDesktop(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDesktop(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDesktop(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div
        ref={navRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-4"
      >
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-9 h-9 rounded-xl bg-emerald-900 text-lime-300 flex items-center justify-center shadow-sm group-hover:bg-emerald-800 transition-colors">
            <Building2 className="w-5 h-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-bold text-[17px] tracking-tight text-slate-950">
              Morgan&apos;s <span className="text-emerald-800">Property</span>
            </span>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-slate-500 font-semibold">
              Selston · Nottinghamshire
            </span>
          </div>
        </Link>

        {/* Desktop navigation with smooth hover/click dropdown menus */}
        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => {
            const isOpen = openDesktop === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenDesktop(group.id)}
                onMouseLeave={() => setOpenDesktop(null)}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() => setOpenDesktop((cur) => (cur === group.id ? null : group.id))}
                  className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isOpen
                      ? "bg-emerald-50 text-emerald-900 font-semibold"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-100/80"
                  }`}
                >
                  {group.label}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-emerald-800" : "text-slate-400"
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-2 w-72 z-50">
                    <div
                      role="menu"
                      className="bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 space-y-0.5"
                    >
                      {group.items.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setOpenDesktop(null)}
                          className="block px-3.5 py-2.5 rounded-xl hover:bg-emerald-50/80 transition-colors group/item"
                        >
                          <span className="block text-sm font-semibold text-slate-900 group-hover/item:text-emerald-900">
                            {item.label}
                          </span>
                          {item.desc && (
                            <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            href="/hub"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === "/hub"
                ? "bg-emerald-50 text-emerald-900 font-semibold"
                : "text-slate-700 hover:text-emerald-900 hover:bg-slate-100/80"
            }`}
          >
            Hub
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {settings.phone ? (
            <a
              href={`tel:${settings.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-900 px-2.5 py-2"
            >
              <Phone className="w-4 h-4 text-emerald-700" />
              {settings.phone}
            </a>
          ) : (
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-900 px-2.5 py-2"
            >
              <Phone className="w-4 h-4 text-emerald-700" />
              Contact
            </Link>
          )}

          <Link
            href="/properties?saved=1"
            aria-label="Saved properties"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 transition-colors"
          >
            <Heart className="w-4 h-4" />
            {favourites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {favourites.length}
              </span>
            )}
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 hover:border-emerald-700 hover:text-emerald-900 transition-colors"
          >
            <UserCheck className="w-4 h-4 text-emerald-700" />
            Portal
          </Link>

          <Link
            href="/valuation"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800 transition-colors shadow-sm"
          >
            Free Valuation
          </Link>
        </div>

        {/* Mobile triggers */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/properties?saved=1"
            aria-label="Saved properties"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-700"
          >
            <Heart className="w-4 h-4" />
            {favourites.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                {favourites.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer with tap-to-expand accordion dropdown menus */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white max-h-[82vh] overflow-y-auto px-4 pt-3 pb-6 shadow-xl">
          <div className="divide-y divide-slate-100">
            {NAV_GROUPS.map((group) => {
              const expanded = openMobileGroup === group.id;
              return (
                <div key={group.id} className="py-1.5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenMobileGroup((cur) => (cur === group.id ? null : group.id))}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-base font-semibold text-slate-900 hover:bg-slate-50"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                        expanded ? "rotate-180 text-emerald-800" : ""
                      }`}
                    />
                  </button>
                  {expanded && (
                    <div className="pl-3 pr-1 pb-2 space-y-1">
                      {group.items.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-900"
                        >
                          <span className="block font-semibold">{item.label}</span>
                          {item.desc && (
                            <span className="block text-xs text-slate-500">{item.desc}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4 mt-2 grid grid-cols-2 gap-2.5 border-t border-slate-200">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800"
            >
              Client Portal
            </Link>
            <Link
              href="/valuation"
              onClick={() => setMobileOpen(false)}
              className="text-center px-3 py-2.5 rounded-xl bg-emerald-900 text-white text-sm font-semibold"
            >
              Free Valuation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
