import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getContentPage, getContentPages, getHome, getShared, getSiteSettings, getTestimonials, getTreatment, getTreatments, swapped } from "@/lib/content";
import { onHold, WEDDING_ON_HOLD_PATH, WEDDING_SLUG } from "@/lib/data/on-hold";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, treatmentSchema } from "@/lib/schema";
import { JsonLd, PageJsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { ContentPageArticle } from "@/components/pages/ContentPageArticle";
import { ServiceTemplate } from "@/components/service/ServiceTemplate";

/*
 * Every treatment page lives at the site root (/dental-implants/), as on the old WordPress site.
 * New pages (Sanity type "page") live there too, at /<url>/; a treatment with the same address wins.
 * This file is the page itself; page.static.tsx and page.vercel.tsx route to it.
 */
type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const [treatments, pages] = await Promise.all([getTreatments(), getContentPages()]);
  return [...new Set([...treatments.map((t) => t.slug), ...pages.map((p) => p.slug), WEDDING_SLUG])].map((slug) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const t = await getTreatment(slug);
  if (t) return pageMetadata(t.seo, `/${slug}/`, t.hero.images[0]);
  const page = await getContentPage(slug);
  return page ? pageMetadata(page.seo, `/${slug}/`) : {};
}

/* Service pages that also show the home page's Before and After gallery (same photos, heading and labels), placed
   right after the page's main treatment content (its first details section): only some of the cosmetic pages.
   Not Dental Veneers, whose banner already shows these same photos, nor the general dentistry pages. */
// No before and after slider on Dental Implants, Invisalign, Clear Aligners, All-on-X, Bridges, Dentures, Full Mouth Reconstruction and Worn Teeth Rehabilitation (Katrin, Dec 18, in the review chat).
const beforeAfterPages = new Set([
  "cosmetic-dentistry",
  "teeth-whitening-treatment",
  "smile-makeovers",
  // Reconstructive Dentistry and Dental Crowns lose the slider too (Katrin, Dec 18: the unnamed note after the reconstructive one, and "for dental crowns see above" about the bridge photo that is not a bridge).
]);

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;
const hubNames = { general: "General Dentistry", cosmetic: "Cosmetic Dentistry", restorative: "Reconstructive Dentistry" } as const;

export default async function SlugPage(props: Props) {
  const { slug } = await props.params;
  // Someone may already have this address. Temporary, so that no browser remembers it once the page is back.
  if (onHold.packages && slug === WEDDING_SLUG) permanentRedirect(WEDDING_ON_HOLD_PATH);
  const [t, shared, settings, reviews, home] = await Promise.all([swapped(`/${slug}/`, getTreatment(slug)), swapped(`/${slug}/`, getShared()), getSiteSettings(), getTestimonials(), swapped(`/${slug}/`, getHome())]);
  if (!t) {
    const page = await getContentPage(slug);
    if (!page) notFound();
    return <ContentPageArticle page={page} />;
  }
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
      <ServiceTemplate t={t} shared={shared} settings={settings} reviews={reviews} beforeAfter={ba} galleryText={home.beforeAfter} ctaBand={home.ctaBand} />
      {/* Last, so the ids React gives the parts above stay as they were. */}
      <PageJsonLd path={path} />
    </>
  );
}
