"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_AGENCY_SETTINGS, SEED_PROPERTIES } from "@/data/seed";
import { AgencySettings, Enquiry, Property } from "@/lib/types";

const FAVOURITES_KEY = "morgans_favourites_v3";

interface PropertyStoreContextValue {
  properties: Property[];
  favourites: string[];
  enquiries: Enquiry[];
  settings: AgencySettings;
  hydrated: boolean;
  refreshData: () => Promise<void>;
  loadEnquiries: () => Promise<void>;
  toggleFavourite: (id: string) => void;
  addProperty: (prop: Omit<Property, "id" | "slug" | "createdAt">) => Promise<Property>;
  updateProperty: (id: string, patch: Partial<Property>) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  deleteAllSampleProperties: () => Promise<void>;
  resetSeedProperties: () => Promise<void>;
  addEnquiry: (enquiry: Omit<Enquiry, "id" | "createdAt" | "status">) => Promise<Enquiry | null>;
  updateEnquiryStatus: (id: string, status: Enquiry["status"]) => Promise<void>;
  updateSettings: (patch: Partial<AgencySettings>) => Promise<void>;
}

const PropertyStoreContext = createContext<PropertyStoreContextValue | null>(null);

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // ignore
  }
  return fallback;
}

export function PropertyStoreProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [settings, setSettings] = useState<AgencySettings>(DEFAULT_AGENCY_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch("/api/data", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        properties?: Property[];
        settings?: AgencySettings;
      };
      if (Array.isArray(data.properties)) {
        setProperties(data.properties);
      }
      if (data.settings && typeof data.settings === "object") {
        setSettings({ ...DEFAULT_AGENCY_SETTINGS, ...data.settings });
      }
    } catch {
      // Keep SSR seed fallback on transient network failure
    }
  }, []);

  const loadEnquiries = useCallback(async () => {
    const res = await fetch("/api/admin/enquiries", { cache: "no-store" });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to load enquiries"));
    }
    const data = (await res.json()) as { enquiries?: Enquiry[] };
    if (Array.isArray(data.enquiries)) {
      setEnquiries(data.enquiries);
    }
  }, []);

  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem(FAVOURITES_KEY);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavourites(parsed);
      }
    } catch {
      // Ignore storage read errors
    }

    refreshData().finally(() => setHydrated(true));
  }, [refreshData]);

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAVOURITES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const addProperty: PropertyStoreContextValue["addProperty"] = async (prop) => {
    const res = await fetch("/api/admin/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prop),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to add property"));
    }
    const data = (await res.json()) as { property: Property; properties: Property[] };
    if (Array.isArray(data.properties)) setProperties(data.properties);
    return data.property;
  };

  const updateProperty: PropertyStoreContextValue["updateProperty"] = async (id, patch) => {
    const res = await fetch(`/api/admin/properties/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to update property"));
    }
    const data = (await res.json()) as { properties?: Property[] };
    if (Array.isArray(data.properties)) {
      setProperties(data.properties);
    } else {
      await refreshData();
    }
  };

  const deleteProperty: PropertyStoreContextValue["deleteProperty"] = async (id) => {
    const res = await fetch(`/api/admin/properties/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to delete property"));
    }
    const data = (await res.json()) as { properties?: Property[] };
    if (Array.isArray(data.properties)) {
      setProperties(data.properties);
    } else {
      await refreshData();
    }
  };

  const deleteAllSampleProperties: PropertyStoreContextValue["deleteAllSampleProperties"] = async () => {
    const samples = properties.filter((p) => p.isSample);
    for (const s of samples) {
      await deleteProperty(s.id);
    }
  };

  const resetSeedProperties: PropertyStoreContextValue["resetSeedProperties"] = async () => {
    const res = await fetch("/api/admin/properties/reset", { method: "POST" });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to reset listings"));
    }
    const data = (await res.json()) as { properties?: Property[] };
    if (Array.isArray(data.properties)) {
      setProperties(data.properties);
    } else {
      await refreshData();
    }
  };

  const addEnquiry: PropertyStoreContextValue["addEnquiry"] = async (enq) => {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(enq),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { enquiry?: Enquiry };
      if (data.enquiry) {
        setEnquiries((prev) => [data.enquiry!, ...prev]);
        return data.enquiry;
      }
      return null;
    } catch {
      return null;
    }
  };

  const updateEnquiryStatus: PropertyStoreContextValue["updateEnquiryStatus"] = async (id, status) => {
    const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to update enquiry"));
    }
    const data = (await res.json()) as { enquiries?: Enquiry[] };
    if (Array.isArray(data.enquiries)) {
      setEnquiries(data.enquiries);
    } else {
      await loadEnquiries();
    }
  };

  const updateSettings: PropertyStoreContextValue["updateSettings"] = async (patch) => {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) {
      throw new Error(await parseError(res, "Failed to update settings"));
    }
    const data = (await res.json()) as { settings?: AgencySettings };
    if (data.settings) {
      setSettings({ ...DEFAULT_AGENCY_SETTINGS, ...data.settings });
    } else {
      await refreshData();
    }
  };

  return (
    <PropertyStoreContext.Provider
      value={{
        properties,
        favourites,
        enquiries,
        settings,
        hydrated,
        refreshData,
        loadEnquiries,
        toggleFavourite,
        addProperty,
        updateProperty,
        deleteProperty,
        deleteAllSampleProperties,
        resetSeedProperties,
        addEnquiry,
        updateEnquiryStatus,
        updateSettings,
      }}
    >
      {children}
    </PropertyStoreContext.Provider>
  );
}

export function usePropertyStore() {
  const ctx = useContext(PropertyStoreContext);
  if (!ctx) throw new Error("usePropertyStore must be used inside PropertyStoreProvider");
  return ctx;
}
