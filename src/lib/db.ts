import { get, put } from "@vercel/blob";
import { DEFAULT_AGENCY_SETTINGS, SEED_PROPERTIES } from "@/data/seed";
import { AgencySettings, ClientAccount, Enquiry, Property } from "@/lib/types";

const STATE_PATHNAME = "morgans-property-state.json";

export interface SiteState {
  properties: Property[];
  enquiries: Enquiry[];
  settings: AgencySettings;
  /** Client portal accounts (private — never exposed via /api/data). Optional in older Blob JSON. */
  clients: ClientAccount[];
  updatedAt: string;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

// Opening-hours placeholder migration: the live Blob may still hold the old placeholder.
// Replace ONLY that exact placeholder (case-insensitive) with the new default on read.
// Any other value Steven saves in /admin is returned unchanged, so custom hours persist.
const OLD_OFFICE_HOURS_PLACEHOLDER = ["opening", "hours:", "to", "be", "confirmed"].join(" ");

function normalizeSettings(settings: AgencySettings): AgencySettings {
  const hours = settings.officeHours;
  if (typeof hours === "string" && hours.trim().toLowerCase() === OLD_OFFICE_HOURS_PLACEHOLDER) {
    return { ...settings, officeHours: DEFAULT_AGENCY_SETTINGS.officeHours };
  }
  return settings;
}

function buildInitialState(): SiteState {
  return {
    properties: SEED_PROPERTIES,
    enquiries: [],
    settings: DEFAULT_AGENCY_SETTINGS,
    clients: [],
    updatedAt: new Date().toISOString(),
  };
}

export async function readState(): Promise<SiteState> {
  if (!isDbConfigured()) {
    throw new Error("Database not configured (BLOB_READ_WRITE_TOKEN missing)");
  }

  const res = await get(STATE_PATHNAME, {
    access: "private",
    useCache: false,
  });

  if (!res || res.statusCode !== 200 || !res.stream) {
    const initial = buildInitialState();
    await writeState(initial);
    return initial;
  }

  const text = await new Response(res.stream).text();
  try {
    const parsed = JSON.parse(text) as Partial<SiteState>;
    return {
      properties: Array.isArray(parsed.properties) ? parsed.properties : SEED_PROPERTIES,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      clients: Array.isArray(parsed.clients) ? parsed.clients : [],
      settings: normalizeSettings(
        parsed.settings && typeof parsed.settings === "object"
          ? { ...DEFAULT_AGENCY_SETTINGS, ...parsed.settings }
          : DEFAULT_AGENCY_SETTINGS
      ),
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    const initial = buildInitialState();
    await writeState(initial);
    return initial;
  }
}

export async function writeState(state: SiteState): Promise<SiteState> {
  if (!isDbConfigured()) {
    throw new Error("Database not configured (BLOB_READ_WRITE_TOKEN missing)");
  }

  const nextState: SiteState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };

  await put(STATE_PATHNAME, JSON.stringify(nextState), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });

  return nextState;
}

export async function readPublicData(): Promise<{
  properties: Property[];
  settings: AgencySettings;
  persisted: boolean;
}> {
  if (!isDbConfigured()) {
    return {
      properties: SEED_PROPERTIES,
      settings: DEFAULT_AGENCY_SETTINGS,
      persisted: false,
    };
  }
  const state = await readState();
  return {
    properties: state.properties,
    settings: state.settings,
    persisted: true,
  };
}

export function slugifyTitle(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}
