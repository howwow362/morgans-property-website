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

export const metadata: Metadata = {
  title: {
    default: "Morgan's Property | Estate & Letting Agents in Selston & Nottinghamshire",
    template: "%s | Morgan's Property",
  },
  description:
    "Independent estate and letting agents based in Selston, Nottinghamshire (NG16). Property sales, lettings, instant valuations, and live client sales progression covering a 20-mile radius from Ball Hill, Heanor across Nottinghamshire & Derbyshire.",
  metadataBase: new URL("https://morganssales.co.uk"),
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
