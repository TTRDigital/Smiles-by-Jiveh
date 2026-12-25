import type { Metadata, Viewport } from "next";
import { Manrope, Tenor_Sans } from "next/font/google";
import { siteUrl } from "@/lib/site";

/*
 * Root layout is intentionally bare: the website's styles and chrome live
 * in app/(site)/layout.tsx so the embedded Sanity Studio at /cms loads
 * without them.
 */

// Two families: Newsreader (light display serif) for headings and Manrope for text. The design draws Newsreader only
// at its light weight (300), so that one weight is downloaded, upright and italic (about 25 KB each instead of a 58 KB
// variable file). The italic is the accent phrase in headings, often in the first screen's headline, so it is
// preloaded too: left to load late, it swapped in and moved the headline (layout shift).
const tenor = Tenor_Sans({ subsets: ["latin"], display: "swap", variable: "--font-tenor", weight: "400" });
const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Jiveh Aesthetics", template: "%s - Jiveh Aesthetics" },
  description: "Elevated dentistry and a personalized experience with Dr. Farokh Jiveh in Royal Palm Beach, FL.",
  applicationName: "Jiveh Aesthetics",
  formatDetection: { telephone: false, address: false, email: false },
  // The practice's own J in a circle, the version its logo kit names for the browser tab (Katrin, Dec 21). The J is filled white, so it also shows on a dark tab.
  icons: { icon: [{ url: "/images/brand/icon-jiveh-aesthetics-192.png", type: "image/png", sizes: "192x192" }], apple: "/images/brand/icon-jiveh-aesthetics-192.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f8f5ef" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US" className={`${tenor.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
