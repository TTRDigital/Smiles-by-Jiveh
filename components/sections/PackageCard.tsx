import { goodToKnow, packageFinePrint, packageLabels as L, type TreatmentPackage } from "@/lib/data/packages";
import type { SiteSettings } from "@/lib/types";
import { Pill } from "@/components/ui/Pill";

/*
 * The practice's treatment packages (lib/data/packages.ts), laid out as on its own one-pager: the name and who it is
 * for on teal, the package price, what is included with each regular fee, the total value and what you save; then
 * "Good to know", how to book and the fine print. Used on the TMJ page and the Wedding Smile Package page.
 */

/** One package as a card. `as`: the element of the package's name ("p" where the page's own heading already names it). */
export function PackageCard({ pkg, as: H = "h2" }: { pkg: TreatmentPackage; as?: "h2" | "h3" | "p" }) {
  return (
    <article id={pkg.id} className="flex scroll-mt-28 flex-col overflow-hidden rounded-[var(--radius-card)] border border-teal/30 bg-paper shadow-[0_30px_60px_-40px_rgb(36_56_61/0.45)]">
      <div className="bg-teal-deep px-6 py-6 md:px-8 md:py-7">
        <H className="font-display text-[28px] leading-[1.1] text-ivory! md:text-[34px]">{pkg.name}</H>
        <p className="mt-2 text-[15px] leading-[1.6] text-ivory/90">{pkg.tagline}</p>
      </div>
      <div className="flex flex-1 flex-col px-6 pb-7 pt-7 md:px-8 md:pb-8">
        <p className="flex items-baseline gap-3">
          <span className="font-display text-[40px] leading-none text-heading md:text-[48px]">{pkg.price}</span>
          <span className="text-[14px] text-muted">{L.price}</span>
        </p>
        <div className="mt-6 flex justify-between border-b border-teal/30 pb-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-teal">
          <span>{L.included}</span>
          <span>{L.fee}</span>
        </div>
        <ul className="divide-y divide-line">
          {pkg.items.map((it) => (
            <li key={it.name} className="flex justify-between gap-4 py-3.5">
              <div>
                <p className="text-[15px] font-semibold leading-[1.45] text-ink">{it.name}</p>
                <p className="mt-1 text-[14px] leading-[1.55] text-body">{it.detail}</p>
              </div>
              <p className="shrink-0 text-[15px] text-ink">{it.fee}</p>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-teal/30 pt-3.5 text-[15px] font-semibold text-ink">
          <span>{L.total}</span>
          <span>{pkg.total}</span>
        </p>
        {pkg.extra ? (
          <p className="mt-5 rounded-[14px] bg-cream px-5 py-4 text-[14.5px] leading-[1.6]">
            <strong className="font-semibold text-sand-deep">{pkg.extra.lead}</strong> {pkg.extra.text}
          </p>
        ) : null}
        <span aria-hidden="true" className="block min-h-5 flex-1" />
        <p className="flex items-baseline justify-between rounded-[14px] bg-mist px-5 py-4">
          <span className="text-[15px] text-ink">{L.save}</span>
          <span className="font-display text-[30px] leading-none text-teal-deep md:text-[34px]">{pkg.save}</span>
        </p>
      </div>
    </article>
  );
}

/** "Good to know", how to book and the fine print, under a package. */
export function PackageNotes({ settings }: { settings: Pick<SiteSettings, "phone" | "phoneHref"> }) {
  return (
    <div className="mx-auto max-w-[1040px]">
      <div className="mt-10 text-center">
        <Pill centered>{L.goodToKnow}</Pill>
      </div>
      <dl className="mt-6 grid gap-6 md:grid-cols-2 md:gap-10">
        {goodToKnow.map((g) => (
          <div key={g.heading} className="border-t-2 border-sand pt-4">
            <dt className="font-display text-[24px] leading-[1.2] text-heading">{g.heading}</dt>
            <dd className="mt-2 text-[15px] leading-[1.7]">{g.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-10 text-center text-[16px] font-semibold text-ink md:text-[17px]">
        {L.book}{" "}
        <a href={settings.phoneHref} data-track="click_to_call" className="text-teal underline-offset-4 hover:underline">
          {settings.phone}
        </a>
        .
      </p>
      <p className="mx-auto mt-4 max-w-[820px] text-center text-[13px] leading-[1.7] text-muted">{packageFinePrint}</p>
    </div>
  );
}

/** A package on a treatment page (TMJ): the one-pager's title above the card, then the notes. */
export function PackageSection({ pkg, settings }: { pkg: TreatmentPackage; settings: Pick<SiteSettings, "phone" | "phoneHref"> }) {
  return (
    <section id="package" aria-label={pkg.name} className="scroll-mt-24 py-14 md:py-20">
      <div className="container-x">
        <div className="mx-auto max-w-[780px] text-center">
          <Pill centered>{L.heading}</Pill>
        </div>
        <div className="mx-auto mt-8 max-w-[620px]">
          <PackageCard pkg={pkg} as="h2" />
        </div>
        <PackageNotes settings={settings} />
      </div>
    </section>
  );
}
