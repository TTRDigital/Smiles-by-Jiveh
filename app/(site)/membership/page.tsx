import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { CardSection } from "@/components/sections/Card";
import { membership as m } from "@/lib/data/membership";
import { MembershipPlanCard } from "@/components/sections/Membership";

export const metadata: Metadata = pageMetadata(m.seo, "/membership/");

export default function MembershipPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: m.heading, path: "/membership/" }])} />
      <section className="container-x pb-12 pt-10 text-center md:pb-16 md:pt-16">
        <Pill centered>{m.eyebrow}</Pill>
        <Display as="h1" text={m.heading} className="mx-auto mt-6 max-w-[880px] text-[38px] leading-[1.06] md:text-[56px] lg:text-[64px]" />
        <span aria-hidden="true" className="mx-auto mt-8 block h-px w-20 bg-sand" />
        <p className="mx-auto mt-7 max-w-[620px] text-[15px] leading-[1.8] md:text-[17px]">{m.intro}</p>
      </section>

      <section aria-label="Membership plans" className="container-x pb-14 md:pb-20">
        <div className="mx-auto grid max-w-[1040px] gap-6 md:grid-cols-2 md:gap-8">
          {m.plans.map((plan, i) => (
            <MembershipPlanCard key={plan.name} plan={plan} deep={i === 1} as="h2" />
          ))}
        </div>
      </section>

      <CardSection label={m.perksHeading}>
        <div className="text-center">
          <Pill centered>{m.perksHeading}</Pill>
        </div>
        <div className="mx-auto mt-8 grid max-w-[1040px] gap-8 md:grid-cols-2 md:gap-10">
          {m.perks.map((p) => (
            <div key={p.value} className="border-t-2 border-sand pt-5">
              <p className="font-display text-[30px] leading-none text-heading md:text-[34px]">{p.value}</p>
              <p className="mt-3 text-[15px] leading-[1.7]">{p.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-[1040px] rounded-[var(--radius-card)] bg-cream px-6 py-5 text-center text-[15px] leading-[1.7] md:text-[16px]">
          <strong className="font-semibold text-sand-deep">{m.founding.label}</strong> {m.founding.text}
        </p>
      </CardSection>

      <section aria-label="Join" className="container-x pb-16 md:pb-24">
        <div className="mx-auto max-w-[760px] border-t border-line pt-12 text-center">
          <p className="font-display text-[24px] leading-[1.3] text-heading md:text-[30px]">{m.join}</p>
          <div className="mt-8">
            <Button href={m.phoneHref}>Call (561) 798-9997</Button>
          </div>
          <p className="mt-10 text-[14px] leading-[1.7] text-ink">
            {m.practice}
            <br />
            {m.contact}
          </p>
          <p className="mx-auto mt-6 max-w-[680px] text-[13px] leading-[1.7] text-muted">{m.fine}</p>
        </div>
      </section>
    </>
  );
}
