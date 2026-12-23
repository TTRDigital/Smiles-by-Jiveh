import "server-only";

import { draftMode } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { replacePhoto } from "@/lib/data/replaced-photos";
import { apiVersion, dataset, projectId } from "@/sanity/env";

/**
 * Fetch published content from Sanity's API CDN (drafts in draft mode on Vercel, see below).
 *
 * - Static export (SiteGround): runs at build time only; publishing in Sanity
 *   starts a rebuild + upload (.github/workflows/deploy-siteground.yml).
 * - Vercel: published reads are cached and tagged "sanity" plus the given
 *   tags (the document id for singletons, the type for collections), which
 *   the signed Sanity webhook at /api/revalidate refreshes on publish.
 * - Never throws: returns null on any failure so pages fall back to
 *   lib/content.ts defaults and the site keeps working.
 */
export async function sanityFetch<T>(query: string, params: Record<string, unknown> = {}, tags: string[] = []): Promise<T | null> {
  if (!projectId) return null;

  // Draft preview (any Vercel deployment, production included): when draft mode is on, read unpublished drafts straight from the API with
  // the read token. The token is only ever used in draft mode, which only a correctly signed /api/preview link (PREVIEW_SECRET) can turn on.
  const draft = !!process.env.VERCEL && !!process.env.PREVIEW_SECRET && !!process.env.SANITY_READ_TOKEN && (await isDraftMode());

  const search = new URLSearchParams({ query, perspective: draft ? "drafts" : "published" });
  for (const [key, value] of Object.entries(params)) {
    search.set(`$${key}`, JSON.stringify(value));
  }
  const url = `https://${projectId}.${draft ? "api" : "apicdn"}.sanity.io/v${apiVersion}/data/query/${dataset}?${search}`;

  try {
    const res = await fetch(url, draft ? { cache: "no-store", headers: { Authorization: `Bearer ${process.env.SANITY_READ_TOKEN}` } } : { cache: "force-cache", next: { tags: [...new Set(["sanity", ...tags])] } });
    if (!res.ok) {
      console.warn(`[sanity] ${res.status} for query tags=${tags.join(",")}`);
      return null;
    }
    const json = (await res.json()) as { result?: T };
    return json.result == null ? null : renamePractice(json.result);
  } catch (error) {
    console.warn("[sanity] fetch failed, using fallbacks", error);
    return null;
  }
}

/*
 * Jiveh Aesthetics (Dec 18, 2026): the practice is renamed on this version of the site. Sanity is shared with the
 * live smilesbyjiveh.com, which still says "Smiles By Jiveh", so the content stays as it is in Sanity and this site
 * swaps the name as it reads it (and the photos with the old name printed on them, lib/data/replaced-photos.ts). Slugs, ids and the smilesbyjiveh.com domain and email are untouched (no spaces).
 */
// "formerly Smiles By Jiveh" keeps the old name.
const OLD_NAME = /(?<!formerly )smiles by jiveh(?! main form)/gi;
function renamePractice<T>(value: T): T {
  if (typeof value === "string") return value.replace(OLD_NAME, "Jiveh Aesthetics") as T;
  if (Array.isArray(value)) return value.map(renamePractice) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(replacePhoto(value)).map(([k, v]) => [k, renamePractice(v)])) as T;
  return value;
}

// draftMode() throws outside a request (generateStaticParams at build time, where the
// Vercel build has PREVIEW_SECRET set): there is no draft there, so read published content.
export async function isDraftMode(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch (error) {
    unstable_rethrow(error);
    return false;
  }
}
