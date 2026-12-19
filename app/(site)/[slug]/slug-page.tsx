import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentPage, getContentPages, getHome, getShared, getSiteSettings, getTestimonials, getTreatment, getTreatments } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, treatmentSchema } from "@/lib/schema";
import { JsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { ContentPageArticle } from "@/components/pages/ContentPageArticle";
import { ServiceTemplate } from "@/components/service/ServiceTemplate";
import { korWhitening } from "@/lib/data/service-extras";
import { images } from "@/lib/data/images";
import { korPackageLine, tmjRelief } from "@/lib/data/packages";
import type { Img } from "@/lib/types";
import type { Feature } from "@/components/service/ServiceTemplate";

/*
 * Every treatment page lives at the site root (/dental-implants/), as on the old WordPress site.
 * New pages (Sanity type "page") live there too, at /<url>/; a treatment with the same address wins.
 * This file is the page itself; page.static.tsx and page.vercel.tsx route to it.
 */
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const [treatments, pages] = await Promise.all([getTreatments(), getContentPages()]);
  return [...new Set([...treatments.map((t) => t.slug), ...pages.map((p) => p.slug)])].map((slug) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const t = await getTreatment(slug);
  if (t) return pageMetadata(t.seo, `/${slug}/`, heroPhotos[slug] ?? t.hero.images[0]);
  const page = await getContentPage(slug);
  return page ? pageMetadata(page.seo, `/${slug}/`) : {};
}

/* Service pages that also show the home page's Before and After gallery (same photos, heading and labels), placed
   right after the page's main treatment content (its first details section). The practice's review (Dec 18): it
   belongs only on some cosmetic pages, so it is on these three; Dental Veneers shows the same photos in its banner. */
const beforeAfterPages = new Set(["cosmetic-dentistry", "teeth-whitening-treatment", "smile-makeovers"]);

/* The practice's review (Dec 18): no photo beside a page's first topics (numbered 01, 02, ...); the number is how many
   (Infinity: every topic). Later topics keep the photo they had. */
const textOnlyTopics: Record<string, number> = {
  "dental-crowns": 3,
  "dental-bridges": 3,
  dentures: 3,
  "root-canal-treatment": 3,
  "sleep-apnea-treatment": 3,
  "oral-surgery": 3,
  "sedation-dentistry": 3,
  "teeth-whitening-treatment": 3,
  invisalign: 3,
  "clear-aligners": 3,
  "tooth-color-fillings": 3,
  "dental-implants": 3,
  "laser-dental-treatment": 3,
  "all-on-x-full-arch-restoration": 3,
  "full-mouth-reconstruction": 3,
  "cosmetic-dentistry": Infinity,
  "reconstructive-dentistry": 3,
  "dental-veneers": 4,
  "worn-teeth-rehabilitation": 4,
  "tmj-treatment": 1,
};

/* The home page's membership section, above Why Choose (the practice's review, Dec 18). */
const membershipPages = new Set(["dental-cleanings", "gum-therapy"]);

/* A block of the practice's own words before the page's topics (the practice's review, Dec 18). Teeth Whitening: with
   the three KöR photos Dr. Jiveh sent, and a line pointing to the Wedding Smile Package, which includes KöR. */
const features: Record<string, Feature> = {
  "teeth-whitening-treatment": { ...korWhitening, images: [images.korWhitening1, images.korWhitening2, images.korWhitening3], line: korPackageLine },
};

/* A package from the practice's one-pager, above Why Choose (the practice's review, Dec 18). */
const packages = { "tmj-treatment": tmjRelief } as const;

/* The page photo the practice asked for in place of the current one (the practice's review, Dec 18). Set here so it
   also replaces the photo the page has in /cms. */
const heroPhotos: Record<string, Img> = { "reconstructive-dentistry": images.baReconstructiveTeeth };

/* Dr. Jiveh's own before and after photos of one patient, after the page's topics (the practice's review, Dec 18). */
const casePairs: Record<string, { before: Img; after: Img }> = {
  "reconstructive-dentistry": { before: images.baReconstructiveFaceBefore, after: images.baReconstructiveFaceAfter },
};

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;
const hubNames = { general: "General Dentistry", cosmetic: "Cosmetic Dentistry", restorative: "Reconstructive Dentistry" } as const;

export default async function SlugPage(props: Props) {
  const { slug } = await props.params;
  const [found, shared, settings, reviews, home] = await Promise.all([getTreatment(slug), getShared(), getSiteSettings(), getTestimonials(), getHome()]);
  if (!found) {
    const page = await getContentPage(slug);
    if (!page) notFound();
    return <ContentPageArticle page={page} />;
  }
  const hero = heroPhotos[slug];
  const t = hero ? { ...found, hero: { ...found.hero, images: [hero, ...found.hero.images.slice(1)] } } : found;
  // Every service page uses the new template (TTR-4016 part 4; Ben's go, Dec 9). The Google reviews are part of it.
  const ba = beforeAfterPages.has(slug) && home.beforeAfter.images.length ? home.beforeAfter : null;
  const path = `/${slug}/`;
  const crumbs =
    hubs[t.category] === path
      ? [{ name: t.title, path }]
      : [
          { name: hubNames[t.category], path: hubs[t.category] },
          { name: t.title, path },
        ];
  return (
    <>
      <SeoSchema seo={t.seo} fallback={treatmentSchema(t, path)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <ServiceTemplate
        t={t}
        shared={shared}
        settings={settings}
        reviews={reviews}
        beforeAfter={ba}
        galleryText={home.beforeAfter}
        ctaBand={home.ctaBand}
        textOnlyTopics={textOnlyTopics[slug] ?? 0}
        membership={membershipPages.has(slug)}
        feature={features[slug]}
        pkg={packages[slug as keyof typeof packages]}
        casePair={casePairs[slug]}
      />
    </>
  );
}
