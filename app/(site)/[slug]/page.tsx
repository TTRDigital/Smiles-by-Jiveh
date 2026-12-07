import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHome, getShared, getSiteSettings, getTestimonials, getTreatment, getTreatments } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, treatmentSchema } from "@/lib/schema";
import { JsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { Blocks } from "@/components/sections/Blocks";
import { HomeBeforeAfter } from "@/components/home/HomeSections";

/* Every treatment page lives at the site root (/dental-implants/), as on the old WordPress site. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getTreatments()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const t = await getTreatment(slug);
  if (!t) return {};
  return pageMetadata(t.seo, `/${slug}/`, t.hero.images[0]);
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

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;
const hubNames = { general: "General Dentistry", cosmetic: "Cosmetic Dentistry", restorative: "Reconstructive Dentistry" } as const;

export default async function TreatmentPage(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  const [t, shared, settings, reviews, home] = await Promise.all([getTreatment(slug), getShared(), getSiteSettings(), getTestimonials(), getHome()]);
  if (!t) notFound();
  const ba = beforeAfterPages.has(slug) && home.beforeAfter.images.length ? home.beforeAfter : null;
  const split = ba ? t.blocks.findIndex((b) => b._type === "detailsBlock") + 1 : t.blocks.length;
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
      <Blocks blocks={t.blocks.slice(0, split)} shared={shared} settings={settings} reviews={reviews} />
      {ba ? <HomeBeforeAfter data={ba} /> : null}
      {split < t.blocks.length ? <Blocks blocks={t.blocks.slice(split)} shared={shared} settings={settings} reviews={reviews} /> : null}
    </>
  );
}
