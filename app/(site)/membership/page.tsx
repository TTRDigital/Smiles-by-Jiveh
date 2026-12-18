import type { Metadata } from "next";
import { Check } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { CardSection } from "@/components/sections/Card";
import { MembershipPlanCard } from "@/components/sections/Membership";
import { PageReviews } from "@/components/sections/PageReviews";
import { membership as m } from "@/lib/data/membership";

/*
 * The membership page, word for word from the practice's "Jiveh Aesthetics Membership — Website Copy"
 * (Dec 16, 2026): hero, introduction, dentistry without the middleman, the two plans, which plan, founding member
 * offer, how to join, questions, fine print. The practice asked (Dec 18) to leave out the copy's "Compare the plans"
 * and "What your membership is worth" sections and to keep "Choose your membership".
 */

export const metadata: Metadata = pageMetadata(m.seo, "/membership/");

const h2 = "text-[30px] leading-[1.12] md:text-[44px]";

export default function MembershipPage() {
  const p = m.page;
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: p.heading, path: "/membership/" }])} />
      <JsonLd data={faqSchema(p.faqs)} />

      <section className="container-x pb-12 pt-10 text-center md:pb-16 md:pt-16">
        <Pill centered>{m.home.eyebrow}</Pill>
        <Display as="h1" text={p.heading} className="mx-auto mt-6 max-w-[900px] text-[38px] leading-[1.06] md:text-[56px] lg:text-[64px]" />
        <span aria-hidden="true" className="mx-auto mt-8 block h-px w-20 bg-sand" />
        <p className="mx-auto mt-7 max-w-[640px] text-[15px] leading-[1.8] md:text-[17px]">{p.subheading}</p>
        <div className="mt-9">
          <Button href={m.phoneHref}>{p.button}</Button>
        </div>
      </section>

      <CardSection label="Introduction">
        <div className="mx-auto max-w-[820px] space-y-5 text-[16px] leading-[1.85] md:text-[17.5px]">
          {p.intro.map((t) => (
            <p key={t.slice(0, 20)}>{t}</p>
          ))}
        </div>
      </CardSection>

      <CardSection label={p.middleman.heading}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
          <Display text={p.middleman.heading} className={h2} />
          <div>
            <p className="text-[15px] leading-[1.85] md:text-[16.5px]">{p.middleman.text}</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {p.middleman.points.map((t) => (
                <li key={t} className="flex gap-3 py-3.5 text-[15px] leading-[1.6] md:text-[16px]">
                  <Check className="mt-[3px] h-4 w-4 shrink-0 text-teal" strokeWidth={2.25} aria-hidden="true" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </CardSection>

      <CardSection label={p.chooseHeading}>
        <span id="plans" aria-hidden="true" className="block scroll-mt-32" />
        <Display text={p.chooseHeading} className={`text-center ${h2}`} />
        <div className="mx-auto mt-10 grid max-w-[1040px] gap-6 md:grid-cols-2 md:gap-8">
          {m.plans.map((plan, i) => (
            <MembershipPlanCard key={plan.id} plan={plan} deep={i === 1} />
          ))}
        </div>
      </CardSection>

      <CardSection label={p.which.heading}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16">
          <Display text={p.which.heading} className={h2} />
          <p className="text-[15px] leading-[1.85] md:pt-2 md:text-[16.5px]">{p.which.text}</p>
        </div>
        <div className="mt-12 rounded-[var(--radius-card)] bg-cream px-6 py-8 text-center md:px-12 md:py-10">
          <h2 className="text-[26px] leading-[1.2] text-sand-deep md:text-[32px]">{p.founding.heading}</h2>
          <p className="mx-auto mt-4 max-w-[680px] text-[15px] leading-[1.8] md:text-[16.5px]">{p.founding.text}</p>
        </div>
      </CardSection>

      <CardSection label={p.join.heading}>
        <Display text={p.join.heading} className={`text-center ${h2}`} />
        <ol className="mx-auto mt-10 grid max-w-[1040px] gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {p.join.steps.map((s, i) => (
            <li key={s.lead} className="border-t-2 border-sand pt-5">
              <span aria-hidden="true" className="font-display text-[40px] leading-none text-teal">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 text-[15px] leading-[1.7]">
                <strong className="font-semibold text-ink">{s.lead}</strong> {s.text}
              </p>
            </li>
          ))}
        </ol>
        <div className="mt-10 text-center">
          <Button href={m.phoneHref}>{p.button}</Button>
        </div>
      </CardSection>

      <CardSection label={p.faqHeading}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16">
          <Display text={p.faqHeading} className={h2} />
          <FaqAccordion items={p.faqs} />
        </div>
      </CardSection>

      <section aria-label={p.fineHeading} className="container-x pb-16 md:pb-24">
        <div className="mx-auto max-w-[820px] border-t border-line pt-10">
          <h2 className="text-[20px] leading-tight md:text-[22px]">{p.fineHeading}</h2>
          <p className="mt-4 text-[13.5px] leading-[1.75] text-muted">{p.fine}</p>
          <p className="mt-10 text-center text-[15px] leading-[1.8] text-ink md:text-[16px]">
            {p.footer.lead} Call{" "}
            <a href={m.phoneHref} data-track="click_to_call" className="font-semibold text-teal underline-offset-4 hover:underline">
              {m.phone}
            </a>{" "}
            or email{" "}
            <a href={`mailto:${m.email}`} className="font-semibold text-teal underline-offset-4 hover:underline">
              {m.email}
            </a>
            . {p.footer.address}
          </p>
        </div>
      </section>

      <PageReviews />
    </>
  );
}
