import type { SharedSections, SiteSettings, Testimonial } from "@/lib/types";
import { CtaPair } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { CardSection } from "@/components/sections/Card";
import { IconCards } from "@/components/sections/IconCards";
import { ReviewsWidget } from "@/components/sections/Reviews";

export function WhyChooseUs({ data }: { data: SharedSections["whyChooseUs"] }) {
  return (
    <CardSection label={data.heading}>
      <div className="mx-auto max-w-[760px] text-center">
        <Pill centered>{data.eyebrow}</Pill>
        <Display text={data.heading} className="mt-6 text-[30px] leading-[1.15] md:text-[46px]" statementClassName="md:text-[42px]!" />
        {data.text ? <p className="mx-auto mt-6 max-w-[640px] text-left text-[15px] leading-[1.8] md:text-center md:text-base">{data.text}</p> : null}
      </div>
      <div className="mt-12 md:mt-14">
        <IconCards cards={data.cards} columns={3} label={data.heading} />
      </div>
    </CardSection>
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
        {/* On phones the steps swipe sideways. */}
        <ol
          tabIndex={0}
          aria-label={data.heading}
          className="no-scrollbar -mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mt-16 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
        >
          {data.steps.map((s, i) => (
            <li
              key={s.title}
              data-reveal="up"
              style={{ "--reveal-delay": `${i * 140}ms` } as React.CSSProperties}
              className="w-[82%] shrink-0 snap-center rounded-[var(--radius-card)] bg-ivory p-7 shadow-[0_30px_60px_-40px_rgb(36_56_61/0.6)] md:w-[46%] md:p-10 lg:w-auto"
            >
              <span className="block font-display text-[56px] font-light leading-none text-teal md:text-[64px]">{String(i + 1).padStart(2, "0")}</span>
              <span aria-hidden="true" className="mt-6 block h-px w-12 bg-sand" />
              <h3 className="mt-6 text-[24px] leading-[1.25] md:text-[26px]">{s.title}</h3>
              <p className="mt-3 text-[14.5px] leading-[1.8] text-body">{s.text}</p>
            </li>
          ))}
        </ol>
        {showCtas && data.ctas.length ? <CtaPair ctas={data.ctas} dark className="mt-10 sm:justify-center md:mt-14" /> : null}
      </div>
    </section>
  );
}

export function ReviewsCard({ data, settings, reviews }: { data: SharedSections["testimonials"]; settings: SiteSettings; reviews: Testimonial[] }) {
  return (
    <section aria-label={data.heading} className="container-x py-16 md:py-24">
      <div>
        <div className="mx-auto max-w-[760px] text-center">
          <Pill centered>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[30px] leading-[1.15] md:text-[46px]" statementClassName="md:text-[42px]!" />
        </div>
        {/* Google's widget is white: it sits in a white panel on the ivory ground. */}
        <div className="mt-10 rounded-[var(--radius-panel)] bg-white p-3 shadow-[0_40px_80px_-60px_rgb(36_56_61/0.5)] sm:p-6 md:mt-12 md:p-10">
          <ReviewsWidget
            widgetId={settings.reviewsWidgetId}
            reviews={reviews}
            rating={settings.googleRating}
            count={settings.reviewCount}
            reviewsUrl={settings.reviewsUrl}
            writeReviewUrl={settings.writeReviewUrl}
          />
        </div>
      </div>
    </section>
  );
}
