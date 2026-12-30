import type { Img, SharedSections, SiteSettings, Testimonial } from "@/lib/types";
import { CtaPair } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { FramedPhoto } from "@/components/ui/FramedPhoto";
import { ReviewsWidget } from "@/components/sections/Reviews";
import { StackCards } from "@/components/ui/StackCards";
import { onHold } from "@/lib/data/on-hold";

/**
 * The figures in the strip, only when the Why Choose copy itself says them ("since 1997", "over 28 years",
 * "more than 10,000 patients"). Nothing is shown that the text does not state.
 */
export function whyStats(data: SharedSections["whyChooseUs"]) {
  const all = [data.text ?? "", ...data.cards.map((c) => `${c.title} ${c.text ?? ""}`)].join(" ");
  const stats: { value: string; label: string }[] = [];
  const since = all.match(/since (\d{4})/i);
  if (since) stats.push({ value: since[1], label: "Serving patients since" });
  const years = all.match(/(?:over|more than) (\d+) years/i);
  if (years) stats.push({ value: `${years[1]}+`, label: "Years of experience" });
  const patients = all.match(/(?:over|more than) ([\d,]+) patients/i);
  if (patients) stats.push({ value: `${patients[1]}+`, label: "Patients cared for" });
  return stats;
}

/**
 * Why Choose Jiveh Aesthetics: one large real photo of the page's own on one side (it stays in view on desktop), and on
 * the other the reasons as a numbered list (01 to 06) between thin rules, under a small strip of the figures the copy
 * already states. Without a photo the list sits under the heading on its own.
 */
export function WhyChooseUs({ data, photo, id }: { data: SharedSections["whyChooseUs"]; photo?: Img; id?: string }) {
  const stats = whyStats(data);
  return (
    <section id={id} aria-label={data.heading} className="container-x scroll-mt-28">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-10 border-t border-line py-10 md:py-12 ${photo ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20" : ""}`}>
        {photo ? (
          <div className="lg:self-stretch">
            {/* At the photo's own shape, never cropped (Kia, Dec 9); it stays in view beside the list on desktop. */}
            <div className="lg:sticky lg:top-28">
              <FramedPhoto img={photo} alt={photo.alt || data.heading} cap="min(620px, 70vh)" mobileCap="40svh" sizes="(min-width: 1340px) 560px, (min-width: 1024px) 42vw, 100vw" />
            </div>
          </div>
        ) : null}
        <div>
          <Pill>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[48px]" statementClassName="md:text-[42px]!" />
          {data.text ? <p className="mt-6 max-w-[620px] text-[15px] leading-[1.8] md:text-base">{data.text}</p> : null}
          {stats.length ? (
            <dl className="mt-8 grid grid-cols-3 border-y border-line">
              {stats.map((s, i) => (
                <div key={s.label} className={`flex flex-col py-5 ${i ? "border-l border-line pl-4 md:pl-6" : "pr-4"}`}>
                  <dt className="order-2 mt-1 text-[10.5px] font-bold uppercase leading-snug tracking-[0.14em] text-muted md:text-[11px]">{s.label}</dt>
                  <dd className="order-1 font-display text-[24px] font-light leading-none text-teal min-[440px]:text-[30px] md:text-[44px]">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {/* Phones: the reasons as compact cards in a row you swipe (TTR-4036). From 768px: the numbered list, as before. */}
          <ol
            tabIndex={0}
            aria-label={data.heading}
            className={`no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:block md:overflow-visible md:px-0 md:pb-0 ${stats.length ? "md:mt-4" : "md:mt-10 md:border-t md:border-line"}`}
          >
            {data.cards.map((c, i) => (
              <li
                key={c.title}
                className="block w-[80%] shrink-0 snap-center rounded-[var(--radius-card)] bg-paper p-5 shadow-[0_24px_48px_-34px_rgb(36_56_61/0.45)] ring-1 ring-black/5 md:grid md:w-auto md:grid-cols-[64px_minmax(0,1fr)] md:gap-x-4 md:rounded-none md:border-b md:border-line md:bg-transparent md:px-0 md:py-6 md:shadow-none md:ring-0"
              >
                <span aria-hidden="true" className="block font-display text-[20px] italic leading-none text-teal before:content-[attr(data-n)] md:text-[28px]" data-n={String(i + 1).padStart(2, "0")} />
                <div>
                  <h3 className="mt-3 text-[22px] leading-[1.22] md:mt-0 md:text-[27px]">{c.title}</h3>
                  {c.text ? <p className="mt-3 text-[14.5px] leading-[1.75] text-body md:text-[15.5px]">{c.text}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/**
 * Our Process as a timeline: on desktop the three steps run left to right along one hairline, each with its number on
 * the line; on phones they run down a line on the left. No scroll-stacked cards, so no empty teal between them.
 */
export function ProcessTimeline({ data, showCtas = true, id }: { data: SharedSections["process"]; showCtas?: boolean; id?: string }) {
  return (
    <section id={id} aria-label={data.heading} className="scroll-mt-28 bg-mist py-12 md:py-14">
      <div className="container-x">
        <div className="max-w-[820px]">
          <Pill>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[48px]" statementClassName="md:text-[42px]!" />
          {data.text ? <p className="mt-6 max-w-[640px] text-[15px] leading-[1.8] md:text-base">{data.text}</p> : null}
        </div>
        <ol className="relative mt-8 grid gap-8 border-l border-teal/30 pl-8 md:mt-10 lg:grid-cols-3 lg:gap-12 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-10">
          {data.steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span aria-hidden="true" className="absolute -left-[41px] top-0 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-teal bg-mist lg:-top-[57px] lg:left-0">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" />
              </span>
              <span aria-hidden="true" className="block font-display text-[44px] font-light leading-none text-teal before:content-[attr(data-n)] md:text-[56px]" data-n={String(i + 1).padStart(2, "0")} />
              <h3 className="mt-5 text-[23px] leading-[1.22] md:text-[27px]">{s.title}</h3>
              <p className="mt-3 text-[14.5px] leading-[1.75] text-body md:text-[15.5px]">{s.text}</p>
            </li>
          ))}
        </ol>
        {showCtas && data.ctas.length ? <CtaPair ctas={data.ctas} className="mt-8 md:mt-10" /> : null}
      </div>
    </section>
  );
}

/**
 * "Our Process": three numbered steps on the teal gradient. Navy headline on the light top, the steps on ivory cards,
 * the buttons on the deep teal base.
 */
export function Process({ data, showCtas = true }: { data: SharedSections["process"]; showCtas?: boolean }) {
  return (
    <section aria-label={data.heading} className="band-teal py-20 md:py-28">
      <div className="container-x">
        <div className="mx-auto max-w-[820px] text-center" data-reveal="up">
          {data.eyebrow ? <p className="pill centered text-ink! before:bg-ink/40! after:bg-ink/40!">{data.eyebrow}</p> : null}
          <Display text={data.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[50px]" statementClassName="md:text-[46px]!" />
          {data.text ? <p className="mx-auto mt-6 max-w-[640px] text-[15px] leading-[1.8] text-ink md:text-base">{data.text}</p> : null}
        </div>
        {/* The steps stack on top of one another as you scroll. */}
        <StackCards label={data.heading} className="mx-auto mt-12 max-w-[1080px] md:mt-16">
          {data.steps.map((s, i) => (
            <div
              key={s.title}
              className="grid gap-6 rounded-[var(--radius-panel)] bg-ivory p-7 shadow-[0_40px_80px_-46px_rgb(36_56_61/0.7)] md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:items-center md:gap-12 md:p-12"
            >
              <div>
                <span className="block font-display text-[56px] font-light leading-none text-teal md:text-[88px]">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden="true" className="mt-5 block h-px w-12 bg-sand" />
              </div>
              <div>
                <h3 className="text-[24px] leading-[1.2] md:text-[32px]">{s.title}</h3>
                <p className="mt-3 text-[14.5px] leading-[1.75] text-body md:text-[16px]">{s.text}</p>
              </div>
            </div>
          ))}
        </StackCards>
        {showCtas && data.ctas.length ? <CtaPair ctas={data.ctas} dark className="mt-10 sm:justify-center md:mt-14" /> : null}
      </div>
    </section>
  );
}

export function ReviewsCard({ data, settings, reviews, id }: { data: SharedSections["testimonials"]; settings: SiteSettings; reviews: Testimonial[]; id?: string }) {
  return (
    // data-live-images-ignore: the widget's reviewer photos are Google's, not the page's (scripts/compare-live-images.mjs).
    <section id={id} aria-label={data.heading} data-live-images-ignore="" className="container-x scroll-mt-28 py-8 md:py-8">
      <div>
        <div className="mx-auto max-w-[760px] text-center">
          <Pill centered>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[30px] leading-[1.15] md:text-[46px]" statementClassName="md:text-[42px]!" />
        </div>
        {/* Google's widget is white: it sits in a white panel on the ivory ground. */}
        <div className="mt-8 rounded-[var(--radius-panel)] bg-white p-3 shadow-[0_40px_80px_-60px_rgb(36_56_61/0.5)] sm:p-6 md:mt-10 md:p-8">
          <ReviewsWidget
            widgetId={settings.reviewsWidgetId}
            reviews={reviews}
            rating={onHold.reviewNumbers ? undefined : settings.googleRating}
            count={onHold.reviewNumbers ? undefined : settings.reviewCount}
            reviewsUrl={settings.reviewsUrl}
            writeReviewUrl={settings.writeReviewUrl}
          />
        </div>
      </div>
    </section>
  );
}
