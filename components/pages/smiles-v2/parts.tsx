import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { RichText } from "@/components/ui/RichText";
import type { V2Page } from "./types";

/* Pieces both smiles-v2 layouts use: the byline, the booking buttons, the questions, the related pages. */

/** Dr. Jiveh's byline: his photo, his name (to his page), the practice, and a post's date. */
export function Byline({ page, className = "" }: { page: V2Page; className?: string }) {
  return (
    <div className={`flex items-center gap-3.5 ${className}`}>
      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-page ring-2 ring-white">
        <Image src={page.doctor.src} alt={page.doctor.alt} fill sizes="96px" className="object-cover object-top" />
      </span>
      <span className="min-w-0 text-[14px] leading-[1.45]">
        <Link href="/meet-dr-jiveh/" className="block font-semibold text-ink hover:text-teal-deep">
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
    <div className={`flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-4 ${className}`}>
      <Button href="/appointment/" variant={light ? "white" : "primary"} bold>
        {page.t.book}
      </Button>
      <a
        href={page.settings.phoneHref}
        data-track="click_to_call"
        className={`inline-flex items-center justify-center gap-2.5 rounded-[var(--radius-btn)] border px-6 py-5 text-[0.9375rem] font-bold leading-none transition-colors md:text-[1.0625rem] ${
          light ? "border-white/70 text-white hover:bg-white/10" : "border-black/25 text-ink hover:border-teal hover:text-teal-deep"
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
      <RichText value={page.faq.intro} className="mb-6 text-[15px] md:text-base" />
      <FaqAccordion
        items={page.faq.items.map((q) => ({
          question: q.question,
          answer: "",
          content: <RichText value={q.answer} className="[&_a]:text-white" />,
        }))}
      />
    </>
  );
}

/** Three related service pages, each with its own photo. */
export function RelatedCards({ page }: { page: V2Page }) {
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {page.related.map((s) => (
        <li key={s.href}>
          <Link href={s.href} className="group flex h-full flex-col overflow-hidden rounded-[15px] border border-line bg-white transition-shadow hover:shadow-[var(--shadow-card)]">
            <span className="relative block aspect-[16/10] overflow-hidden bg-page">
              <Image src={s.image.src} alt={s.image.alt || s.title} fill sizes="(min-width: 768px) 380px, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </span>
            <span className="flex flex-1 flex-col px-5 pb-6 pt-5">
              <span className="font-display text-xl font-bold leading-[1.35] text-black group-hover:text-teal-deep">{s.title}</span>
              {s.text ? <span className="mt-2 text-[15px] leading-[1.6] text-muted">{s.text}</span> : null}
              <span className="mt-auto pt-4 text-[15px] font-semibold text-teal-deep">{page.t.learnMore} →</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The before and after photos the matching service page already shows. */
export function BeforeAfterGrid({ page, sizes }: { page: V2Page; sizes: string }) {
  return (
    <ul className={`grid gap-4 ${page.beforeAfter.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {page.beforeAfter.map((img) => (
        <li key={img.src} className="overflow-hidden rounded-[15px] bg-page">
          <Image src={img.src} alt={img.alt} width={img.width ?? 1000} height={img.height ?? 1000} sizes={sizes} className="h-auto w-full" />
        </li>
      ))}
    </ul>
  );
}
