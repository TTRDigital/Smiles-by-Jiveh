import Link from "next/link";
import type { HomeContent, Img, Rich, SharedSections, Treatment } from "@/lib/types";
import { slugify } from "@/lib/text";
import { images } from "@/lib/data/images";
import { HomeCtaBand, HomeHero } from "@/components/home/HomeSections";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";

/*
 * The design of a page or post written in Sanity (by TTR OS or by hand): calm
 * and content first. Everything here is the site's own: the words are the
 * page's text plus text the site already shows (the Why Choose Us titles, the
 * home page's services and closing band); the photo is the site's. Nothing new
 * is said, and no rating markup is added.
 *
 *   1. Hero: the home page's banner style (photo behind the title, white fade)
 *      with the site's own banner photo from the repo, or a post's own photo.
 *      No video: where it can't play it shows a dark empty box.
 *   2. Trust strip: the Why Choose Smiles By Jiveh titles, small, under the hero
 *      (the first three on phones).
 *   3. One centered reading column inside the site's white rounded card on the
 *      grey page, as on the treatment pages: the opening answer in a subtle card, then
 *      each H2 section, separated by quiet dividers. A questions section (H2
 *      "...questions..." or "FAQ" with H3 questions) becomes the site's accordion.
 *      No photos in the body unless the text has them.
 *   4. Related services: the home page's services as plain text cards, closest first.
 *   5. One book-a-visit band: the home page's closing band.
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

const textOf = (b: Block) => (b.children ?? []).map((c) => c.text ?? "").join("").trim();
const isHeading = (b: Block, style: string) => b._type === "block" && b.style === style && !!textOf(b);

/** The opening text (before the first H2) and one section per H2. */
function splitAt(body: Rich, style: string) {
  const intro: Rich = [];
  const sections: { heading: string; body: Rich }[] = [];
  for (const b of body as Block[]) {
    if (isHeading(b, style)) sections.push({ heading: textOf(b), body: [] });
    else (sections.length ? sections[sections.length - 1].body : intro).push(b);
  }
  return { intro, sections };
}

/** A questions section: an H2 about questions whose H3s are all questions. Returns its text before the first question and the questions. */
function asFaq(section: { heading: string; body: Rich }) {
  if (!/question|faq/i.test(section.heading)) return null;
  const { intro, sections } = splitAt(section.body, "h3");
  if (sections.length < 2 || !sections.every((q) => q.heading.endsWith("?"))) return null;
  return { intro, items: sections };
}

/** The TTR OS content template's design version for this site. */
export const TTR_DESIGN = "smiles-v1";

export function SanityPageLayout({
  slug,
  title,
  body,
  image,
  eyebrow,
  treatments,
  home,
  shared,
}: {
  slug: string;
  title: string;
  body: Rich;
  /** The page's own photo (a post's main image); otherwise the site's banner photo. */
  image?: Img;
  /** Small line above the opening card, e.g. a post's date. */
  eyebrow?: string;
  treatments: Treatment[];
  home: Pick<HomeContent, "services" | "ctaBand">;
  shared: SharedSections;
}) {
  const match = closestTreatment(slug, treatments);
  const { intro, sections } = splitAt(body, "h2");

  // Related services: the matching treatment's slide (or its group's) first, three in all.
  const related = match ? [`/${match.slug}/`, hubs[match.category]] : [];
  const rank = (href: string) => {
    const i = related.indexOf(href);
    return i < 0 ? related.length : i;
  };
  const services = [...home.services.slides].sort((a, b) => rank(a.href) - rank(b.href)).slice(0, 3);

  // TTR OS design mark (TTR-3659): the portal's design gate looks for it in the page's HTML. It sits on this
  // wrapper, not <body>, because <body> is in the root layout, which every page (static export too) shares.
  // "contents" keeps the wrapper out of the layout. Only this template carries it (npm run check:ttr-design).
  return (
    <div data-ttr-design={TTR_DESIGN} className="contents">
      <HomeHero hero={{ heading: title, text: "", ctas: [], image: image ?? images.heroVideoPoster }} />

      <section aria-label={shared.whyChooseUs.heading} className="border-y border-line bg-white">
        <ul className="container-x grid grid-cols-2 gap-x-4 gap-y-3 py-5 sm:grid-cols-3 lg:grid-cols-6">
          {shared.whyChooseUs.cards.map((c, i) => (
            <li key={c.title} className={`${i > 2 ? "hidden sm:flex" : "flex"} items-center gap-2.5 text-[13px] font-semibold leading-[1.35] text-ink md:text-sm`}>
              <Icon name={c.icon} className="h-5 w-5 shrink-0 text-teal-deep" strokeWidth={1.75} />
              {c.title}
            </li>
          ))}
        </ul>
      </section>

      <article className="container-x py-[25px]">
        <div className="card mx-auto max-w-[1100px] px-4 py-10 sm:px-6 md:px-10 md:py-16">
          <div className="mx-auto max-w-[720px]">
          {eyebrow ? <p className="mb-3 text-sm text-muted">{eyebrow}</p> : null}
          {intro.length ? (
            <div className="rounded-[var(--radius-card)] bg-page px-5 py-6 md:px-8 md:py-7">
              <RichText value={intro} className="text-base leading-[1.7] md:text-lg" />
            </div>
          ) : null}
          {sections.map((s, i) => {
            const faq = asFaq(s);
            return (
              <section key={`${s.heading}-${i}`} id={slugify(s.heading)} aria-label={s.heading} className={i || intro.length ? "mt-10 border-t border-line pt-10 md:mt-14 md:pt-14" : ""}>
                <h2 className="text-[1.5rem] leading-[1.3] md:text-[2rem] md:leading-[1.25]">{s.heading}</h2>
                {faq ? (
                  <>
                    <RichText value={faq.intro} className="mt-5 text-base leading-[1.7] md:text-[17px]" />
                    <div className="mt-6">
                      <FaqAccordion
                        items={faq.items.map((q) => ({
                          question: q.heading,
                          answer: "",
                          content: <RichText value={q.body} className="[&_a]:text-white" />,
                        }))}
                      />
                    </div>
                  </>
                ) : (
                  <RichText value={s.body} className="mt-5 text-base leading-[1.7] md:text-[17px]" />
                )}
              </section>
            );
          })}
          </div>
        </div>
      </article>

      <section aria-label={home.services.heading} className="pb-12 pt-6 md:pb-16 md:pt-8">
        <div className="container-x">
          <h2 className="mx-auto max-w-[720px] text-center text-[1.5rem] leading-[1.3] md:text-[2rem]">{home.services.heading}</h2>
          <ul className="mx-auto mt-8 grid max-w-[1100px] gap-5 md:grid-cols-3">
            {services.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="group flex h-full flex-col rounded-[var(--radius-card)] bg-white p-6 transition-shadow hover:shadow-[var(--shadow-card)]">
                  <span className="font-display text-lg font-bold leading-[1.4] text-black group-hover:text-teal-deep md:text-xl">{s.title}</span>
                  <span className="mt-2.5 text-[15px] leading-[1.65] text-muted">{s.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HomeCtaBand band={home.ctaBand} />
    </div>
  );
}
