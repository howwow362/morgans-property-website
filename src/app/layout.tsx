import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Work_Sans } from "next/font/google";
import "./globals.css";
import { PropertyStoreProvider } from "@/lib/store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

const headingFont = Work_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-work-sans",
});

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "Morgan's Property",
  url: "https://morganssales.co.uk",
  telephone: "07523 402437",
  email: "stevenmorgan2024@outlook.com",
  areaServed: "Nottinghamshire and Derbyshire",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Selston",
    addressRegion: "Nottinghamshire",
    addressCountry: "GB",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "17:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "09:00",
      closes: "12:00",
    },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Morgan's Property | Estate & Letting Agents in Selston & Nottinghamshire",
    template: "%s | Morgan's Property",
  },
  description:
    "Independent estate and letting agents based in Selston, Nottinghamshire (NG16). Property sales, lettings, instant valuations, and live client sales progression across 20-mile radius covering Nottinghamshire and Derbyshire.",
  metadataBase: new URL("https://morganssales.co.uk"),
  alternates: { canonical: "./" },
  openGraph: {
    title: "Morgan's Property | Estate & Letting Agents in Selston & Nottinghamshire",
    description:
      "Fast property search, instant valuations, and a live seller & landlord dashboard across Selston and Nottinghamshire.",
    siteName: "Morgan's Property",
    locale: "en_GB",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${bodyFont.variable} ${headingFont.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-slate-900">
        <PropertyStoreProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </PropertyStoreProvider>
      </body>
    </html>
  );
}
