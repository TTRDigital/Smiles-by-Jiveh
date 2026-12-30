import { Fragment, type ReactNode } from "react";
import type { Block, DetailItem, FaqBlock, HomeContent, Img, SharedSections, SiteSettings, Testimonial, Treatment } from "@/lib/types";
import { slugify } from "@/lib/text";
import { richLength } from "@/lib/rich";
import { images } from "@/lib/data/images";
import { korPhotos } from "@/lib/data/kor";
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
import { KorFit, KorGlance, KorPairs } from "@/components/service/KorWhitening";
import { FramedPhoto } from "@/components/ui/FramedPhoto";
import { StackCards } from "@/components/ui/StackCards";
import { SafetyNoteBox } from "@/components/sections/SafetyNoteBox";
import { treatmentSafety } from "@/lib/data/safety";
import { HomeMembership } from "@/components/sections/Membership";
import { KOR_SLUG, onHold } from "@/lib/data/on-hold";
import { packages, packageGoodToKnow, packageFine, type TreatmentPackage } from "@/lib/data/packages";
import { fullMouthBannerOnHold, reconstructiveCloseUpOnHold, whiteningKorPhotosOnHold } from "@/lib/data/on-hold";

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
};

/** Dr. Jiveh's before and after pairs from the live home gallery (and Dental Veneers' banner). */
const isGallery = (src: string) => /^before-after\/(smile|veneers-mobile)-/.test(photoKey(src));

/** Pages where the practice asked for no photo beside some numbered topics (Katrin, Dec 18, in the review chat): the topic shows its text only. */
const NO_TOPIC_PHOTO: Record<string, number[]> = {
  "dental-implants": [1, 2, 3],
  "dental-veneers": [1, 2, 3, 4],
  "laser-dental-treatment": [1, 2, 3],
  // Round 2 (Katrin, Dec 18, in the review chat)
  "root-canal-treatment": [1, 2, 3],
  "sleep-apnea-treatment": [1, 2, 3],
  "oral-surgery": [1, 2, 3],
  "sedation-dentistry": [1, 2, 3],
  "dental-crowns": [1, 2, 3],
  "dental-bridges": [1, 2, 3],
  dentures: [1, 2, 3],
  "teeth-whitening-treatment": [1, 2, 3],
  invisalign: [1, 2, 3],
  "clear-aligners": [1, 2, 3],
  "tooth-color-fillings": [1, 2, 3],
  "all-on-x-full-arch-restoration": [1, 2, 3],
  "full-mouth-reconstruction": [1, 2, 3],
  "worn-teeth-rehabilitation": [1, 2, 3, 4],
  "tmj-treatment": [1],
  "cosmetic-dentistry": [1, 2, 3, 4],
  // The unnamed "remove photos next to 1, 2, 3 and remove before & after slider" note comes right after the reconstructive dentistry note.
  "reconstructive-dentistry": [1, 2, 3],
};

/** Photos that replace a page's banner photo: Dr. Jiveh's own (Slack, Dec 18), or a live site photo while his is on hold (lib/data/on-hold.ts). */
const HERO_PHOTO: Record<string, Img> = fullMouthBannerOnHold ? { "full-mouth-reconstruction": images.implantModel } : {
  "full-mouth-reconstruction": { src: "/images/farokh/full-mouth-smile.webp", alt: "Close-up of a patient's smile after full mouth reconstruction, with natural-looking, evenly shaped teeth", width: 1600, height: 1565 },
};
/** Pages that show a before and after pair from Dr. Jiveh under the topics. */
const RECON_BA: Img[] = [
  { src: "/images/farokh/reconstructive-before-after.webp", alt: "Worn and damaged teeth before reconstructive dentistry, and the rebuilt upper and lower teeth after", width: 1100, height: 1335 },
  { src: "/images/farokh/reconstructive-before-face.webp", alt: "Patient smiling before reconstructive dentistry", width: 1600, height: 1067 },
  { src: "/images/farokh/reconstructive-after-face.webp", alt: "The same patient smiling after reconstructive dentistry", width: 1600, height: 1067 },
];
/** Pages that show a package card under the intro. */
const PACKAGE_PAGE: Record<string, "tmj" | "wedding"> = { "tmj-treatment": "tmj", "wedding-smile-package": "wedding" };
/** Pages that show the home page's membership section above Why Choose (Katrin, Dec 18). */
const MEMBERSHIP_ABOVE_WHY = new Set(["dental-cleanings", "gum-therapy"]);

export function ServiceTemplate({ t, shared, settings, reviews, beforeAfter, galleryText, ctaBand }: Props) {
  // Dental Veneers: its live banner is the before and after pairs, so its hero is the compare slider (no second gallery).
  const heroPairs = t.hero.images.length > 0 && t.hero.images.every((im) => isGallery(im.src)) ? t.hero.images : null;
  const photo = heroPairs ? undefined : (HERO_PHOTO[t.slug] ?? t.hero.images[0]);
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
  // Before and after photos only on the pages that show the before and after section (Katrin, Dec 18: "the before & after slide ... is only
  // relevant for some of the cosmetic subpages"); elsewhere the closing band and topic rows never take one (Full Mouth Reconstruction's band did).
  const spare = [...t.hero.images.slice(1), images.homeConsultation, images.teamFrontDesk, images.teamCollage, images.drJivehTreating, images.hygienistTreating, images.teamGroup].filter(
    (im) => !isGallery(im.src) && (beforeAfter || !photoKey(im.src).includes("before-after")),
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
  // KöR Whitening shows no patient but the KöR cases, so its closing band goes without a photo.
  const ctaPhoto = t.slug === KOR_SLUG ? undefined : take();
  const noPhoto = NO_TOPIC_PHOTO[t.slug] ?? [];
  const rows = details.map((d, i) => ({ ...d, id: slugify(d.heading), photo: noPhoto.includes(i + 1) ? undefined : (d.image ?? take()) }));

  const [lead, ...more] = t.hero.text;
  const { intro, rest: leadRest } = splitLead(lead);

  return (
    <>
      <ServiceHero t={t} photo={photo} pairs={heroPairs} pairsLabel={galleryText.heading} media={t.slug === KOR_SLUG ? onHold.korPagePhotos ? <KorGlance /> : <KorPairs /> : null} intro={intro} settings={settings} shared={shared} />

      {treatmentSafety[t.slug] ? (
        <div className="container-x pt-8 md:pt-12">
          <SafetyNoteBox note={treatmentSafety[t.slug]} className="mx-auto max-w-[760px]" />
        </div>
      ) : null}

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

        {t.slug === "teeth-whitening-treatment" ? <KorSection /> : null}
        {t.slug === KOR_SLUG ? <KorFit ctas={shared.process.ctas} /> : null}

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

      {t.slug === "reconstructive-dentistry" ? <ReconPhotos /> : null}
      {!onHold.packages && PACKAGE_PAGE[t.slug] ? <PackageSection pkg={packages[PACKAGE_PAGE[t.slug]]} phone={settings.phone} phoneHref={settings.phoneHref ?? `tel:${settings.phone.replace(/\D/g, "")}`} /> : null}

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

      {rest.map((b, i) => {
        const key = b._key ?? `${b._type}-${i}`;
        if (b._type === "sharedBlock" && b.kind === "whyChooseUs")
          return (
            <Fragment key={key}>
              {MEMBERSHIP_ABOVE_WHY.has(t.slug) ? <HomeMembership /> : null}
              <WhyChooseUs id="why-choose" data={shared.whyChooseUs} photo={WHY_PHOTO} />
            </Fragment>
          );
        if (b._type === "sharedBlock" && b.kind === "process") return <ProcessTimeline key={key} id="process" data={shared.process} showCtas={!b.hideButtons} />;
        if (b._type === "cardsBlock") return <CardsSection key={key} block={b} />;
        if (b._type === "splitBlock") return <SplitSection key={key} block={splitPhoto.has(b) ? { ...b, image: splitPhoto.get(b)! } : b} />;
        return null;
      })}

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
  media,
  intro,
  settings,
  shared,
}: {
  t: Treatment;
  photo?: Img;
  pairs: Img[] | null;
  pairsLabel: string;
  /** Shown in the photo's place, on a page without a banner photo. */
  media?: ReactNode;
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
        ) : (
          media
        )}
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

/** Teeth Whitening: the KöR photos from Dr. Jiveh and the practice's KöR words, ahead of the numbered topics (Katrin, Dec 18). */
function KorSection() {
  if (whiteningKorPhotosOnHold)
    return (
      <section id="kor" aria-label="Tried whitening before? Try KöR" className="scroll-mt-28 py-8 md:py-12">
        <KorWords />
        {onHold.packages ? null : <KorPackageLink />}
      </section>
    );
  return (
    <section id="kor" aria-label="Tried whitening before? Try KöR" className="scroll-mt-28 py-8 md:py-12">
      <KorWords />
      <div className="mx-auto mt-8 grid max-w-[1000px] gap-4 md:mt-10">
        {korPhotos.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.src} src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy" className="h-auto w-full rounded-[var(--radius-card)]" />
        ))}
      </div>
      {onHold.korPage ? null : (
        <p className="mx-auto mt-8 max-w-[820px] text-center text-[15px] leading-[1.8] md:text-[16.5px]">
          See who it suits and how it works on our <a href={`/${KOR_SLUG}/`} className="font-semibold text-teal underline-offset-4 hover:underline">KöR Whitening page</a>.
        </p>
      )}
      {onHold.packages ? null : (
        <KorPackageLink />
      )}
    </section>
  );
}

function KorWords() {
  return (
    <div className="mx-auto max-w-[820px] text-center">
      <Display text="Tried Whitening Before? Try KöR." className="text-[30px] leading-[1.15] md:text-[44px]" statementClassName="md:text-[40px]!" />
      <p className="mt-5 text-[15px] leading-[1.8] md:text-[16.5px]">
        KöR is professional whitening for stubborn stains. Your dentist plans it, and you do most of it at home.
      </p>
    </div>
  );
}

function KorPackageLink() {
  return (
    <p className="mx-auto mt-8 max-w-[820px] text-center text-[15px] leading-[1.8] md:text-[16.5px]">
      KöR whitening is included in our <a href="/wedding-smile-package/" className="font-semibold text-teal underline-offset-4 hover:underline">Wedding Smile Package</a>.
    </p>
  );
}

/** A treatment package from the practice's one-pager: what is included, the fees, the package price and the saving. */
function PackageSection({ pkg, phone, phoneHref }: { pkg: TreatmentPackage; phone: string; phoneHref: string }) {
  return (
    <section id="package" aria-label={pkg.name} className="container-x scroll-mt-28 py-8 md:py-12">
      <div className="mx-auto max-w-[900px] rounded-[var(--radius-card)] bg-paper p-6 ring-1 ring-line md:p-10">
        <div className="text-center">
          <h2 className="text-[28px] leading-[1.15] md:text-[40px]">{pkg.name}</h2>
          <p className="mx-auto mt-3 max-w-[620px] text-[15px] leading-[1.7] md:text-[16.5px]">{pkg.tagline}</p>
          <p className="mt-5 font-display text-[40px] leading-none text-heading md:text-[48px]">{pkg.price}</p>
          <p className="mt-1 text-[13px] uppercase tracking-[0.12em] text-muted">package price</p>
        </div>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {pkg.included.map((i) => (
            <li key={i.title} className="flex items-start justify-between gap-6 py-4">
              <div>
                <p className="font-semibold text-ink">{i.title}</p>
                <p className="mt-1 text-[14.5px] leading-[1.6]">{i.note}</p>
              </div>
              <p className="shrink-0 tabular-nums text-body">{i.fee}</p>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between gap-6 text-[16px]">
          <span className="font-semibold text-ink">Total value</span>
          <span className="font-semibold tabular-nums text-ink">{pkg.totalValue}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-6 rounded-[var(--radius-card)] bg-teal-mist px-4 py-3 text-[16px]">
          <span className="font-semibold text-ink">You save</span>
          <span className="font-semibold tabular-nums text-ink">{pkg.saving}</span>
        </div>
        {pkg.extra ? <p className="mt-5 text-[15px] leading-[1.7]">{pkg.extra}</p> : null}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {packageGoodToKnow.map((g) => (
            <div key={g.title}>
              <p className="font-semibold text-ink">{g.title}</p>
              <p className="mt-1 text-[14.5px] leading-[1.7]">{g.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-[16px]">
          To book, call{" "}
          <a href={phoneHref} data-track="click_to_call" className="font-semibold text-teal underline-offset-4 hover:underline">
            {phone}
          </a>
          .
        </p>
        <p className="mt-4 text-center text-[12.5px] leading-[1.7] text-muted">{packageFine}</p>
      </div>
    </section>
  );
}

/** Reconstructive Dentistry: Dr. Jiveh's own before and after photos (Katrin and Dr. Jiveh, Dec 18); each part has its switch in lib/data/on-hold.ts. */
function ReconPhotos() {
  const [pair, before, after] = RECON_BA;
  const closeUp = !reconstructiveCloseUpOnHold;
  const portraits = !onHold.reconstructivePortraits;
  if (!closeUp && !portraits) return null;
  if (!portraits)
    return (
      <section id="before-after-photos" aria-label="Before and after reconstructive dentistry" className="container-x scroll-mt-28 py-8 md:py-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pair.src} alt={pair.alt} width={pair.width} height={pair.height} loading="lazy" className="mx-auto h-auto w-full max-w-[484px] rounded-[var(--radius-card)]" />
      </section>
    );
  return (
    <section id="before-after-photos" aria-label="Before and after reconstructive dentistry" className="container-x scroll-mt-28 py-8 md:py-12">
      <div className="mx-auto grid max-w-[1000px] items-start gap-6 md:grid-cols-2 md:gap-8">
        {closeUp ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pair.src} alt={pair.alt} width={pair.width} height={pair.height} loading="lazy" className="h-auto w-full rounded-[var(--radius-card)] md:row-span-2" />
        ) : null}
        <figure className="m-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={before.src} alt={before.alt} width={before.width} height={before.height} loading="lazy" className="h-auto w-full rounded-[var(--radius-card)]" />
          <figcaption className="mt-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Before</figcaption>
        </figure>
        <figure className="m-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={after.src} alt={after.alt} width={after.width} height={after.height} loading="lazy" className="h-auto w-full rounded-[var(--radius-card)]" />
          <figcaption className="mt-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">After</figcaption>
        </figure>
      </div>
    </section>
  );
}
