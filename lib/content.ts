import { safeTreatment } from "@/lib/safe-content";
import "server-only";
import { cache } from "react";
import { sanityFetch } from "@/lib/sanity/fetch";
import { merge as mergeOver } from "@/lib/merge";
import { fillMissingAlt } from "@/lib/seo-overrides";
import { fallbackSettings, fallbackShared, fallbackTestimonials } from "@/lib/data/site";
import { fallbackAbout, fallbackAppointment, fallbackDoctor, fallbackHome, fallbackInsurance, fallbackPrivacy } from "@/lib/data/pages";
import { fallbackTreatments } from "@/lib/data/treatments";
import { onHold, WEDDING_SLUG } from "@/lib/data/on-hold";
import { images } from "@/lib/data/images";
import { equestrianEs } from "@/lib/data/communities";
import { spanishEquestrianOnHold } from "@/lib/data/on-hold";
import { applySwaps, swapsFromCms, NO_SWAPS, type Swaps } from "@/lib/photo-swaps";
import type {
  AboutContent,
  AppointmentContent,
  ContentPage,
  DoctorContent,
  Faq,
  HomeContent,
  InsuranceContent,
  LegalContent,
  Post,
  SharedSections,
  SiteSettings,
  Testimonial,
  Treatment,
} from "@/lib/types";

/** CMS content over the built-in content, then alt text from seo/overrides.json on pictures that have none (an empty file changes nothing). */
const merge = <T,>(fallback: T, cms: unknown): T => fillMissingAlt(mergeOver(fallback, cms));

/* ==========================================================================
   Content layer
   Every page reads through these functions at build time. Sanity values win
   when present; anything missing falls back to lib/data, so the site works
   before the CMS is filled in, and an empty field never breaks a page.
   ========================================================================== */

/* ---------- GROQ fragments ---------- */

// alt falls back to the asset's own alt text or title (set once per photo in the media library); components fall back to the section heading.
const IMG = `{ "src": asset->url + "?f=" + coalesce(asset->originalFilename, ""), "alt": coalesce(alt, asset->altText, asset->title, ""), "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height }`;
const SEO = `seo{ title, description, noIndex, schema, "image": ogImage${IMG} }`;
const CTA = `{ label, href }`;
const CARD = `{ icon, title, text, href, linkLabel }`;
const FAQ = `{ question, answer }`;
const PAGE_HERO = `hero{ eyebrow, heading, text, cta${CTA}, "images": images[]${IMG}, "mobileImages": mobileImages[]${IMG}, stacked }`;
const BLOCKS = `blocks[]{
  _type, _key,
  _type == "detailsBlock" => { eyebrow, items[]{ heading, body, "image": image${IMG} } },
  _type == "cardsBlock" => { heading, text, subheading, layout, columns, cards[]${CARD} },
  _type == "splitBlock" => { heading, text, items[]${CARD}, ctas[]${CTA}, "image": image${IMG} },
  _type == "faqBlock" => { eyebrow, heading, items[]${FAQ} },
  _type == "sharedBlock" => { kind, hideButtons }
}`;

/* ---------- Settings ---------- */

/** The menu and the footer without the Spanish Equestrian page while it is on hold, even when they come from Sanity. */
function withoutHeldLinks<T extends Pick<SiteSettings, "nav" | "footerColumns">>(s: T): T {
  if (!spanishEquestrianOnHold) return s;
  const listed = <L extends { href: string }>(links: L[]) => links.filter((l) => l.href !== equestrianEs.path);
  return {
    ...s,
    nav: listed(s.nav).map((n) => (n.children ? { ...n, children: listed(n.children) } : n)),
    footerColumns: s.footerColumns.map((c) => ({ ...c, links: listed(c.links) })),
  };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const cms = await sanityFetch<Partial<SiteSettings>>(
    `*[_id == "siteSettings"][0]{
      name, phone, email, street, city, region, postalCode, hours[]{ label, value }, openingHours,
      googleRating, reviewCount, googlePlaceId, reviewsUrl, writeReviewUrl, mapsUrl, social[]{ network, href },
      headerCta${CTA}, nav[]{ label, href, children[]{ label, href } }, footerColumns[]{ title, links[]{ label, href } },
      copyright, credit${CTA}, reviewsWidgetId, "logo": logo${IMG}
    }`,
    {},
    ["siteSettings"],
  );
  const s = withoutHeldLinks(merge(fallbackSettings, cms));
  // tel: link always follows the displayed phone number.
  const digits = s.phone.replace(/\D/g, "");
  const communityLinks = [
    { label: "Equestrian Community", href: "/equestrian-dentist-wellington/" },
    { label: "Dentist Away from Home", href: "/dentist-away-from-home/" },
  ];
  // Jiveh Aesthetics: the Membership page sits in the About ("Our Practice") menu, even when the menu comes from Sanity.
  const submenus = s.nav.map((item, i) =>
    i === s.nav.findIndex((n) => n.href === "/who-we-are/" && n.children?.length) && !item.children?.some((c) => c.href === "/membership/")
      ? {
          ...item,
          children: [
            ...(item.children ?? []).slice(0, 2),
            { label: "Membership", href: "/membership/" },
            ...(item.children ?? []).slice(2),
            // Community pages (practice's request, Dec 15): last in the same menu.
            ...communityLinks.filter((l) => !item.children?.some((c) => c.href === l.href)),
          ],
        }
      : item,
  );
  // Wedding Smile Package (client, Dec 18): under Cosmetic Dentistry, right after Teeth Whitening, even when the menu comes from Sanity.
  const wedding = { label: "Wedding Smile Package", href: `/${WEDDING_SLUG}/` };
  const withWedding = <T extends { href?: string; label: string }>(links: T[] | undefined): T[] | undefined => {
    if (onHold.packages) return links?.filter((l) => l.href !== wedding.href);
    if (!links || links.some((l) => l.href === wedding.href)) return links;
    const at = links.findIndex((l) => l.href === "/teeth-whitening-treatment/");
    return at < 0 ? links : [...links.slice(0, at + 1), wedding as T, ...links.slice(at + 1)];
  };
  submenus.forEach((n, i) => {
    if (n.href === "/cosmetic-dentistry/" && n.children) submenus[i] = { ...n, children: withWedding(n.children) };
  });
  const footerColumns = s.footerColumns.map((c) => (c.links.some((l) => l.href === "/teeth-whitening-treatment/") ? { ...c, links: withWedding(c.links) ?? c.links } : c));
  // Top menu (client, Dec 18): no "Home" (the logo goes home), and Membership last, right before Book An Appointment.
  const nav = [...submenus.filter((n) => n.href !== "/" && n.href !== "/membership/"), { label: "Membership", href: "/membership/" }];
  // Jiveh Aesthetics: always this site's own logo ("Jiveh" with "aesthetics"); the logo in Sanity is still the live site's.
  return { ...s, nav, footerColumns, logo: fallbackSettings.logo, phoneHref: `tel:+${digits.length === 10 ? `1${digits}` : digits}` };
});

export const getShared = cache(async (): Promise<SharedSections> => {
  const cms = await sanityFetch<Partial<SharedSections>>(
    `*[_id == "sharedSections"][0]{
      whyChooseUs{ eyebrow, heading, text, cards[]${CARD} },
      process{ eyebrow, heading, text, steps[]{ title, text }, ctas[]${CTA} },
      testimonials{ eyebrow, heading }
    }`,
    {},
    ["sharedSections"],
  );
  return merge(fallbackShared, cms);
});

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const cms = await sanityFetch<Testimonial[]>(`*[_type == "testimonial"] | order(order asc, date desc){ name, quote, rating, date, url }`, {}, ["testimonial"]);
  return cms?.length ? cms.map((t) => ({ ...t, rating: t.rating ?? 5 })) : fallbackTestimonials;
});

/** FAQs kept as their own documents in /cms (optional, e.g. for a future FAQ page). */
export const getFaqs = cache(async (): Promise<(Faq & { treatment?: string })[]> => {
  const cms = await sanityFetch<(Faq & { treatment?: string })[]>(`*[_type == "faq"] | order(order asc){ question, answer, "treatment": treatment->slug.current }`, {}, ["faq"]);
  return cms ?? [];
});

/* ---------- Treatments ---------- */

// Leaves out the Wedding Smile page while the packages are on hold, so nothing lists or links to it (sitemap, related services).
const shown = (treatments: Treatment[]) => (onHold.packages ? treatments.filter((t) => t.slug !== WEDDING_SLUG) : treatments);

const TREATMENT = `{ "slug": slug.current, title, category, order, ${PAGE_HERO}, ${BLOCKS}, ${SEO} }`;

export const getTreatments = cache(async (): Promise<Treatment[]> => {
  const cms = await sanityFetch<Partial<Treatment>[]>(`*[_type == "treatment" && defined(slug.current)] | order(order asc) ${TREATMENT}`, {}, ["treatment"]);
  if (!cms?.length) return shown(fallbackTreatments);
  // CMS treatments merge over the matching built-in page; new CMS-only treatments are added.
  const bySlug = new Map(fallbackTreatments.map((t) => [t.slug, t]));
  const merged = cms.map((c) => {
    const base = bySlug.get(c.slug ?? "");
    return base ? merge(base, c) : merge({ ...fallbackTreatments[0], blocks: [], slug: c.slug ?? "" }, c);
  });
  const missing = fallbackTreatments.filter((f) => !cms.some((c) => c.slug === f.slug));
  // Half-filled content (drafts above all) is made safe to render: no page may crash on it (Dental Cleanings, Dec 9).
  return fillMissingAlt(shown([...merged, ...missing]).map(safeTreatment).sort((a, b) => a.order - b.order));
});

export async function getTreatment(slug: string) {
  return (await getTreatments()).find((t) => t.slug === slug) ?? null;
}

/* ---------- Posts ---------- */

export const getPosts = cache(async (): Promise<Post[]> => {
  const cms = await sanityFetch<Post[]>(
    `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))] | order(date desc){ "slug": slug.current, title, excerpt, date, "image": image${IMG}, body, ${SEO} }`,
    {},
    ["post"],
  );
  return fillMissingAlt(cms ?? []);
});

/* ---------- New pages (Sanity type "page", shown at /<slug>/) ---------- */

// The address comes from the URL field, or from "path" (/my-page/) when TTR OS filled only that.
const PAGE_SLUG = `coalesce(slug.current, string::split(path, "/")[1])`;

export type ContentPageRef = { slug: string; noIndex?: boolean; updated?: string };

/** Every published page: for prerendering and the sitemap. */
export const getContentPages = cache(async (): Promise<ContentPageRef[]> => {
  const cms = await sanityFetch<Partial<ContentPageRef>[]>(`*[_type == "page" && defined(title)]{ "slug": ${PAGE_SLUG}, "noIndex": seo.noIndex, "updated": _updatedAt }`, {}, ["page"]);
  return (cms ?? []).filter((p): p is ContentPageRef => typeof p.slug === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug));
});

/** One page by its address (the draft in draft mode), or null. */
export const getContentPage = cache(async (slug: string): Promise<ContentPage | null> => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const cms = await sanityFetch<{ title?: string; body?: ContentPage["body"]; seo?: Partial<ContentPage["seo"]> }>(
    `*[_type == "page" && defined(title) && (slug.current == $slug || (!defined(slug.current) && path == $path))][0]{ title, body, ${SEO} }`,
    { slug, path: `/${slug}/` },
    ["page"],
  );
  if (!cms?.title) return null;
  return { slug, title: cms.title, body: cms.body ?? [], seo: { ...cms.seo, title: cms.seo?.title || `${cms.title} - Jiveh Aesthetics`, description: cms.seo?.description ?? "" } };
});

/* ---------- Pages ---------- */

export const getHome = cache(async (): Promise<HomeContent> => {
  const cms = await sanityFetch<Partial<HomeContent>>(
    `*[_id == "homePage"][0]{
      hero{ heading, text, videoUrl, "image": image${IMG}, ctas[]${CTA} },
      intro{ eyebrow, heading, cards[]${CARD} },
      about{ heading, text, cta${CTA}, "image": image${IMG} },
      services{ heading, text, slides[]{ title, text, href, "image": image${IMG} } },
      doctor{ eyebrow, heading, text, highlights, cta${CTA}, "image": image${IMG} },
      beforeAfter{ eyebrow, heading, "images": images[]${IMG} },
      testimonials{ eyebrow, heading },
      contact{ eyebrow, heading, lead, text, ghlFormId, formNote },
      ctaBand{ heading, text, ctas[]${CTA}, "image": image${IMG} },
      ${SEO}
    }`,
    {},
    ["homePage"],
  );
  const home = merge(fallbackHome, cms);
  // The banner takes the wide copy of the team photo (lib/data/replaced-photos.ts gives the closer one).
  return home.hero.image.src === images.teamFrontDesk.src ? { ...home, hero: { ...home.hero, image: images.heroVideoPoster } } : home;
});

export const getAbout = cache(async (): Promise<AboutContent> => {
  const cms = await sanityFetch<Partial<AboutContent>>(
    `*[_id == "aboutPage"][0]{
      hero{ eyebrow, heading, text, cta${CTA}, "image": image${IMG} },
      philosophy{ eyebrow, heading, text, "image": image${IMG} },
      specialties{ heading, items, stats[]{ value, decimals, suffix, label } },
      ${SEO}
    }`,
    {},
    ["aboutPage"],
  );
  const about = merge(fallbackAbout, cms);
  if (!onHold.reviewNumbers) return about;
  // By label, after the merge, so that numbers typed in /cms stay off too.
  const stats = about.specialties.stats.filter((s) => !/google|review|star/i.test(s.label));
  return { ...about, specialties: { ...about.specialties, stats } };
});

export const getDoctor = cache(async (): Promise<DoctorContent> => {
  const cms = await sanityFetch<Partial<DoctorContent>>(
    `*[_id == "doctorPage"][0]{
      hero{ eyebrow, heading, text, cta${CTA}, "image": image${IMG} },
      story{ eyebrow, heading, text, "image": image${IMG} },
      highlights{ heading, items },
      philosophy{ eyebrow, quote },
      ${SEO}
    }`,
    {},
    ["doctorPage"],
  );
  return merge(fallbackDoctor, cms);
});

export const getInsurance = cache(async (): Promise<InsuranceContent> => {
  const cms = await sanityFetch<Partial<InsuranceContent>>(
    `*[_id == "insurancePage"][0]{
      ${PAGE_HERO},
      philosophy{ heading, text },
      payment{ heading, text, directHeading, directText, methods[]{ emoji, label, note }, dueNote, financingHeading, financingText, options[]${CARD} },
      cta{ heading, text, cta${CTA}, "image": image${IMG} },
      ${SEO}
    }`,
    {},
    ["insurancePage"],
  );
  return merge(fallbackInsurance, cms);
});

export const getAppointment = cache(async (): Promise<AppointmentContent> => {
  const cms = await sanityFetch<Partial<AppointmentContent>>(`*[_id == "appointmentPage"][0]{ heading, text, ghlFormId, formNote, contactHeading, contactText, ${SEO} }`, {}, [
    "appointmentPage",
  ]);
  return merge(fallbackAppointment, cms);
});

export const getPrivacy = cache(async (): Promise<LegalContent> => {
  const cms = await sanityFetch<Partial<LegalContent>>(`*[_id == "privacyPage"][0]{ heading, updated, body, ${SEO} }`, {}, ["privacyPage"]);
  return merge(fallbackPrivacy, cms);
});

/* ---------- Photo and word swaps (TTR-6226) ---------- */

/** A built-in page's photo and word swaps (lib/photo-swaps.ts), published only. None when Sanity has none or can't be reached: the page shows as it is. */
export const getSwaps = cache(async (path: string): Promise<Swaps> => {
  const raw = await sanityFetch<Record<string, unknown>>(`*[_type == "photoSwaps" && path == $path && !(_id in path("drafts.**"))][0]{"swaps": swaps[]{_key, from, "image": image${IMG}}, textSwaps}`, { path }, ["photoSwaps"]);
  return raw ? swapsFromCms(raw, (v) => (typeof v.src === "string" && v.src ? { src: v.src, alt: typeof v.alt === "string" ? v.alt : "", width: Number(v.width) || undefined, height: Number(v.height) || undefined } : null)) : NO_SWAPS;
});
/** The page's own content with its swaps applied, for what the page shows. Never used for metadata. */
export async function swapped<T>(path: string, value: T | Promise<T>): Promise<T> {
  const [v, s] = await Promise.all([value, getSwaps(path)]);
  return applySwaps(v, s);
}
