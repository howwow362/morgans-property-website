export type PropertyStatus = "For Sale" | "To Let" | "Sold STC" | "Sold";
export type PropertyCategory = "sale" | "rent";
export type PropertyType =
  | "Detached"
  | "Semi-Detached"
  | "Terraced"
  | "Bungalow"
  | "Cottage"
  | "Flat / Apartment";

export interface FloorplanRoom {
  name: string;
  floor: "Ground" | "First";
  dimensions: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  address: string;
  town: string;
  postcode: string;
  price: number;
  priceQualifier: "Offers Over" | "Offers in the Region of" | "Guide Price" | "OIRO" | "Asking Price" | "PCM" | "Sold For";
  category: PropertyCategory;
  status: PropertyStatus;
  soldDate?: string;
  type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  receptions: number | null;
  sqft: number | null;
  tenure: "Freehold" | "Leasehold" | "N/A (Rental)";
  epcRating: "A" | "B" | "C" | "D" | "E" | null;
  councilTaxBand: "A" | "B" | "C" | "D" | "E" | "F" | null;
  lat: number;
  lng: number;
  summary: string;
  description: string;
  features: string[];
  images: string[];
  floorplanImageUrl?: string;
  floorplanRooms?: FloorplanRoom[];
  isSample: boolean;
  featured?: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  type: "viewing" | "valuation" | "contact";
  name: string;
  email: string;
  phone: string;
  propertyId?: string;
  propertyTitle?: string;
  postcode?: string;
  address?: string;
  propertyType?: string;
  bedrooms?: number;
  bathrooms?: number;
  condition?: string;
  preferredDate?: string;
  message?: string;
  estimatedRange?: string;
  createdAt: string;
  status: "New" | "Contacted" | "Booked" | "Archived";
}

export interface AgencySettings {
  name: string;
  tagline: string;
  location: string;
  domain: string;
  phone: string;
  email: string;
  officeHours: string;
}

export interface AreaGuide {
  slug: string;
  name: string;
  postcode: string;
  tagline: string;
  summary: string;
  highlights: string[];
  commute: string;
  propertyMix: string;
  image: string;
}

export interface HubArticle {
  slug: string;
  title: string;
  category: "Sellers" | "Buyers" | "Landlords" | "Local Market";
  readTime: string;
  date: string;
  excerpt: string;
  image: string;
  sections: { heading: string; body: string }[];
}
