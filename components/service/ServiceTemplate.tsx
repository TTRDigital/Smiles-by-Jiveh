import Image from "next/image";
import type { Block, DetailItem, FaqBlock, HomeContent, Img, SharedSections, SiteSettings, Testimonial, Treatment } from "@/lib/types";
import { slugify } from "@/lib/text";
import { richLength } from "@/lib/rich";
import { focal } from "@/lib/data/focal";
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
import { FramedPhoto } from "@/components/ui/FramedPhoto";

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

export function ServiceTemplate({ t, shared, settings, reviews, beforeAfter, galleryText, ctaBand }: Props) {
  // Dental Veneers: its live banner is the before and after pairs, so its hero is the compare slider (no second gallery).
  const heroPairs = t.hero.images.length > 0 && t.hero.images.every((im) => isGallery(im.src)) ? t.hero.images : null;
  const photo = heroPairs ? undefined : t.hero.images[0];
  const details = t.blocks.flatMap((b) => (b._type === "detailsBlock" ? b.items : []));
  const faq = t.blocks.find((b): b is FaqBlock => b._type === "faqBlock" && b.items.length > 0);
  const rest = t.blocks.filter((b) => b._type !== "detailsBlock" && b._type !== "faqBlock" && !(b._type === "sharedBlock" && b.kind === "testimonials"));
  const hasWhy = rest.some((b) => b._type === "sharedBlock" && b.kind === "whyChooseUs");
  const hasProcess = rest.some((b) => b._type === "sharedBlock" && b.kind === "process");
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
  const rows = details.map((d) => ({ ...d, id: slugify(d.heading), photo: d.image ?? take() }));

  const nav = [
    { id: "overview", label: t.hero.eyebrow || t.title },
    ...rows.map((r) => ({ id: r.id, label: r.heading })),
    ...(baImages.length && beforeAfter ? [{ id: "before-after", label: beforeAfter.heading }] : []),
    ...(hasWhy ? [{ id: "why-choose", label: shared.whyChooseUs.heading }] : []),
    ...(hasProcess ? [{ id: "process", label: shared.process.heading }] : []),
    { id: "reviews", label: shared.testimonials.eyebrow || shared.testimonials.heading },
    ...(faq ? [{ id: "faq", label: faq.heading }] : []),
  ];

  const [lead, ...more] = t.hero.text;

  return (
    <>
      <ServiceHero t={t} photo={photo} pairs={heroPairs} pairsLabel={galleryText.heading} settings={settings} shared={shared} />

      <div className="container-x">
        <div className="grid gap-10 border-t border-line pt-14 md:pt-20 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-28">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">On this page</p>
              <ol className="mt-5 border-l border-line text-[13.5px] leading-[1.45]">
                {nav.map((n) => (
                  <li key={n.id}>
                    <a href={`#${n.id}`} className="-ml-px block border-l border-transparent py-2 pl-4 text-body transition-colors hover:border-teal hover:text-teal-deep">
                      {n.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="min-w-0">
            <section id="overview" aria-label={t.hero.eyebrow || t.title} className="scroll-mt-28">
              {lead ? <RichText value={[lead]} className="max-w-[860px] font-display text-[22px] font-light leading-[1.5] text-ink md:text-[28px] md:leading-[1.45]" /> : null}
              {more.length ? (
                <ReadMore fold={richLength(more) > 200} height={120} className="mt-6 max-w-[760px]">
                  <RichText value={more} className="text-[15px] leading-[1.8] md:text-[16px] [&_p]:mb-4" />
                </ReadMore>
              ) : null}
            </section>

            <div className="mt-14 md:mt-20">
              {rows.map((r, i) => (
                <DetailRow key={r.id} item={r} id={r.id} photo={r.photo} n={i + 1} flip={i % 2 === 1} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {baImages.length && beforeAfter ? (
        <section id="before-after" aria-label={beforeAfter.heading} className="mt-16 scroll-mt-24 bg-mist py-20 md:mt-24 md:py-28">
          <div className="container-x">
            <div className="mx-auto max-w-[760px] text-center">
              <Pill centered>{beforeAfter.eyebrow}</Pill>
              <Display text={beforeAfter.heading} className="mt-6 text-[34px] leading-[1.1] md:text-[52px]" statementClassName="md:text-[46px]!" />
            </div>
            <div className="mt-10 md:mt-14">
              <BeforeAfterCompare images={baImages} label={beforeAfter.heading} />
            </div>
          </div>
        </section>
      ) : null}

      {rest.map((b, i) => {
        const key = b._key ?? `${b._type}-${i}`;
        if (b._type === "sharedBlock" && b.kind === "whyChooseUs") return <WhyChooseUs key={key} id="why-choose" data={shared.whyChooseUs} photo={WHY_PHOTO} />;
        if (b._type === "sharedBlock" && b.kind === "process") return <ProcessTimeline key={key} id="process" data={shared.process} showCtas={!b.hideButtons} />;
        if (b._type === "cardsBlock") return <CardsSection key={key} block={b} />;
        if (b._type === "splitBlock") return <SplitSection key={key} block={splitPhoto.has(b) ? { ...b, image: splitPhoto.get(b)! } : b} />;
        return null;
      })}

      <ReviewsCard id="reviews" data={shared.testimonials} settings={settings} reviews={reviews} />

      {faq ? (
        <section id="faq" aria-label={faq.heading} className="container-x scroll-mt-28">
          <JsonLd data={faqSchema(faq.items)} />
          <div className="border-t border-line py-16 md:py-24">
            <div className="max-w-[760px]">
              <Pill>{faq.eyebrow}</Pill>
              <Display text={faq.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[48px]" statementClassName="md:text-[42px]!" />
            </div>
            <div className="mt-10 grid gap-x-16 md:mt-14 lg:grid-cols-2">
              <FaqAccordion items={faq.items.slice(0, Math.ceil(faq.items.length / 2))} />
              {faq.items.length > 1 ? (
                <div className="[&>ul]:border-t-0 lg:[&>ul]:border-t">
                  <FaqAccordion items={faq.items.slice(Math.ceil(faq.items.length / 2))} firstOpen={false} />
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand band={ctaBand} photo={ctaPhoto} />
    </>
  );
}

/** Split hero: the H1 and two buttons beside the page's photo, large; under them a strip of figures the site already states. */
function ServiceHero({
  t,
  photo,
  pairs,
  pairsLabel,
  settings,
  shared,
}: {
  t: Treatment;
  photo?: Img;
  pairs: Img[] | null;
  pairsLabel: string;
  settings: SiteSettings;
  shared: SharedSections;
}) {
  // A wide photo (a group, a banner) runs the full width under the headline at its own shape; others sit beside it.
  const ratio = photo?.width && photo?.height ? photo.width / photo.height : 1;
  const wide = !pairs && ratio > 1.45;
  const stats = whyStats(shared.whyChooseUs);
  // No review count: a typed-in number goes stale against Google (Ben, Dec 9).
  const trust = [
    ...(settings.googleRating ? [{ value: settings.googleRating.toFixed(1), label: "on Google" }] : []),
    ...stats,
  ];
  return (
    <section aria-label={t.hero.heading} className="container-x pb-12 pt-6 md:pb-16 md:pt-12">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-10 ${wide ? "lg:gap-12" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 xl:gap-20"}`}>
        <div className={wide ? "lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16" : ""}>
          <div>
          <Pill>{t.hero.eyebrow}</Pill>
          <Display as="h1" text={t.hero.heading} className="mt-6 text-[38px] leading-[1.06] md:text-[58px] lg:text-[54px] xl:text-[64px] xl:leading-[1.03]" statementClassName="md:text-[48px]!" />
          </div>
          <div className={`mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 ${wide ? "lg:mt-0" : ""}`}>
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
          <FramedPhoto img={photo} alt={photo.alt || t.hero.heading} priority maxHeight={wide ? 720 : 620} sizes={wide ? "(min-width: 1340px) 1296px, 100vw" : "(min-width: 1340px) 640px, (min-width: 1024px) 48vw, 100vw"} />
        ) : null}
      </div>
      {trust.length ? (
        <dl className="mt-12 grid grid-cols-2 border-y border-line md:mt-16 md:grid-cols-4">
          {trust.map((s, i) => (
            <div key={s.label} className={`flex flex-col px-1 py-5 md:px-6 md:py-6 ${i % 2 ? "border-l border-line pl-4" : ""} ${i > 1 ? "border-t border-line md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}>
              <dt className="order-2 mt-2 text-[10.5px] font-bold uppercase leading-snug tracking-[0.14em] text-muted md:text-[11px]">{s.label}</dt>
              <dd className="order-1 flex items-center gap-2 font-display text-[30px] font-light leading-none text-teal md:text-[40px]">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}

/** One detail topic: photo and text side by side, the photo on alternating sides; a text row on a soft panel when there is no photo. */
function DetailRow({ item, id, photo, n, flip }: { item: DetailItem; id: string; photo?: Img; n: number; flip: boolean }) {
  const num = (
    <span aria-hidden="true" className="font-display text-[20px] italic text-teal before:content-[attr(data-n)] md:text-[24px]" data-n={String(n).padStart(2, "0")} />
  );
  const text = (
    <div>
      {num}
      <h2 className="mt-3 text-[28px] leading-[1.15] md:text-[38px]">{item.heading}</h2>
      <span aria-hidden="true" className="mt-6 block h-px w-14 bg-sand" />
      <ReadMore fold={richLength(item.body) > 520} height={190} className="mt-6">
        <RichText value={item.body} className="text-[15px] leading-[1.8] md:text-[16px] [&_p]:mb-4" />
      </ReadMore>
    </div>
  );
  if (!photo) {
    return (
      <section id={id} aria-label={item.heading} className="scroll-mt-28 border-t border-line py-12 md:py-16">
        <div className="max-w-[780px]">{text}</div>
      </section>
    );
  }
  const portrait = (photo.height ?? 0) > (photo.width ?? 0);
  return (
    <section id={id} aria-label={item.heading} className="grid scroll-mt-28 items-center gap-8 border-t border-line py-12 md:grid-cols-2 md:gap-12 md:py-16 xl:gap-16">
      <div className={`${flip ? "md:order-2" : ""}`}>
        <figure className={`photo-frame relative mx-auto w-full overflow-hidden rounded-[var(--radius-card)] ${portrait ? "max-w-[320px] md:max-w-[420px]" : ""}`} style={{ aspectRatio: photo.width && photo.height ? `${photo.width} / ${photo.height}` : "4 / 3" }}>
          <Image src={photo.src} alt={photo.alt || item.heading} fill sizes="(min-width: 1340px) 460px, (min-width: 768px) 40vw, 100vw" className="object-cover" style={{ objectPosition: focal(photo.src) }} />
        </figure>
      </div>
      <div className={flip ? "md:order-1" : ""}>{text}</div>
    </section>
  );
}

/** Closing call: the home page's closing words and buttons on the deep teal, beside a real practice photo. */
function CtaBand({ band, photo }: { band: HomeContent["ctaBand"]; photo?: Img }) {
  return (
    <section aria-label={band.heading} className="py-12 md:py-20">
      <div className="container-x">
        <div className="on-dark teal-base grid overflow-hidden rounded-[var(--radius-panel)] text-ivory lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
          {photo ? (
            // The photo at its own shape (never cropped), centred in its half of the band.
            <div className="flex items-center justify-center p-5 md:p-8 lg:order-2">
              <FramedPhoto img={photo} alt={photo.alt || band.heading} maxHeight={440} radius="var(--radius-card)" sizes="(min-width: 1340px) 560px, (min-width: 1024px) 45vw, 100vw" />
            </div>
          ) : null}
          <div className="flex flex-col items-start justify-center px-6 py-12 md:px-12 md:py-14 lg:order-1 lg:min-h-[460px] lg:px-16 lg:py-16">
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
