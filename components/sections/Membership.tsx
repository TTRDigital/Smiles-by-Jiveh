import { membership, type MembershipPlan } from "@/lib/data/membership";
import { Button } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";

/** One membership plan as on the practice's one-pager: teal header, price, what is included at regular fees, the saving. */
export function MembershipPlanCard({ plan, deep, as: H = "h3" }: { plan: MembershipPlan; deep?: boolean; as?: "h2" | "h3" }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/30 bg-paper shadow-[0_30px_60px_-40px_rgb(36_56_61/0.45)]">
      <header className={`px-6 py-6 text-ivory md:px-8 md:py-7 ${deep ? "bg-teal-deep" : "bg-teal"}`}>
        <H className="font-display text-[28px] leading-[1.1] text-ivory! md:text-[32px]">{plan.name}</H>
        <p className="mt-2 text-[14.5px] leading-[1.6] text-ivory/85">{plan.tagline}</p>
      </header>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-7 md:px-8 md:pb-8">
        <p className="flex items-end gap-3">
          <span className="font-display text-[48px] leading-none text-heading md:text-[56px]">{plan.price}</span>
          <span className="pb-1 text-[14px] leading-snug text-muted">{plan.priceNote}</span>
        </p>
        <table className="mt-7 w-full text-[15px]">
          <thead>
            <tr className="border-b border-teal/40 text-[11.5px] font-bold uppercase tracking-[0.14em] text-teal">
              <th scope="col" className="pb-2 text-left font-bold">Included</th>
              <th scope="col" className="whitespace-nowrap pb-2 pl-3 text-right font-bold">Regular fee</th>
            </tr>
          </thead>
          <tbody>
            {plan.items.map((it) => (
              <tr key={it.label} className="border-b border-line">
                <td className="py-2.5 pr-4 text-body">{it.label}</td>
                <td className="py-2.5 text-right tabular-nums text-body">{it.fee}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="pt-3 text-left font-bold text-ink">Total value</th>
              <td className="pt-3 text-right font-bold tabular-nums text-ink">{plan.total}</td>
            </tr>
          </tbody>
        </table>
        <span aria-hidden="true" className="block min-h-7 flex-1" />
        <p className="flex items-center justify-between rounded-[14px] bg-teal-mist px-5 py-4">
          <span className="text-[15px] font-semibold text-ink">You save</span>
          <span className="font-display text-[32px] leading-none text-heading md:text-[36px]">{plan.save}</span>
        </p>
      </div>
    </article>
  );
}

/**
 * Home page feature (client, Dec 18: "we want it first thing on the home page"):
 * the one-pager's heading and intro with both plans side by side, the member
 * perks and the founding offer, linking to the full page.
 */
export function HomeMembership() {
  const m = membership;
  return (
    <section id="membership" aria-label={m.heading} className="py-16 md:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-[760px] text-center" data-reveal="up">
          <Pill centered>{m.eyebrow}</Pill>
          <Display text={m.heading} className="mt-6 text-[32px] leading-[1.1] md:text-[50px]" />
          <p className="mx-auto mt-6 max-w-[620px] text-[15px] leading-[1.8] md:text-[16.5px]">{m.intro}</p>
        </div>
        <div className="mx-auto mt-10 grid max-w-[1040px] gap-6 md:mt-12 md:grid-cols-2 md:gap-8" data-reveal="up">
          {m.plans.map((plan, i) => (
            <MembershipPlanCard key={plan.name} plan={plan} deep={i === 1} />
          ))}
        </div>
        <div className="mt-12 text-center">
          <Pill centered>{m.perksHeading}</Pill>
        </div>
        <div className="mx-auto mt-7 grid max-w-[1040px] gap-6 md:grid-cols-2 md:gap-8">
          {m.perks.map((p) => (
            <div key={p.value} className="border-t-2 border-sand pt-4">
              <p className="font-display text-[26px] leading-none text-heading md:text-[30px]">{p.value}</p>
              <p className="mt-2 text-[15px] leading-[1.7]">{p.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-[1040px] rounded-[var(--radius-card)] bg-cream px-6 py-5 text-center text-[15px] leading-[1.7]">
          <strong className="font-semibold text-sand-deep">{m.founding.label}</strong> {m.founding.text}
        </p>
        <p className="mx-auto mt-10 max-w-[760px] text-center font-display text-[22px] leading-[1.35] text-heading md:text-[26px]">{m.join}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href="/membership/">{m.heading}</Button>
          <Button href={m.phoneHref} variant="outline" arrow={false}>
            (561) 798-9997
          </Button>
        </div>
        <p className="mx-auto mt-8 max-w-[680px] text-center text-[13px] leading-[1.7] text-muted">{m.fine}</p>
      </div>
    </section>
  );
}
