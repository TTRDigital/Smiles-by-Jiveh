import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { membership, type MembershipPlan } from "@/lib/data/membership";
import { Button } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";

function Ticks({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[15px] leading-[1.55] text-body">
          <Check className="mt-[3px] h-4 w-4 shrink-0 text-teal" strokeWidth={2.25} aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function CardHead({ plan, deep, as: H }: { plan: MembershipPlan; deep?: boolean; as: "h2" | "h3" }) {
  return (
    <header className={`px-6 py-6 md:px-8 md:py-7 ${deep ? "bg-teal-deep" : "bg-teal"}`}>
      <H className="font-display text-[28px] leading-[1.1] text-ivory! md:text-[32px]">{plan.name}</H>
    </header>
  );
}

const card = "flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/30 bg-paper shadow-[0_30px_60px_-40px_rgb(36_56_61/0.45)]";

/** Membership page: one plan as the website copy sets it out (price and value, who it is for, what is included each year). */
export function MembershipPlanCard({ plan, deep }: { plan: MembershipPlan; deep?: boolean }) {
  return (
    <article id={plan.id} className={`${card} scroll-mt-28`}>
      <CardHead plan={plan} deep={deep} as="h3" />
      <div className="flex flex-1 flex-col px-6 pb-7 pt-7 md:px-8 md:pb-8">
        <p className="font-display text-[34px] leading-none text-heading md:text-[40px]">{plan.price}</p>
        <p className="mt-2 text-[14px] text-muted">({plan.value})</p>
        <p className="mt-5 text-[15px] leading-[1.75]">{plan.description}</p>
        <p className="mt-6 border-b border-teal/30 pb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-teal">{membership.page.includedLabel}</p>
        <Ticks items={plan.included} className="mt-4" />
      </div>
    </article>
  );
}

/**
 * Home page section, directly under the hero video (client, Dec 16: "integration on 'home' page under the existing
 * video"). Copy from the website copy's "Homepage section"; each plan card links to the membership page.
 */
export function HomeMembership() {
  const m = membership;
  const h = m.home;
  return (
    <section id="membership" aria-label={h.heading} className="py-16 md:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-[780px] text-center" data-reveal="up">
          <Pill centered>{h.eyebrow}</Pill>
          <Display text={h.heading} className="mt-6 text-[32px] leading-[1.1] md:text-[50px]" />
          <p className="mx-auto mt-6 max-w-[660px] text-[15px] leading-[1.8] md:text-[16.5px]">{h.subheading}</p>
        </div>
        <div className="mx-auto mt-10 grid max-w-[1040px] gap-6 md:mt-12 md:grid-cols-2 md:gap-8" data-reveal="up">
          {m.plans.map((plan, i) => (
            <article key={plan.id} className={card}>
              <CardHead plan={plan} deep={i === 1} as="h3" />
              <div className="flex flex-1 flex-col px-6 pb-7 pt-6 md:px-8 md:pb-8">
                <p className="font-display text-[24px] leading-tight text-heading md:text-[26px]">{plan.priceLine}</p>
                <p className="mt-3 text-[15px] leading-[1.7]">{plan.tagline}</p>
                <Ticks items={plan.highlights} className="mt-5" />
                <span aria-hidden="true" className="block min-h-7 flex-1" />
                <Button href={`/membership/#${plan.id}`} variant="outline" className="w-full">
                  {plan.button}
                </Button>
              </div>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-[1040px] rounded-[var(--radius-card)] bg-cream px-6 py-5 text-center text-[15px] leading-[1.7]">
          <strong className="font-semibold text-sand-deep">{h.launch.label}</strong> {h.launch.text}
        </p>
        <div className="mt-9 flex flex-col items-center gap-5">
          <Button href={m.phoneHref}>{h.mainButton}</Button>
          <Link href="/membership/#compare" className="inline-flex items-center gap-2 text-[14px] font-semibold text-teal underline-offset-4 hover:underline">
            {h.secondary}
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
        <p className="mx-auto mt-8 max-w-[680px] text-center text-[13px] leading-[1.7] text-muted">{h.fine}</p>
      </div>
    </section>
  );
}
