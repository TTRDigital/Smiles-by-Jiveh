import { breadcrumbSchema, contentPageSchema } from "@/lib/schema";
import type { ContentPage } from "@/lib/types";
import { JsonLd, parseSchemaText } from "@/components/ui/JsonLd";
import { RichText } from "@/components/ui/RichText";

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
 * A new page (Sanity type "page") at /<slug>/, in the same white card as a
 * blog post or the privacy policy: the title as the H1, then the text.
 * Structured data: the CMS text (seo.schema) when valid, otherwise a plain
 * WebPage, plus the breadcrumb.
 */
export function ContentPageArticle({ page }: { page: ContentPage }) {
  const path = `/${page.slug}/`;
  const custom = parseSchemaText(page.seo.schema)
    ?.map(withoutRatings)
    .filter((x): x is Record<string, unknown> => x !== undefined);
  const schemas = custom?.length ? custom : [contentPageSchema(page, path)];
  return (
    <article className="container-x py-[25px]">
      {schemas.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}
      <JsonLd data={breadcrumbSchema([{ name: page.title, path }])} />
      <div className="card mx-auto max-w-[900px] px-5 py-10 md:px-[60px] md:py-[50px]">
        <h1 className="text-[32px] leading-[1.2] md:text-[45px]">{page.title}</h1>
        <RichText
          value={page.body}
          className="mt-8 md:text-lg [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:text-[26px] [&_h2]:leading-[1.25] md:[&_h2]:text-[32px] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-[22px] [&_h3]:leading-[1.3] md:[&_h3]:text-[26px]"
        />
      </div>
    </article>
  );
}
