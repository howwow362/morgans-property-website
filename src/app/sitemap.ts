import type { MetadataRoute } from "next";
import { readPublicData } from "@/lib/db";
import { SEED_PROPERTIES } from "@/data/seed";
import { AREA_TOWNS } from "@/data/areaTowns";

export const dynamic = "force-dynamic";

const BASE = "https://morganssales.co.uk";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let properties = SEED_PROPERTIES;
  try {
    const data = await readPublicData();
    if (Array.isArray(data.properties) && data.properties.length > 0) properties = data.properties;
  } catch {
    // fall back to seed listings
  }

  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: BASE + "/properties", lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: BASE + "/sold", lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: BASE + "/valuation", lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: BASE + "/areas", lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: BASE + "/hub", lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: BASE + "/about", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: BASE + "/contact", lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  for (const town of AREA_TOWNS) {
    pages.push({
      url: BASE + "/areas/" + town.slug,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  const seen = new Set<string>();
  for (const p of properties) {
    if (!p.slug || seen.has(p.slug)) continue;
    seen.add(p.slug);
    const created = p.createdAt ? new Date(p.createdAt) : now;
    pages.push({
      url: BASE + "/properties/" + p.slug,
      lastModified: Number.isNaN(created.getTime()) ? now : created,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  return pages;
}
