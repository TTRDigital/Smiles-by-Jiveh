import type { HomeContent, Img, Rich, Treatment } from "@/lib/types";
import { images } from "@/lib/data/images";
import { localPath } from "@/lib/data/focal";

/*
 * What the smiles-v2 content template (pages and posts written in Sanity, by
 * TTR OS or by hand) needs from a page, worked out from its address and text:
 * the language, the treatment it is about, its photo, the before and after
 * photos the site already shows for that treatment, related service pages,
 * the opening text, the H2 sections and the questions section. Every photo is
 * one of the site's own (public/images); every word is the page's own text
 * or text the site already shows, except the short Spanish button labels.
 */

export type Lang = "en" | "es";
type Block = Rich[number] & { style?: string; listItem?: string; children?: { text?: string }[] };
export type Section = { id: string; heading: string; body: Rich };
export type Faq = { id: string; heading: string; intro: Rich; items: { question: string; answer: Rich }[] };

const textOf = (b: Block) => (b.children ?? []).map((c) => c.text ?? "").join("").trim();
const isHeading = (b: Block, style: string) => b._type === "block" && b.style === style && !!textOf(b);

/** A heading's anchor: lower case ASCII, accents dropped (¿Qué es...? -> que-es). */
export const anchor = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

// Spanish if its common little words clearly outnumber the English ones.
const ES = new Set(["el", "la", "los", "las", "de", "del", "que", "para", "una", "un", "es", "y", "en", "su", "con", "por", "como", "más", "qué", "cómo", "usted"]);
const EN = new Set(["the", "and", "of", "to", "is", "for", "you", "your", "with", "what", "how", "are", "a", "in", "on"]);
export function langOf(title: string, body: Rich): Lang {
  const text = [title, ...(body as Block[]).slice(0, 30).map(textOf)].join(" ").toLowerCase();
  let es = 0;
  let en = 0;
  for (const w of text.split(/[^a-záéíóúñü]+/)) {
    if (ES.has(w)) es++;
    else if (EN.has(w)) en++;
  }
  return es > en * 1.5 && es > 10 ? "es" : "en";
}

/** Button and label text, in the page's language. English labels are the site's own. */
export const words = {
  en: {
    book: "Book An Appointment",
    call: "Call",
    toc: "On this page",
    faqEyebrow: "Common Questions",
    faqHeading: "Frequently Asked Questions",
    related: "Related Services",
    relatedText: "",
    learnMore: "Learn more",
    meet: "Meet Dr. Jiveh",
    bylineRole: "Jiveh Aesthetics, Royal Palm Beach, FL",
    baEyebrow: "Transformations that Inspire Confidence",
    baHeading: "Before and After",
    ctaHeading: "",
    ctaText: "",
    ctaBook: "Schedule a Complimentary Consultation",
    ctaCall: "Call Our Office",
    visit: "Visit us",
    hours: "Hours",
  },
  es: {
    book: "Pida su cita",
    call: "Llame al",
    toc: "En esta página",
    faqEyebrow: "Preguntas frecuentes",
    faqHeading: "Preguntas frecuentes",
    related: "Servicios relacionados",
    relatedText: "Páginas de la práctica, en inglés.",
    learnMore: "Ver más",
    meet: "Conozca al Dr. Jiveh",
    bylineRole: "Jiveh Aesthetics, Royal Palm Beach, FL",
    baEyebrow: "Antes y después",
    baHeading: "Antes y después",
    ctaHeading: "Su sonrisa empieza aquí.",
    ctaText: "Pida su cita en Jiveh Aesthetics, 11989 Southern Blvd, Royal Palm Beach, FL.",
    ctaBook: "Pida su cita",
    ctaCall: "Llame a la oficina",
    visit: "Visítenos",
    hours: "Horario",
  },
} as const;
export type Words = (typeof words)[Lang];

/* ---------- Which treatment the page is about ---------- */

// Words in an address that never pick a treatment (places and filler).
const STOP = new Set(["a", "an", "and", "the", "of", "in", "for", "to", "how", "what", "why", "is", "near", "me", "my", "your", "vs", "fl", "florida", "wellington", "royal", "palm", "beach", "dentist", "dental", "dentistry", "best", "cost", "guide", "treatment", "before", "after", "what", "it", "involve"]);
const keyWords = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w))
    .filter((w) => w && !STOP.has(w));

/** The treatment whose address shares the most words with this one (ties: the earlier treatment), or null. */
export function closestTreatment(slug: string, treatments: Treatment[]): Treatment | null {
  const want = new Set(keyWords(slug));
  let best: Treatment | null = null;
  let score = 0;
  for (const t of treatments) {
    const s = keyWords(t.slug).filter((w) => want.has(w)).length;
    if (s > score) [best, score] = [t, s];
  }
  return best;
}

/* ---------- Photos ---------- */

const isBeforeAfter = (img: Img) => /before-after/.test(localPath(img.src));

/**
 * Photos a TTR OS page or post never shows, in its hero or its cards: the teeth whitening lamp photo
 * (a device shot, not a smile; TTR-3791). The live treatment pages still show their own photos.
 */
export const EXCLUDED_PHOTOS = ["/images/treatments/teeth-whitening.webp"];
const allowed = (img: Img | undefined): img is Img => !!img && !EXCLUDED_PHOTOS.includes(localPath(img.src));

/** Every photo a treatment page shows, in page order. */
function photosOf(t: Treatment): Img[] {
  const found: Img[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if (typeof o.src === "string" && typeof o.alt === "string" && localPath(o.src).startsWith("/images/")) found.push(o as unknown as Img);
    else Object.values(o).forEach(walk);
  };
  walk(t.hero.images);
  walk(t.blocks);
  return found.filter((img, i) => allowed(img) && found.findIndex((x) => x.src === img.src) === i);
}

/** The page's main photo: the treatment page's own photo (not a before and after), else the home services photo, else the team. Never an excluded photo. */
export function heroPhoto(match: Treatment | null, home: Pick<HomeContent, "services">, own?: Img): Img {
  if (own) return own;
  if (!match) return images.heroVideoPoster;
  const plain = photosOf(match).find((img) => !isBeforeAfter(img) && (img.width ?? 2) >= (img.height ?? 1));
  if (plain) return plain;
  const slide = home.services.slides.find((s) => s.href === `/${match.slug}/`);
  return allowed(slide?.image) ? slide.image : images.heroVideoPoster;
}

/** Before and after photos: only those the matching treatment page already shows, at most four. */
export function beforeAfterOf(match: Treatment | null): Img[] {
  return match ? photosOf(match).filter(isBeforeAfter).slice(0, 4) : [];
}

/* ---------- Related service pages ---------- */

export type Related = { title: string; text: string; href: string; image: Img };

/** Three service pages: the matching one first, then its group, each with its own photo and opening line. */
export function relatedServices(match: Treatment | null, treatments: Treatment[], home: Pick<HomeContent, "services">): Related[] {
  const firstLine = (t: Treatment) => {
    const p = (t.hero.text as Block[]).map(textOf).find(Boolean) ?? "";
    const cut = p.split(/(?<=[.!?])\s/)[0];
    return cut.length > 150 ? `${cut.slice(0, 147).replace(/\s+\S*$/, "")}…` : cut;
  };
  const card = (t: Treatment): Related => ({ title: t.title, text: firstLine(t), href: `/${t.slug}/`, image: heroPhoto(t, home) });
  if (!match) {
    // The home page's first three services, as their own pages.
    return home.services.slides.slice(0, 3).map((s) => {
      const t = treatments.find((x) => `/${x.slug}/` === s.href);
      return t ? card(t) : { title: s.title, text: s.text, href: s.href, image: allowed(s.image) ? s.image : images.heroVideoPoster };
    });
  }
  const group = treatments.filter((t) => t.category === match.category && t.slug !== match.slug);
  return [match, ...group].slice(0, 3).map(card);
}

/* ---------- The text ---------- */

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

/** A questions section: an H2 about questions whose H3s are all questions. */
function asFaq(s: { heading: string; body: Rich }): Faq | null {
  if (!/question|faq|pregunta/i.test(s.heading)) return null;
  const { intro, sections } = splitAt(s.body, "h3");
  if (sections.length < 2 || !sections.every((q) => q.heading.endsWith("?"))) return null;
  return { id: anchor(s.heading), heading: s.heading, intro, items: sections.map((q) => ({ question: q.heading, answer: q.body })) };
}

/** The page cut into its opening, its H2 sections and its questions section (the last one, if any). */
export function parseBody(body: Rich) {
  const { intro, sections } = splitAt(body, "h2");
  let faq: Faq | null = null;
  const rest: Section[] = [];
  for (const s of sections) {
    const f = asFaq(s);
    if (f) faq = f;
    else rest.push({ id: anchor(s.heading), heading: s.heading, body: s.body });
  }
  // A typed byline line at the top ("Dr. Farokh Jiveh, Jiveh Aesthetics, ...") gives way to the template's byline.
  const lead = (intro as Block[]).filter((b) => !(/^dr\.? farokh jiveh\b/i.test(textOf(b)) && textOf(b).length < 160));
  return { intro: lead as Rich, sections: rest, faq };
}

/** The first paragraph of some rich text, and the rest. */
export function firstParagraph(value: Rich): { first: Rich; rest: Rich } {
  const i = (value as Block[]).findIndex((b) => b._type === "block" && !b.listItem && (b.style ?? "normal") === "normal" && textOf(b));
  if (i < 0) return { first: [], rest: value };
  return { first: [value[i]], rest: value.filter((_, j) => j !== i) };
}
