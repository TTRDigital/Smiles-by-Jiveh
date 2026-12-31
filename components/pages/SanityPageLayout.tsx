import type { Img, Rich } from "@/lib/types";
import { getHome, getShared, getSiteSettings, getTestimonials, getTreatments } from "@/lib/content";
import { formatDate } from "@/lib/text";
import { images } from "@/lib/data/images";
import { beforeAfterOf, closestTreatment, heroPhoto, langOf, parseBody, relatedServices, words } from "@/components/pages/smiles-v2/content";
import type { V2Page } from "@/components/pages/smiles-v2/types";
import { Design } from "@/components/pages/smiles-v2/Design";

/** The TTR OS content template's design version for this site (TTR-3659). */
export const TTR_DESIGN = "smiles-v2";

/*
 * The design of a page or post written in Sanity (by TTR OS or by hand),
 * built from the site's live service pages (components/pages/smiles-v2).
 * This file gathers what the design shows; Design.tsx lays it out.
 */
export async function SanityPageLayout({ slug, title, body, image, date }: { slug: string; title: string; body: Rich; image?: Img; date?: string }) {
  const [treatments, home, shared, settings, reviews] = await Promise.all([getTreatments(), getHome(), getShared(), getSiteSettings(), getTestimonials()]);
  const lang = langOf(title, body);
  // A Spanish page is about the practice, not one treatment: the team photo, no before and after.
  const match = lang === "es" ? null : closestTreatment(slug, treatments);
  const page: V2Page = {
    lang,
    t: words[lang],
    title,
    eyebrow: match?.title ?? settings.name,
    photo: heroPhoto(match, home, image),
    doctor: images.drJiveh,
    date: date ? (lang === "es" ? new Date(date).toLocaleDateString("es-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : formatDate(date)) : undefined,
    ...parseBody(body),
    beforeAfter: beforeAfterOf(match),
    related: relatedServices(match, treatments, home),
    home,
    shared,
    settings,
    reviews,
  };

  // TTR OS design mark: the portal's design gate looks for it in the page's HTML. It sits on this wrapper, not <body>
  // (the root layout every page shares). "contents" keeps the wrapper out of the layout; lang marks a Spanish page.
  return (
    <div data-ttr-design={TTR_DESIGN} lang={lang === "es" ? "es" : undefined} className="contents">
      <Design page={page} />
    </div>
  );
}
