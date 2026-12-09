import type { Block, Img, PageHeroContent, Treatment } from "./types";

/*
 * Content from Sanity can be half-filled, above all in drafts (preview mode): merge() leaves out empty values, so a
 * cards section with no cards yet arrives with no `cards` at all, and the page used to crash on it (Dental Cleanings
 * in preview, Dec 9: HTTP 500). Everything a page renders goes through here first: lists default to empty, photos
 * without a src are dropped, and a block that is unknown or can't render is skipped instead of breaking the page.
 */

const list = <T>(v: unknown): T[] => (Array.isArray(v) ? (v.filter((x) => x !== null && x !== undefined) as T[]) : []);
const okImg = (v: unknown): v is Img => !!v && typeof v === "object" && typeof (v as Img).src === "string" && (v as Img).src.length > 0;
const text = (v: unknown) => (typeof v === "string" ? v : "");

export function safeBlock(b: unknown): Block | null {
  if (!b || typeof b !== "object") return null;
  const x = b as Record<string, unknown> & { _type?: string };
  switch (x._type) {
    case "detailsBlock": {
      const items = list<Record<string, unknown>>(x.items)
        .filter((it) => text(it.heading))
        .map((it) => ({ heading: text(it.heading), body: list(it.body), ...(okImg(it.image) ? { image: it.image } : {}) }));
      return items.length ? ({ ...x, items } as Block) : null;
    }
    case "cardsBlock": {
      const cards = list<Record<string, unknown>>(x.cards).filter((c) => text(c.title));
      // A heading with text but no cards yet is still a section worth showing.
      if (!text(x.heading) && !cards.length && !list(x.text).length) return null;
      return { ...x, heading: text(x.heading), cards } as Block;
    }
    case "splitBlock":
      // A split section is built around its photo: without one there is nothing to lay out.
      if (!okImg(x.image)) return null;
      return { ...x, heading: text(x.heading), items: list(x.items), ctas: list(x.ctas).filter((c) => !!(c as { href?: string }).href) } as Block;
    case "faqBlock": {
      const items = list<Record<string, unknown>>(x.items).filter((f) => text(f.question));
      return items.length ? ({ ...x, heading: text(x.heading) || "Frequently Asked Questions", items: items.map((f) => ({ question: text(f.question), answer: text(f.answer) })) } as Block) : null;
    }
    case "sharedBlock":
      return x.kind === "whyChooseUs" || x.kind === "process" || x.kind === "testimonials" ? (x as Block) : null;
    default:
      return null;
  }
}

export function safeHero(h: PageHeroContent): PageHeroContent {
  return {
    ...h,
    heading: text(h?.heading),
    text: list(h?.text),
    images: list<Img>(h?.images).filter(okImg),
    mobileImages: list<Img>(h?.mobileImages).filter(okImg),
    cta: h?.cta && text(h.cta.href) && text(h.cta.label) ? h.cta : undefined,
  };
}

export function safeTreatment(t: Treatment): Treatment {
  return { ...t, hero: safeHero(t.hero), blocks: list(t.blocks).map(safeBlock).filter((b): b is Block => b !== null) };
}

/**
 * One key per photo file, the same for the local copy (/images/team/x.jpg) and the Sanity copy
 * (cdn.sanity.io/...?f=images__team__x.jpg, the seed's file name), so a page never shows one photo twice.
 */
export function photoKey(src: string): string {
  const f = src.match(/[?&]f=([^&]+)/)?.[1];
  const path = f ? "/" + decodeURIComponent(f).replace(/__/g, "/") : src.split("?")[0];
  return path.replace(/^.*?\/images\//, "").replace(/\.(webp|jpe?g|png|gif|avif)$/i, "");
}
