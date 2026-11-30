import { breadcrumbSchema, contentPageSchema } from "@/lib/schema";
import { getHome, getShared, getSiteSettings, getTestimonials, getTreatments } from "@/lib/content";
import type { ContentPage } from "@/lib/types";
import { JsonLd, parseSchemaText } from "@/components/ui/JsonLd";
import { SanityPageLayout } from "@/components/pages/SanityPageLayout";

// Never on this site: review or rating markup. Removed from the CMS text wherever it sits.
const BANNED = new Set(["AggregateRating", "Review"]);
function withoutRatings(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutRatings).filter((v) => v !== undefined);
  if (typeof value !== "object" || value === null) return value;
  const node = value as Record<string, unknown>;
  if ([node["@type"]].flat().some((t) => typeof t === "string" && BANNED.has(t))) return undefined;
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(node)) {
    if (key === "aggregateRating" || key === "review") continue;
    const kept = withoutRatings(v);
    if (kept !== undefined) out[key] = kept;
  }
  return out;
}

/*
 * A new page (Sanity type "page") at /<slug>/, laid out like a treatment page
 * (components/pages/SanityPageLayout.tsx): photo hero with the title as the H1,
 * the text in sections, then the site's shared sections and closing band.
 * Structured data: the CMS text (seo.schema) when valid, otherwise a plain
 * WebPage, plus the breadcrumb. The shared sections add none.
 */
export async function ContentPageArticle({ page }: { page: ContentPage }) {
  const path = `/${page.slug}/`;
  const custom = parseSchemaText(page.seo.schema)
    ?.map(withoutRatings)
    .filter((x): x is Record<string, unknown> => x !== undefined);
  const schemas = custom?.length ? custom : [contentPageSchema(page, path)];
  const [treatments, home, shared, settings, reviews] = await Promise.all([getTreatments(), getHome(), getShared(), getSiteSettings(), getTestimonials()]);
  return (
    <>
      {schemas.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <JsonLd data={breadcrumbSchema([{ name: page.title, path }])} />
      <SanityPageLayout slug={page.slug} title={page.title} body={page.body} treatments={treatments} home={home} shared={shared} settings={settings} reviews={reviews} />
    </>
  );
}
