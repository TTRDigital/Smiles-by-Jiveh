import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentPage, getContentPages, getHome, getShared, getSiteSettings, getTestimonials, getTreatment, getTreatments } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, treatmentSchema } from "@/lib/schema";
import { JsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { Blocks } from "@/components/sections/Blocks";
import { ContentPageArticle } from "@/components/pages/ContentPageArticle";
import { HomeBeforeAfter } from "@/components/home/HomeSections";
import { ServiceTemplate, WHY_PHOTO } from "@/components/service/ServiceTemplate";
import type { Block } from "@/lib/types";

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
  if (t) return pageMetadata(t.seo, `/${slug}/`, t.hero.images[0]);
  const page = await getContentPage(slug);
  return page ? pageMetadata(page.seo, `/${slug}/`) : {};
}

/* Service pages that also show the home page's Before and After gallery (same photos, heading and labels), placed
   right after the page's main treatment content (its first details section): the cosmetic and reconstructive pages.
   Not Dental Veneers, whose banner already shows these same photos, nor the general dentistry pages. */
const beforeAfterPages = new Set([
  "cosmetic-dentistry",
  "teeth-whitening-treatment",
  "smile-makeovers",
  "invisalign",
  "clear-aligners",
  "reconstructive-dentistry",
  "dental-implants",
  "all-on-x-full-arch-restoration",
  "dental-crowns",
  "dental-bridges",
  "dentures",
  "full-mouth-reconstruction",
  "worn-teeth-rehabilitation",
]);

/* The new service page template (TTR-4016 part 4), on these pages first for Ben's and Kia's review; then every service page. */
const newTemplatePages = new Set(["reconstructive-dentistry", "teeth-whitening-treatment"]);

/* Every service page shows the Google reviews (TTR-4016 part 3): added at the end when the page has none. */
const withReviews = (blocks: Block[]): Block[] =>
  blocks.some((b) => b._type === "sharedBlock" && b.kind === "testimonials") ? blocks : [...blocks, { _type: "sharedBlock", kind: "testimonials" }];

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;
const hubNames = { general: "General Dentistry", cosmetic: "Cosmetic Dentistry", restorative: "Reconstructive Dentistry" } as const;

export default async function SlugPage(props: Props) {
  const { slug } = await props.params;
  const [t, shared, settings, reviews, home] = await Promise.all([getTreatment(slug), getShared(), getSiteSettings(), getTestimonials(), getHome()]);
  if (!t) {
    const page = await getContentPage(slug);
    if (!page) notFound();
    return <ContentPageArticle page={page} />;
  }
  const ba = beforeAfterPages.has(slug) && home.beforeAfter.images.length ? home.beforeAfter : null;
  if (newTemplatePages.has(slug)) {
    return (
      <>
        <SeoSchema seo={t.seo} fallback={treatmentSchema(t, `/${slug}/`)} />
        <JsonLd data={breadcrumbSchema(hubs[t.category] === `/${slug}/` ? [{ name: t.title, path: `/${slug}/` }] : [{ name: hubNames[t.category], path: hubs[t.category] }, { name: t.title, path: `/${slug}/` }])} />
        <ServiceTemplate t={t} shared={shared} settings={settings} reviews={reviews} beforeAfter={ba} ctaBand={home.ctaBand} />
      </>
    );
  }
  const blocks = withReviews(t.blocks);
  // Why Choose: Dr. Jiveh's portrait, as on the new template.
  const photo = WHY_PHOTO;
  const split = ba ? blocks.findIndex((b) => b._type === "detailsBlock") + 1 : blocks.length;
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
      <PageHero hero={t.hero} />
      <Blocks blocks={blocks.slice(0, split)} shared={shared} settings={settings} reviews={reviews} photo={photo} />
      {ba ? <HomeBeforeAfter data={ba} /> : null}
      {split < blocks.length ? <Blocks blocks={blocks.slice(split)} shared={shared} settings={settings} reviews={reviews} photo={photo} /> : null}
    </>
  );
}
