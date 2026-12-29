import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd, PageJsonLd } from "@/components/ui/JsonLd";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { FramedPhoto } from "@/components/ui/FramedPhoto";
import { CardSection } from "@/components/sections/Card";
import { SafetyNoteBox } from "@/components/sections/SafetyNoteBox";
import { PageReviews } from "@/components/sections/PageReviews";
import { HomeCtaBand } from "@/components/home/HomeSections";
import { images } from "@/lib/data/images";
import { fallbackSettings } from "@/lib/data/site";
import type { CommunityPage } from "@/lib/data/communities";

const callHref = "tel:5617989997";

/** Title, description and canonical; the Spanish page also says so (locale, hreflang). */
export function communityMetadata(page: CommunityPage): Metadata {
  const base = pageMetadata(page.seo, page.path, page.photo);
  if (!page.other) return base;
  const [en, es] = page.lang === "es" ? [page.other.path, page.path] : [page.path, page.other.path];
  return {
    ...base,
    alternates: { canonical: page.path, languages: { "en-US": en, "es-US": es } },
    openGraph: { ...base.openGraph, locale: page.lang === "es" ? "es_US" : "en_US" },
  };
}

/** One community page: title beside the photo, the care we provide, why the practice, visit us, Google reviews, the closing band. */
export function Community({ page }: { page: CommunityPage }) {
  const s = fallbackSettings;
  const band = { heading: page.close.heading, text: page.close.text, image: images.ctaBand, ctas: [{ label: page.close.book, href: "/appointment/" }, { label: page.close.call, href: callHref }] };
  return (
    // "contents" keeps the wrapper out of the layout; lang marks the Spanish page for screen readers and search.
    <div lang={page.lang === "es" ? "es" : undefined} className="contents">
      <PageJsonLd path={page.path} />
      <JsonLd data={breadcrumbSchema([{ name: page.breadcrumb, path: page.path }])} />

      <section className="container-x pb-14 pt-6 md:pb-20 md:pt-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-center md:gap-16 lg:gap-24">
          <div>
            {page.other ? (
              <Link href={page.other.path} hrefLang={page.lang === "es" ? "en" : "es"} lang={page.lang === "es" ? "en" : "es"} className="mb-6 flex w-fit items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-deep underline-offset-4 hover:underline">
                {page.other.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
            <Pill>{page.eyebrow}</Pill>
            <Display as="h1" text={page.heading} className="mt-6 text-[36px] leading-[1.08] md:text-[50px] lg:text-[58px] lg:leading-[1.05]" />
            <span aria-hidden="true" className="mt-8 block h-px w-20 bg-sand" />
            {page.safety.first ? <SafetyNoteBox note={page.safety.note} className="mt-7" /> : null}
            <div className="mt-7 space-y-4 text-[15px] leading-[1.8] md:text-[16.5px]">
              {page.intro.map((t) => (
                <p key={t.slice(0, 24)}>{t}</p>
              ))}
            </div>
            {page.safety.first ? null : <SafetyNoteBox note={page.safety.note} className="mt-8" />}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Button href="/appointment/" bold className="w-full sm:w-auto">
                {page.close.book}
              </Button>
              <Button href={callHref} variant="outline" arrow={false} className="w-full sm:w-auto">
                {s.phone}
              </Button>
            </div>
          </div>
          <div className="flex justify-center md:justify-end">
            <FramedPhoto img={page.photo} alt={page.photo.alt} priority cap="min(640px, 72vh)" sizes="(min-width: 1340px) 520px, (min-width: 768px) 42vw, 100vw" />
          </div>
        </div>
      </section>

      <CardSection label={page.care.heading}>
        <Display text={page.care.heading} className="text-center text-[30px] leading-[1.12] md:text-[44px]" />
        {page.care.note ? <p className="mt-4 text-center text-[13.5px] text-body">{page.care.note}</p> : null}
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-4">
          {page.care.items.map((c) => (
            <li key={c.title} className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-white/70 p-6 md:p-7">
              <h3 className="font-display text-[22px] leading-[1.2] md:text-[24px]">{c.title}</h3>
              <span aria-hidden="true" className="mt-4 block h-px w-10 bg-sand" />
              <p className="mt-4 flex-1 text-[14.5px] leading-[1.75] md:text-[15px]">{c.text}</p>
              <Link href={c.href} className="mt-6 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-deep underline-offset-4 hover:underline">
                {c.link}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </CardSection>

      <section className="container-x pt-6 md:pt-10">
        <div className="grid gap-10 rounded-[var(--radius-panel)] bg-mist px-5 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:px-14 md:py-16">
          <Display text={page.why.heading} className="text-[30px] leading-[1.12] md:text-[44px]" />
          <ul className="divide-y divide-line border-y border-line">
            {page.why.points.map((t) => (
              <li key={t} className="flex gap-3 py-4 text-[15px] leading-[1.65] md:text-[16px]">
                <Check className="mt-[4px] h-4 w-4 shrink-0 text-teal" strokeWidth={2.25} aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x pt-14 md:pt-20">
        <div className="grid gap-8 border-t border-line pt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:pt-12">
          <Display text={page.visit.heading} className="text-[30px] leading-[1.12] md:text-[44px]" />
          <dl className="grid gap-6 text-[15px] leading-[1.7] sm:grid-cols-2 md:text-[16px]">
            <div>
              <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-deep">{page.visit.addressLabel}</dt>
              <dd className="mt-2">
                <a href={s.mapsUrl} className="underline-offset-4 hover:underline">
                  {s.street}
                  <br />
                  {s.city}, {s.region} {s.postalCode}
                </a>
              </dd>
              <dt className="mt-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-deep">{page.visit.phoneLabel}</dt>
              <dd className="mt-2">
                <a href={callHref} data-track="click_to_call" className="underline-offset-4 hover:underline">
                  {s.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-deep">{page.visit.hoursLabel}</dt>
              {page.visit.hours.map((h) => (
                <dd key={h.label} className="mt-2">
                  <span className="font-semibold">{h.label}</span>
                  <br />
                  {h.value}
                </dd>
              ))}
            </div>
          </dl>
        </div>
      </section>

      {/* The reviews and their heading are in English on both pages. */}
      <div lang={page.lang === "es" ? "en" : undefined} className="pt-10 md:pt-14">
        <PageReviews />
      </div>

      <HomeCtaBand band={band} />
    </div>
  );
}
