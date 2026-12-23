import type { ContentPage, Faq, SiteSettings, Treatment } from "@/lib/types";
import { absoluteUrl, FORMER_NAME, siteUrl } from "@/lib/site";
import { images } from "@/lib/data/images";

const BUSINESS_ID = `${siteUrl}/#dentist`;

/** Home page only: the name Google shows for the site, and the name it had before. */
export function websiteSchema(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: s.name,
    alternateName: [FORMER_NAME],
    publisher: { "@id": BUSINESS_ID },
  };
}

/** Dentist (a LocalBusiness) for the whole site, from the practice's own address, phone and hours. */
export function businessSchema(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": ["Dentist", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: s.name,
    alternateName: FORMER_NAME,
    url: `${siteUrl}/`,
    telephone: s.phone,
    email: s.email,
    logo: absoluteUrl(s.logo.src.startsWith("http") ? "/images/brand/logo-jiveh-aesthetics.png" : s.logo.src),
    image: absoluteUrl(images.heroVideoPoster.src),
    address: { "@type": "PostalAddress", streetAddress: s.street, addressLocality: s.city, addressRegion: s.region, postalCode: s.postalCode, addressCountry: "US" },
    openingHours: s.openingHours,
    ...(s.mapsUrl ? { hasMap: s.mapsUrl } : {}),
    areaServed: ["Royal Palm Beach", "Wellington", "Palm Beach County"].map((name) => ({ "@type": "City", name })),
    founder: { "@id": `${siteUrl}/meet-dr-jiveh/#dr-jiveh` },
    knowsLanguage: ["en", "es"],
    sameAs: [s.mapsUrl, ...s.social.map((x) => x.href)].filter(Boolean),
  };
}

export function doctorSchema(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${siteUrl}/meet-dr-jiveh/#dr-jiveh`,
    name: "Dr. Farokh Jiveh",
    jobTitle: "Dentist",
    url: absoluteUrl("/meet-dr-jiveh/"),
    image: absoluteUrl(images.drJiveh.src),
    worksFor: { "@id": BUSINESS_ID },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Medical College of Virginia School of Dentistry" },
      { "@type": "CollegeOrUniversity", name: "University of California, San Francisco (UCSF)" },
    ],
    telephone: s.phone,
  };
}

export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

export function faqSchema(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function treatmentSchema(t: Treatment, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: t.seo.title,
    description: t.seo.description,
    url: absoluteUrl(path),
    about: { "@type": "MedicalProcedure", name: t.title },
    publisher: { "@id": BUSINESS_ID },
  };
}

/** A new page (Sanity type "page") when it has no structured data of its own. */
export function contentPageSchema(page: ContentPage, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.seo.title,
    description: page.seo.description,
    url: absoluteUrl(path),
    publisher: { "@id": BUSINESS_ID },
  };
}
