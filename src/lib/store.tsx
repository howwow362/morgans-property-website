"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_AGENCY_SETTINGS, SEED_PROPERTIES } from "@/data/seed";
import { AgencySettings, Enquiry, Property } from "@/lib/types";

const STORAGE_KEYS = {
  properties: "morgans_properties_v3",
  favourites: "morgans_favourites_v3",
  enquiries: "morgans_enquiries_v3",
  settings: "morgans_settings_v3",
};

interface PropertyStoreContextValue {
  properties: Property[];
  favourites: string[];
  enquiries: Enquiry[];
  settings: AgencySettings;
  hydrated: boolean;
  toggleFavourite: (id: string) => void;
  addProperty: (prop: Omit<Property, "id" | "slug" | "createdAt">) => Property;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  deleteAllSampleProperties: () => void;
  resetSeedProperties: () => void;
  addEnquiry: (enquiry: Omit<Enquiry, "id" | "createdAt" | "status">) => Enquiry;
  updateEnquiryStatus: (id: string, status: Enquiry["status"]) => void;
  updateSettings: (patch: Partial<AgencySettings>) => void;
}

const PropertyStoreContext = createContext<PropertyStoreContextValue | null>(null);

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}

export function PropertyStoreProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>(SEED_PROPERTIES);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [settings, setSettings] = useState<AgencySettings>(DEFAULT_AGENCY_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedProps = localStorage.getItem(STORAGE_KEYS.properties);
      if (savedProps) {
        const parsed = JSON.parse(savedProps);
        if (Array.isArray(parsed)) setProperties(parsed);
      }
      const savedFavs = localStorage.getItem(STORAGE_KEYS.favourites);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavourites(parsed);
      }
      const savedEnq = localStorage.getItem(STORAGE_KEYS.enquiries);
      if (savedEnq) {
        const parsed = JSON.parse(savedEnq);
        if (Array.isArray(parsed)) setEnquiries(parsed);
      }
      const savedSet = localStorage.getItem(STORAGE_KEYS.settings);
      if (savedSet) {
        const parsed = JSON.parse(savedSet);
        if (parsed && typeof parsed === "object") {
          setSettings({ ...DEFAULT_AGENCY_SETTINGS, ...parsed });
        }
      }
    } catch {
      // Ignore storage read errors in restricted browsers
    }
    setHydrated(true);
  }, []);

  const persist = <T,>(key: string, value: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  };

  const toggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      persist(STORAGE_KEYS.favourites, next);
      return next;
    });
  };

  const addProperty: PropertyStoreContextValue["addProperty"] = (prop) => {
    const newProp: Property = {
      ...prop,
      id: "prop-" + Date.now().toString(36),
      slug: slugify(prop.title + "-" + prop.postcode),
      createdAt: new Date().toISOString(),
    };
    setProperties((prev) => {
      const next = [newProp, ...prev];
      persist(STORAGE_KEYS.properties, next);
      return next;
    });
    return newProp;
  };

  const updateProperty = (id: string, patch: Partial<Property>) => {
    setProperties((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...patch } : p));
      persist(STORAGE_KEYS.properties, next);
      return next;
    });
  };

  const deleteProperty = (id: string) => {
    setProperties((prev) => {
      const next = prev.filter((p) => p.id !== id);
      persist(STORAGE_KEYS.properties, next);
      return next;
    });
  };

  const deleteAllSampleProperties = () => {
    setProperties((prev) => {
      const next = prev.filter((p) => !p.isSample);
      persist(STORAGE_KEYS.properties, next);
      return next;
    });
  };

  const resetSeedProperties = () => {
    setProperties(SEED_PROPERTIES);
    persist(STORAGE_KEYS.properties, SEED_PROPERTIES);
  };

  const addEnquiry: PropertyStoreContextValue["addEnquiry"] = (enq) => {
    const item: Enquiry = {
      ...enq,
      id: "enq-" + Date.now().toString(36),
      createdAt: new Date().toISOString(),
      status: "New",
    };
    setEnquiries((prev) => {
      const next = [item, ...prev];
      persist(STORAGE_KEYS.enquiries, next);
      return next;
    });
    return item;
  };

  const updateEnquiryStatus = (id: string, status: Enquiry["status"]) => {
    setEnquiries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, status } : e));
      persist(STORAGE_KEYS.enquiries, next);
      return next;
    });
  };

  const updateSettings = (patch: Partial<AgencySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      persist(STORAGE_KEYS.settings, next);
      return next;
    });
  };

  return (
    <PropertyStoreContext.Provider
      value={{
        properties,
        favourites,
        enquiries,
        settings,
        hydrated,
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
