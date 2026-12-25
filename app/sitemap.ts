import type { MetadataRoute } from "next";
import { getContentPages, getPosts, getTreatments } from "@/lib/content";
import { spanishEquestrianOnHold } from "@/lib/data/on-hold";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [treatments, posts, pages] = await Promise.all([getTreatments(), getPosts(), getContentPages()]);
  const treatmentSlugs = new Set(treatments.map((t) => t.slug));
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") => ({ url: absoluteUrl(path), changeFrequency, priority });
  return [
    entry("/", 1, "weekly"),
    entry("/who-we-are/", 0.8),
    entry("/meet-dr-jiveh/", 0.8),
    entry("/membership/", 0.8),
    entry("/equestrian-dentist-wellington/", 0.7),
    ...(spanishEquestrianOnHold ? [] : [entry("/es/dentista-ecuestre-wellington/", 0.6)]),
    entry("/dentist-away-from-home/", 0.7),
    entry("/insurance-payment-options/", 0.7),
    entry("/appointment/", 0.9),
    ...treatments.map((t) => entry(`/${t.slug}/`, ["general-dentistry", "cosmetic-dentistry", "reconstructive-dentistry"].includes(t.slug) ? 0.9 : 0.8)),
    // New pages (Sanity type "page"), unless hidden from search or shadowed by a treatment.
    ...pages.filter((p) => !p.noIndex && !treatmentSlugs.has(p.slug)).map((p) => ({ ...entry(`/${p.slug}/`, 0.7), lastModified: p.updated })),
    ...(posts.length ? [entry("/blog/", 0.5, "weekly"), ...posts.map((p) => ({ ...entry(`/blog/${p.slug}/`, 0.5), lastModified: p.date }))] : []),
    entry("/privacy-policy/", 0.1, "yearly"),
  ];
}
