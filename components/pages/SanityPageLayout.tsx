import type { HomeContent, Img, Rich, SharedSections, SiteSettings, Testimonial, Treatment } from "@/lib/types";
import { images } from "@/lib/data/images";
import { PageHero } from "@/components/sections/PageHero";
import { DetailsSection } from "@/components/sections/DetailsSection";
import { CardSection } from "@/components/sections/Card";
import { ReviewsCard, WhyChooseUs } from "@/components/sections/SharedSections";
import { HomeCtaBand, HomeServices } from "@/components/home/HomeSections";
import { RichText } from "@/components/ui/RichText";

/*
 * The design of a page or post written in Sanity (by TTR OS or by hand), laid
 * out like the site's treatment pages. Everything here is the site's own: the
 * words are the page's text plus sections already on every treatment page
 * (Why Choose Us, reviews) and the home page (services, closing band); the
 * photos are the site's. Nothing new is said, and no rating markup is added.
 *
 *   1. Hero: a site photo (from the treatment the address names, else the team
 *      photo) beside the title, the opening text and the header's booking button.
 *   2. Sections: the text split at its H2 headings, with the "on this page" list.
 *   3. Trust row: Why Choose Smiles By Jiveh (shared, as on treatment pages).
 *   4. Reviews (shared, as on treatment pages; the widget loads on scroll).
 *   5. Related services: the home page's services slider, closest match first.
 *   6. Book-a-visit band: the home page's closing band.
 */

type Block = Rich[number] & { style?: string; children?: { text?: string }[] };

const hubs = { general: "/general-dentistry/", cosmetic: "/cosmetic-dentistry/", restorative: "/reconstructive-dentistry/" } as const;

// Words in an address that never pick a treatment (places and filler).
const STOP = new Set(["a", "an", "and", "the", "of", "in", "for", "to", "how", "what", "why", "is", "near", "me", "my", "your", "vs", "fl", "florida", "wellington", "royal", "palm", "beach", "dentist", "dental", "dentistry", "best", "cost", "guide"]);
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w))
    .filter((w) => w && !STOP.has(w));

/** The treatment whose address shares the most words with this one (ties: the earlier treatment), or null. */
export function closestTreatment(slug: string, treatments: Treatment[]): Treatment | null {
  const want = new Set(words(slug));
  let best: Treatment | null = null;
  let score = 0;
  for (const t of treatments) {
    const s = words(t.slug).filter((w) => want.has(w)).length;
    if (s > score) [best, score] = [t, s];
  }
  return best;
}

/** The opening text (before the first H2) and one section per H2. */
function splitAtHeadings(body: Rich) {
  const intro: Rich = [];
  const sections: { heading: string; body: Rich }[] = [];
  for (const b of body as Block[]) {
    if (b._type === "block" && b.style === "h2") {
      const heading = (b.children ?? []).map((c) => c.text ?? "").join("").trim();
      if (heading) {
        sections.push({ heading, body: [] });
        continue;
      }
    }
    (sections.length ? sections[sections.length - 1].body : intro).push(b);
  }
  return { intro, sections };
}

export function SanityPageLayout({
  slug,
  title,
  body,
  image,
  eyebrow,
  treatments,
  home,
  shared,
  settings,
  reviews,
}: {
  slug: string;
  title: string;
  body: Rich;
  /** The page's own photo (a post's main image); otherwise one is chosen from the site. */
  image?: Img;
  eyebrow?: string;
  treatments: Treatment[];
  home: Pick<HomeContent, "services" | "ctaBand">;
  shared: SharedSections;
  settings: SiteSettings;
  reviews: Testimonial[];
}) {
  const match = closestTreatment(slug, treatments);
  const photo = image ?? match?.hero.images[0] ?? images.teamGroup;
  const { intro, sections } = splitAtHeadings(body);
  // The hero card keeps to the first two paragraphs; any longer opening continues in the first card below.
  const heroText = intro.slice(0, 2);
  const rest = intro.slice(2);

  // Related services: the slide for the matching treatment (or its group) first.
  const related = match ? [`/${match.slug}/`, hubs[match.category]] : [];
  const rank = (href: string) => {
    const i = related.indexOf(href);
    return i < 0 ? related.length : i;
  };
  const slides = [...home.services.slides].sort((a, b) => rank(a.href) - rank(b.href));

  return (
    <>
      <PageHero hero={{ eyebrow, heading: title, text: heroText, cta: settings.headerCta, images: [photo] }} />
      {rest.length ? (
        <CardSection>
          <RichText value={rest} className="text-[15px] leading-[1.65] md:text-lg" />
        </CardSection>
      ) : null}
      {sections.length ? <DetailsSection block={{ _type: "detailsBlock", items: sections }} /> : null}
      <WhyChooseUs data={shared.whyChooseUs} />
      <ReviewsCard data={shared.testimonials} settings={settings} reviews={reviews} />
      <HomeServices services={{ ...home.services, slides }} />
      <HomeCtaBand band={home.ctaBand} />
    </>
  );
}
