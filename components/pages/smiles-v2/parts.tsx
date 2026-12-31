import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { RichText } from "@/components/ui/RichText";
import { focal } from "@/lib/data/focal";
import type { V2Page } from "./types";
import { ttrAttr } from "@/lib/photo-swaps";

/* Pieces both smiles-v2 layouts use: the byline, the booking buttons, the questions, the related pages. */

/** Dr. Jiveh's byline: his photo, his name (to his page), the practice, and a post's date. */
export function Byline({ page, className = "" }: { page: V2Page; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-white">
        <Image {...ttrAttr(page.doctor)} src={page.doctor.src} alt={page.doctor.alt} fill sizes="96px" className="object-cover object-top" />
      </span>
      <span className="min-w-0 text-[14px] leading-[1.5]">
        <Link href="/meet-dr-jiveh/" className="block font-display text-[18px] font-light text-heading hover:text-teal">
          Dr. Farokh Jiveh
        </Link>
        <span className="block text-muted">
          {page.t.bylineRole}
          {page.date ? ` · ${page.date}` : ""}
        </span>
      </span>
    </div>
  );
}

/** Book (the appointment page) and call (the practice phone). */
export function BookButtons({ page, className = "", light = false }: { page: V2Page; className?: string; light?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 ${className}`}>
      <Button href="/appointment/" variant={light ? "white" : "primary"} bold>
        {page.t.book}
      </Button>
      <a
        href={page.settings.phoneHref}
        data-track="click_to_call"
        className={`inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-6 text-[12px] font-bold uppercase tracking-[0.16em] transition-colors ${
          light ? "border-ivory/70 text-ivory hover:bg-ivory/10" : "border-teal/40 text-teal hover:border-teal hover:bg-teal hover:text-ivory"
        }`}
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        {page.lang === "es" ? `${page.t.call} ${page.settings.phone}` : page.settings.phone}
      </a>
    </div>
  );
}

/** The questions section as the site's accordion (links in the answers kept). */
export function FaqList({ page }: { page: V2Page }) {
  if (!page.faq) return null;
  return (
    <>
      <RichText value={page.faq.intro} className="mb-8 text-center text-[15px] leading-[1.8] text-body md:text-base" />
      <FaqAccordion
        items={page.faq.items.map((q) => ({
          question: q.question,
          answer: "",
          content: <RichText value={q.answer} className="[&_a]:text-teal [&_a]:underline [&_a]:underline-offset-2" />,
        }))}
      />
    </>
  );
}

/** Three related service pages, each with its own photo (the home page's services cards). */
export function RelatedCards({ page }: { page: V2Page }) {
  return (
    <ul className="grid gap-8 md:grid-cols-3 md:gap-6">
      {page.related.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className="group block h-full">
            <span className="photo-frame relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-mist">
              <Image {...ttrAttr(s.image)}
                src={s.image.src}
                alt={s.image.alt || s.title}
                fill
                sizes="(min-width: 1340px) 430px, (min-width: 768px) 34vw, 100vw"
                className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                style={{ objectPosition: focal(s.image.src) }}
              />
            </span>
            <span className="mt-6 flex items-start justify-between gap-3 px-1">
              <span className="block font-display text-[24px] font-light leading-[1.2] text-heading">{s.title}</span>
              <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal/30 text-teal transition-colors group-hover:border-teal group-hover:bg-teal group-hover:text-ivory">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
            </span>
            {s.text ? <span className="mt-3 line-clamp-3 block px-1 text-[14.5px] leading-[1.75] text-body">{s.text}</span> : null}
            <span className="sr-only">{page.t.learnMore}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The before and after photos the matching service page already shows, whole, in white frames. */
export function BeforeAfterGrid({ page, sizes }: { page: V2Page; sizes: string }) {
  return (
    <ul className={`grid gap-5 md:gap-6 ${page.beforeAfter.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {page.beforeAfter.map((img) => (
        <li key={img.src} className="photo-frame overflow-hidden rounded-[var(--radius-card)] bg-white">
          <Image {...ttrAttr(img)} src={img.src} alt={img.alt} width={img.width ?? 1000} height={img.height ?? 1000} sizes={sizes} className="h-auto w-full" />
        </li>
      ))}
    </ul>
  );
}
