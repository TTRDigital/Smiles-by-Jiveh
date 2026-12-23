import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import type { Cta } from "@/lib/types";
import { korFit, korGlance, korPhotos } from "@/lib/data/kor";
import { CtaPair } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";

/** KöR Whitening, in the banner photo's place: the three KöR cases, before on the left and after on the right. The last one comes first: its light is the most even. */
export function KorPairs() {
  return (
    <figure className="m-0">
      <div aria-hidden="true" className="grid grid-cols-2 pb-3 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
        <span>Before</span>
        <span>After</span>
      </div>
      <div className="grid gap-3">
        {[...korPhotos].reverse().map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.src} src={p.src} alt={p.alt} width={p.width} height={p.height} fetchPriority={i ? undefined : "high"} className="h-auto w-full rounded-[18px] md:rounded-[24px]" />
        ))}
      </div>
      <figcaption className="mt-3 text-center text-[13px] leading-[1.6] text-muted">Examples of KöR whitening, before and after. Individual results vary and are not guaranteed.</figcaption>
    </figure>
  );
}

/** KöR Whitening, in the banner photo's place while the photos are off: the four facts people look for first. */
export function KorGlance() {
  return (
    <div className="rounded-[var(--radius-card)] bg-paper p-6 ring-1 ring-line md:p-10">
      <h2 className="text-[24px] leading-[1.2] md:text-[30px]">{korGlance.heading}</h2>
      <dl className="mt-5 divide-y divide-line border-t border-line md:mt-6">
        {korGlance.facts.map((f) => (
          <div key={f.label} className="py-4 last:pb-0 md:py-5 md:last:pb-0">
            <dt className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal">{f.label}</dt>
            <dd className="m-0 mt-1.5 text-[16px] leading-[1.5] text-ink md:text-[18px]">{f.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** KöR Whitening, ahead of the steps: who it may suit and who should ask first, with the booking buttons. */
export function KorFit({ ctas }: { ctas: Cta[] }) {
  const { heading, suits, ask, booking, fees, other } = korFit;
  const lists = [
    { ...suits, icon: Check, tone: "bg-mist" },
    { ...ask, icon: MessageCircle, tone: "bg-paper ring-1 ring-line" },
  ];
  return (
    <section id="right-for-you" aria-label={heading} className="scroll-mt-28 pb-10 md:pb-16">
      <Display text={heading} className="text-center text-[30px] leading-[1.15] md:text-[44px]" />
      <div className="mx-auto mt-8 grid max-w-[1080px] gap-4 md:mt-10 md:grid-cols-2 md:gap-6">
        {lists.map(({ heading: title, items, icon: Mark, tone }) => (
          <div key={title} className={`rounded-[var(--radius-card)] p-6 md:p-9 ${tone}`}>
            <h3 className="text-[22px] leading-[1.2] md:text-[26px]">{title}</h3>
            <ul className="mt-5 grid gap-4">
              {items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-[1.65] md:text-[16px]">
                  <Mark className="mt-[5px] h-4 w-4 shrink-0 text-teal" strokeWidth={2} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <CtaPair ctas={ctas} className="mt-8 sm:justify-center md:mt-10" />
      <p className="mx-auto mt-6 max-w-[520px] text-center text-[15px] leading-[1.8]">{booking}</p>
      <p className="mx-auto mt-2 max-w-[520px] text-center text-[15px] leading-[1.8]">{fees}</p>
      <p className="mt-2 text-center text-[15px] leading-[1.8]">
        {other.text}{" "}
        <Link href="/teeth-whitening-treatment/" className="font-semibold text-teal underline underline-offset-4">
          {other.link}
        </Link>
        .
      </p>
    </section>
  );
}
