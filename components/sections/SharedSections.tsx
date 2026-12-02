import type { SharedSections, SiteSettings, Testimonial } from "@/lib/types";
import { CtaPair } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { CardSection } from "@/components/sections/Card";
import { IconCards } from "@/components/sections/IconCards";
import { ReviewsWidget } from "@/components/sections/Reviews";
import { StackCards } from "@/components/ui/StackCards";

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
