import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import type { Block, DetailItem, FaqBlock, HomeContent, Img, SharedSections, SiteSettings, Testimonial, Treatment } from "@/lib/types";
import { slugify } from "@/lib/text";
import { richLength } from "@/lib/rich";
import { images } from "@/lib/data/images";
import { photoKey } from "@/lib/safe-content";
import { faqSchema } from "@/lib/schema";
import { Button } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { JsonLd } from "@/components/ui/JsonLd";
import { Pill } from "@/components/ui/Pill";
import { ReadMore } from "@/components/ui/ReadMore";
import { RichText } from "@/components/ui/RichText";
import { CardsSection } from "@/components/sections/CardsSection";
import { SplitSection } from "@/components/sections/SplitSection";
import { ProcessTimeline, ReviewsCard, WhyChooseUs, whyStats } from "@/components/sections/SharedSections";
import { BeforeAfterCompare } from "@/components/service/BeforeAfterCompare";
import { HomeMembership } from "@/components/sections/Membership";
import { FramedPhoto } from "@/components/ui/FramedPhoto";
import { StackCards } from "@/components/ui/StackCards";
import { PackageSection } from "@/components/sections/PackageCard";
import type { TreatmentPackage } from "@/lib/data/packages";

/*
 * The service page template (TTR-4016 part 4). Same words and the live page's own photos; only layout and design are
 * new. Top to bottom: split hero with the page photo large and a trust strip -> the intro (lead paragraph large, the
 * rest behind Read more) and the detail topics as alternating photo and text rows, with a sticky "on this page" list
 * beside them on desktop -> Dr. Jiveh's before and after photos with a compare slider -> Why Choose (numbered, with a
 * photo) -> the process as a timeline -> Google reviews (loaded only when scrolled near) -> the questions in two
 * columns -> a closing call band with the page photo.
 * Photos: only images that are on the live site (Kia, Dec 9). Topics without their own photo take the page's live
 * photo, then real practice photos from the live site; before and after photos appear only in their own section.
 * scripts/compare-live-images.mjs checks every staging image against the live site's whole image set.
 */

/** Why Choose shows Dr. Jiveh's own portrait (a live site photo) on every service page. */
export const WHY_PHOTO = images.drJiveh;

type Props = {
  t: Treatment;
  shared: SharedSections;
  settings: SiteSettings;
  reviews: Testimonial[];
  beforeAfter: HomeContent["beforeAfter"] | null;
  /** The home gallery's heading and eyebrow, for a page whose own banner is Dr. Jiveh's before and after photos. */
  galleryText: HomeContent["beforeAfter"];
  ctaBand: HomeContent["ctaBand"];
  /** How many of the first topics show no photo (the practice's review, Dec 18). Later topics keep theirs. */
  textOnlyTopics?: number;
  /** Show the home page's membership section above Why Choose. */
  membership?: boolean;
  /** A heading and text of the practice's own, before the topics; optionally its photos and a line with a link under them. */
  feature?: Feature;
  /** One of the practice's treatment packages, above Why Choose (the practice's review, Dec 18). */
  pkg?: TreatmentPackage;
  /** Dr. Jiveh's own before and after photos of one patient, after the topics (the practice's review, Dec 18). */
  caseStudy?: Case;
};

/** One patient: portraits before and after, and optionally one more before and after photo (one file) below them. */
export type Case = { before: Img; after: Img; detail?: Img };

export type Feature = { heading: string; text: string; images?: Img[]; line?: { text: string; link: string; href: string } };

/** Dr. Jiveh's before and after pairs from the live home gallery (and Dental Veneers' banner). */
const isGallery = (src: string) => /^before-after\/(smile|veneers-mobile)-/.test(photoKey(src));

export function ServiceTemplate({ t, shared, settings, reviews, beforeAfter, galleryText, ctaBand, textOnlyTopics = 0, membership = false, feature, pkg, caseStudy }: Props) {
  // Dental Veneers: its live banner is the before and after pairs, so its hero is the compare slider (no second gallery).
  const heroPairs = t.hero.images.length > 0 && t.hero.images.every((im) => isGallery(im.src)) ? t.hero.images : null;
  const photo = heroPairs ? undefined : t.hero.images[0];
  const details = t.blocks.flatMap((b) => (b._type === "detailsBlock" ? b.items : []));
  const faq = t.blocks.find((b): b is FaqBlock => b._type === "faqBlock" && b.items.length > 0);
  const rest = t.blocks.filter((b) => b._type !== "detailsBlock" && b._type !== "faqBlock" && !(b._type === "sharedBlock" && b.kind === "testimonials"));
  const baImages = heroPairs ? [] : (beforeAfter?.images ?? []);

  // Photos: only live site images, and no photo twice on one page (Ben, Dec 9). Fixed first: the banner, the topics'
  // own photos, Why Choose (Dr. Jiveh's portrait) and the before and after photos (their own section only). Then split
  // sections keep their photo unless it is already shown, the closing band takes one, and topic rows take the rest
  // (a topic becomes a text row when none are left).
  // Keyed by photo file, so the local and the Sanity copy of one photo count as the same photo (preview mode).
  const used = new Set<string>(
    [WHY_PHOTO, ...t.hero.images.slice(0, 1), ...(heroPairs ?? []), ...baImages, ...details.flatMap((d) => (d.image ? [d.image] : []))].map((im) => photoKey(im.src)),
  );
  const spare = [...t.hero.images.slice(1), images.homeConsultation, images.heroVideoPoster, images.teamCollage, images.drJivehTreating, images.hygienistTreating, images.teamGroup].filter(
    (im) => !isGallery(im.src),
  );
  const take = () => {
    const im = spare.find((x) => !used.has(photoKey(x.src)));
    if (im) used.add(photoKey(im.src));
    return im;
  };
  const splitPhoto = new Map<Block, Img>();
  for (const b of t.blocks) {
    if (b._type !== "splitBlock") continue;
    if (!used.has(photoKey(b.image.src))) used.add(photoKey(b.image.src));
    else {
      const im = take();
      if (im) splitPhoto.set(b, im);
    }
  }
  const ctaPhoto = take();
  // Photos are given out first and only then dropped from the first topics, so later topics keep the photo they had.
  const rows = details.map((d) => ({ ...d, id: slugify(d.heading), photo: d.image ?? take() })).map((r, i) => (i < textOnlyTopics ? { ...r, photo: undefined } : r));
  // The membership section goes above Why Choose; a page without Why Choose shows it before the reviews.
  const hasWhy = rest.some((b) => b._type === "sharedBlock" && b.kind === "whyChooseUs");

  const [lead, ...more] = t.hero.text;
  const { intro, rest: leadRest } = splitLead(lead);

  return (
    <>
      <ServiceHero t={t} photo={photo} pairs={heroPairs} pairsLabel={galleryText.heading} intro={intro} settings={settings} shared={shared} />

      {/* The intro in one centred column (no "on this page" list, Kia, Dec 10); then the topics, photo and text in turn. */}
      <div className="container-x">
        <section id="overview" aria-label={t.hero.eyebrow || t.title} className="mx-auto max-w-[760px] scroll-mt-28 pb-8 pt-8 md:pb-12 md:pt-12">
          {/* The lead's first sentence is the hero's intro line; the rest of it continues here (never shown twice). */}
          {intro !== undefined ? (
            leadRest ? <p className="text-center font-display text-[22px] font-light leading-[1.5] text-ink md:text-[28px] md:leading-[1.45]">{leadRest}</p> : null
          ) : lead ? (
            <RichText value={[lead]} className="text-center font-display text-[22px] font-light leading-[1.5] text-ink md:text-[28px] md:leading-[1.45]" />
          ) : null}
          {more.length ? (
            <ReadMore fold={richLength(more) > 200} height={120} className="mt-6">
              <RichText value={more} className="text-[15px] leading-[1.8] md:text-[16px] [&_p]:mb-4" />
            </ReadMore>
          ) : null}
        </section>

        {feature ? <FeatureBlock feature={feature} /> : null}

        {rows.length ? (
          // Phones: the topics as cards that stack over one another as you scroll (the home page's card stack, Kia and
          // Ben, Dec 10). From 768px: full-width rows, photo and text in turn, exactly as before.
          <StackCards phoneOnly label={t.hero.eyebrow || t.title}>
            {rows.map((r, i) => (
              <DetailRow key={r.id} item={r} id={r.id} photo={r.photo} n={i + 1} flip={i % 2 === 1} />
            ))}
          </StackCards>
        ) : null}
      </div>

      {baImages.length && beforeAfter ? (
        <section id="before-after" aria-label={beforeAfter.heading} className="mt-8 scroll-mt-24 bg-mist py-12 md:mt-10 md:py-14">
          <div className="container-x">
            <div className="mx-auto max-w-[760px] text-center">
              <Pill centered>{beforeAfter.eyebrow}</Pill>
              <Display text={beforeAfter.heading} className="mt-6 text-[34px] leading-[1.1] md:text-[52px]" statementClassName="md:text-[46px]!" />
            </div>
            <div className="mt-8 md:mt-10">
              <BeforeAfterCompare images={baImages} label={beforeAfter.heading} />
            </div>
          </div>
        </section>
      ) : null}

      {caseStudy ? <CaseSection data={caseStudy} text={galleryText} /> : null}

      {rest.map((b, i) => {
        const key = b._key ?? `${b._type}-${i}`;
        if (b._type === "sharedBlock" && b.kind === "whyChooseUs")
          return (
            <Fragment key={key}>
              {membership ? <HomeMembership /> : null}
              {pkg ? <PackageSection pkg={pkg} settings={settings} /> : null}
              <WhyChooseUs id="why-choose" data={shared.whyChooseUs} photo={WHY_PHOTO} />
            </Fragment>
          );
        if (b._type === "sharedBlock" && b.kind === "process") return <ProcessTimeline key={key} id="process" data={shared.process} showCtas={!b.hideButtons} />;
        if (b._type === "cardsBlock") return <CardsSection key={key} block={b} />;
        if (b._type === "splitBlock") return <SplitSection key={key} block={splitPhoto.has(b) ? { ...b, image: splitPhoto.get(b)! } : b} />;
        return null;
      })}

      {membership && !hasWhy ? <HomeMembership /> : null}
      {pkg && !hasWhy ? <PackageSection pkg={pkg} settings={settings} /> : null}

      <ReviewsCard id="reviews" data={shared.testimonials} settings={settings} reviews={reviews} />

      {faq ? (
        // Questions: the heading and the phone button on the left (sticky on desktop), one list of answers on the right.
        <section id="faq" aria-label={faq.heading} className="container-x scroll-mt-28">
          <JsonLd data={faqSchema(faq.items)} />
          <div className="grid gap-8 border-t border-line py-10 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <Pill>{faq.eyebrow}</Pill>
              <Display text={faq.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[44px]" statementClassName="md:text-[40px]!" />
              <div className="mt-7">
                <Button href={settings.phoneHref ?? `tel:${settings.phone.replace(/\D/g, "")}`} variant="ghost" arrow={false}>
                  {settings.phone}
                </Button>
              </div>
            </div>
            <FaqAccordion items={faq.items} />
          </div>
        </section>
      ) : null}

      <CtaBand band={ctaBand} photo={ctaPhoto} />
    </>
  );
}

/**
 * The lead's first sentence as the hero's intro line, and the rest of the lead for the overview below, so no sentence
 * shows twice. Only when the lead is one plain paragraph (no links or styled words); otherwise no intro line.
 */
export function splitLead(lead: Treatment["hero"]["text"][number] | undefined): { intro?: string; rest?: string } {
  const b = lead as { _type?: string; style?: string; children?: { text?: string; marks?: string[] }[] } | undefined;
  if (!b || b._type !== "block" || (b.style && b.style !== "normal") || !b.children?.length) return {};
  if (b.children.some((c) => (c.marks ?? []).length)) return {};
  const text = b.children.map((c) => c.text ?? "").join("").trim();
  const m = text.match(/^(.+?(?<!\b(?:Dr|Mr|Mrs|Ms|St))[.!?])\s+(\S[\s\S]*)$/);
  return m ? { intro: m[1], rest: m[2] } : { intro: text, rest: "" };
}

function ServiceHero({
  t,
  photo,
  pairs,
  pairsLabel,
  intro,
  settings,
  shared,
}: {
  t: Treatment;
  photo?: Img;
  pairs: Img[] | null;
  pairsLabel: string;
  intro?: string;
  settings: SiteSettings;
  shared: SharedSections;
}) {
  const stats = whyStats(shared.whyChooseUs);
  // No review count: a typed-in number goes stale against Google (Ben, Dec 9).
  const trust = [
    ...(settings.googleRating ? [{ value: settings.googleRating.toFixed(1), label: "on Google" }] : []),
    ...stats,
  ];
  return (
    // Warm split (TTR-4036 option A, Ben's pick): text and buttons on the left, the page photo on the right, rounded,
    // no frame, about as tall as the text; the figures in a light row under it. Phones: text, then the photo at 4:3.
    <section aria-label={t.hero.heading} className="bg-cream">
      <div className="container-x grid gap-8 pb-6 pt-6 md:pt-10 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)] lg:items-center lg:gap-14 lg:pb-8 lg:pt-12">
        <div>
          <Pill>{t.hero.eyebrow}</Pill>
          <Display as="h1" text={t.hero.heading} className="mt-5 text-[36px] leading-[1.06] md:text-[52px] lg:text-[50px] xl:text-[58px] xl:leading-[1.04]" statementClassName="md:text-[46px]!" />
          {intro ? <p className="mt-5 max-w-[540px] text-[16px] leading-[1.7] text-body md:text-[18px]">{intro}</p> : null}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
            {t.hero.cta ? (
              <Button href={t.hero.cta.href} className="w-full sm:w-auto">
                {t.hero.cta.label}
              </Button>
            ) : null}
            <Button href={settings.phoneHref ?? `tel:${settings.phone.replace(/\D/g, "")}`} variant="ghost" arrow={false} className="w-full sm:w-auto">
              {settings.phone}
            </Button>
          </div>
        </div>
        {pairs ? (
          <BeforeAfterCompare images={pairs} label={pairsLabel} priority />
        ) : photo ? (
          // The photo itself: cropped to a set shape only outside its faces (keep boxes), 4:3 on phones.
          <FramedPhoto img={photo} alt={photo.alt || t.hero.heading} priority hero radius="28px" frameRatio={1.1} mobileRatio={4 / 3} cap="clamp(380px, 56vh, 560px)" sizes="(min-width: 1340px) 580px, (min-width: 1024px) 45vw, 100vw" />
        ) : null}
      </div>
      {trust.length ? (
        <div className="container-x border-t border-ink/10 py-5 md:py-6">
          <dl className="flex flex-wrap gap-x-8 gap-y-3 md:gap-x-12">
            {trust.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2.5">
                <dd className="font-display text-[24px] font-light leading-none text-teal md:text-[28px]">{s.value}</dd>
                <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted md:text-[11px]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </section>
  );
}

/** A topic as a card on phones: rounded, soft shadow, on white (TTR-4036). Nothing from 768px. */
const CARD_SM =
  "max-md:rounded-[var(--radius-card)] max-md:bg-paper max-md:p-5 max-md:shadow-[0_30px_60px_-34px_rgb(36_56_61/0.45)] max-md:ring-1 max-md:ring-black/5";

/** One detail topic, full width: photo and text side by side, the photo on alternating sides; text only when there is no photo. */
function DetailRow({ item, id, photo, n, flip }: { item: DetailItem; id: string; photo?: Img; n: number; flip: boolean }) {
  const text = (
    <div>
      <span aria-hidden="true" className="font-display text-[20px] italic text-teal before:content-[attr(data-n)] md:text-[22px]" data-n={String(n).padStart(2, "0")} />
      <h2 className="mt-2 text-[25px] leading-[1.15] md:mt-3 md:text-[38px]">{item.heading}</h2>
      <span aria-hidden="true" className="mt-4 block h-px w-14 bg-sand md:mt-5" />
      <ReadMore fold={richLength(item.body) > 520} height={190} className="mt-5">
        <RichText value={item.body} className="text-[15px] leading-[1.8] md:text-[16px] [&_p]:mb-4" />
      </ReadMore>
    </div>
  );
  if (!photo) {
    return (
      <section id={id} aria-label={item.heading} className={`scroll-mt-28 ${CARD_SM} md:border-t md:border-line md:py-14`}>
        <div className="max-w-[820px]">{text}</div>
      </section>
    );
  }
  return (
    <section id={id} aria-label={item.heading} className={`grid scroll-mt-28 items-center gap-5 ${CARD_SM} md:grid-cols-2 md:gap-14 md:border-t md:border-line md:py-14 xl:gap-20`}>
      <div className={flip ? "md:order-2" : ""}>
        <FramedPhoto img={photo} alt={photo.alt || item.heading} cap="min(520px, 62vh)" mobileRatio={16 / 10} mobileCap="34svh" radius="var(--radius-card)" sizes="(min-width: 1340px) 620px, (min-width: 768px) 48vw, 100vw" />
      </div>
      <div className={`max-w-[580px] ${flip ? "md:order-1" : ""}`}>{text}</div>
    </section>
  );
}

/** Closing call: the home page's closing words and buttons on the deep teal, beside a real practice photo. */
function CtaBand({ band, photo }: { band: HomeContent["ctaBand"]; photo?: Img }) {
  return (
    <section aria-label={band.heading} className="py-8 md:py-14">
      <div className="container-x">
        <div className="on-dark teal-base grid overflow-hidden rounded-[var(--radius-panel)] text-ivory lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
          {photo ? (
            // A real practice photo, rounded, no frame: a set shape cropped only outside its faces (keep boxes).
            <div className="flex items-center justify-center p-5 md:p-8 lg:order-2">
              <FramedPhoto img={photo} alt={photo.alt || band.heading} cap="min(460px, 60vh)" frameRatio={1.25} mobileRatio={4 / 3} radius="var(--radius-card)" sizes="(min-width: 1340px) 560px, (min-width: 1024px) 45vw, 100vw" />
            </div>
          ) : null}
          <div className="flex flex-col items-start justify-center px-6 py-10 md:px-12 md:py-12 lg:order-1 lg:px-16 lg:py-12">
            <Display text={band.heading} className="text-[30px] leading-[1.12] md:text-[40px] lg:text-[46px] lg:leading-[1.08]" />
            {band.text ? <p className="mt-5 max-w-[520px] text-[15px] leading-[1.8] text-ivory md:mt-6 md:text-[16px]">{band.text}</p> : null}
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-4">
              {band.ctas.map((c, i) => (
                <Button key={c.label} href={c.href} variant={i ? "light" : "white"} arrow={!i} bold className="w-full sm:w-auto">
                  {c.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * A short block of the practice's own words before the topics: heading and text on warm cream, centred. Its photos
 * (before and after pairs, each one wide file) follow one under another, never cropped; then a line with a link.
 */
function FeatureBlock({ feature: { heading, text, images: photos = [], line } }: { feature: Feature }) {
  return (
    <section aria-label={heading} className="mx-auto mb-8 max-w-[960px] rounded-[var(--radius-card)] bg-cream px-6 py-9 text-center md:mb-12 md:px-14 md:py-12">
      <Display text={heading} className="text-[28px] leading-[1.15] md:text-[40px]" />
      <span aria-hidden="true" className="mx-auto mt-5 block h-px w-14 bg-sand" />
      <p className="mx-auto mt-5 max-w-[680px] text-[15px] leading-[1.8] md:text-[17px]">{text}</p>
      {photos.length ? (
        <div className="mx-auto mt-8 grid max-w-[688px] gap-3 md:gap-4">
          {photos.map((im) => (
            <Image
              key={im.src}
              src={im.src}
              alt={im.alt}
              width={im.width ?? 688}
              height={im.height ?? 196}
              sizes="(min-width: 768px) 688px, 92vw"
              className="h-auto w-full rounded-[14px]"
            />
          ))}
        </div>
      ) : null}
      {line ? (
        <p className="mx-auto mt-7 max-w-[680px] text-[15px] leading-[1.8] md:text-[17px]">
          {line.text}{" "}
          <Link href={line.href} className="font-semibold text-teal underline underline-offset-4">
            {line.link}
          </Link>
          .
        </p>
      ) : null}
    </section>
  );
}

/**
 * Dr. Jiveh's before and after photos of one patient: the two portraits side by side (one under the other on phones),
 * labelled, then the case's own before and after photo below them. Never cropped.
 */
function CaseSection({ data, text }: { data: Case; text: HomeContent["beforeAfter"] }) {
  const photos = [
    { label: "Before", img: data.before },
    { label: "After", img: data.after },
  ];
  return (
    <section id="case" aria-label={text.heading} className="mt-8 scroll-mt-24 bg-mist py-12 md:mt-10 md:py-14">
      <div className="container-x">
        <div className="mx-auto max-w-[760px] text-center">
          <Pill centered>{text.eyebrow}</Pill>
          <Display text={text.heading} className="mt-6 text-[34px] leading-[1.1] md:text-[52px]" statementClassName="md:text-[46px]!" />
        </div>
        <div className="mx-auto mt-8 grid max-w-[1100px] gap-4 md:mt-10 md:grid-cols-2 md:gap-6">
          {photos.map(({ label, img }) => (
            <figure key={label} className="relative overflow-hidden rounded-[var(--radius-card)]">
              <Image src={img.src} alt={img.alt} width={img.width ?? 1600} height={img.height ?? 1067} sizes="(min-width: 1340px) 540px, (min-width: 768px) 46vw, 92vw" className="h-auto w-full" />
              <figcaption className="absolute left-4 top-4 rounded-full bg-ink/55 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-ivory backdrop-blur">{label}</figcaption>
            </figure>
          ))}
        </div>
        {data.detail ? (
          <div className="mx-auto mt-4 max-w-[560px] md:mt-6">
            <Image src={data.detail.src} alt={data.detail.alt} width={data.detail.width ?? 1299} height={data.detail.height ?? 1577} sizes="(min-width: 768px) 560px, 92vw" className="h-auto w-full rounded-[var(--radius-card)]" />
          </div>
        ) : null}
      </div>
    </section>
  );
}
