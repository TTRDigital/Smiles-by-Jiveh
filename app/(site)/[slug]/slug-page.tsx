import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContentPage, getContentPages, getShared, getSiteSettings, getTestimonials, getTreatment, getTreatments } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, treatmentSchema } from "@/lib/schema";
import { JsonLd, PageJsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/sections/PageHero";
import { Blocks } from "@/components/sections/Blocks";
import { ContentPageArticle } from "@/components/pages/ContentPageArticle";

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

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;
const hubNames = { general: "General Dentistry", cosmetic: "Cosmetic Dentistry", restorative: "Reconstructive Dentistry" } as const;

export default async function SlugPage(props: Props) {
  const { slug } = await props.params;
  const [t, shared, settings, reviews] = await Promise.all([getTreatment(slug), getShared(), getSiteSettings(), getTestimonials()]);
  if (!t) {
    const page = await getContentPage(slug);
    if (!page) notFound();
    return <ContentPageArticle page={page} />;
  }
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
      <Blocks blocks={t.blocks} shared={shared} settings={settings} reviews={reviews} />
      {/* Last, so the ids React gives the parts above stay as they were. */}
      <PageJsonLd path={path} />
    </>
  );
}
