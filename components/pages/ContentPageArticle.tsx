import { breadcrumbSchema, contentPageSchema } from "@/lib/schema";
import type { ContentPage } from "@/lib/types";
import { JsonLd, PageJsonLd, parseSchemaText } from "@/components/ui/JsonLd";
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
 * A new page (Sanity type "page") at /<slug>/, in the smiles-v2 design
 * (components/pages/SanityPageLayout.tsx). Structured data: the CMS text (seo.schema) when valid, otherwise a plain
 * WebPage, plus the breadcrumb.
 */
export function ContentPageArticle({ page }: { page: ContentPage }) {
  const path = `/${page.slug}/`;
  const custom = parseSchemaText(page.seo.schema)
    ?.map(withoutRatings)
    .filter((x): x is Record<string, unknown> => x !== undefined);
  const schemas = custom?.length ? custom : [contentPageSchema(page, path)];
  return (
    <>
      <PageJsonLd path={path} />
      {schemas.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <JsonLd data={breadcrumbSchema([{ name: page.title, path }])} />
      <SanityPageLayout slug={page.slug} title={page.title} body={page.body} />
    </>
  );
}
