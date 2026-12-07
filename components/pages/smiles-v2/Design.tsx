import Image from "next/image";
import { HomeCtaBand } from "@/components/home/HomeSections";
import { Process } from "@/components/sections/SharedSections";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { RichText } from "@/components/ui/RichText";
import { firstParagraph } from "./content";
import { BeforeAfterGrid, BookButtons, Byline, FaqList, RelatedCards } from "./parts";
import type { V2Page } from "./types";

/*
 * Direction A, "service page": a TTR OS page is built like the site's live
 * treatment pages (e.g. /dental-veneers/), card for card:
 *   1. Photo card beside the white title card: label, H1, the opening answer,
 *      Dr. Jiveh's byline, Book and Call.
 *   2. The details card: "On this page" on the left (desktop), each H2 section on the right.
 *   3. Before and after card, only when the matching service page shows them.
 *   4. Dr. Jiveh card: his photo and the site's own words about him.
 *   5. The Smiles By Jiveh Experience (English pages), the questions card, related services.
 *   6. The home page's closing band with Book and Call.
 */
export function Design({ page }: { page: V2Page }) {
  const { t } = page;
  const { first, rest } = firstParagraph(page.intro);
  const doctor = page.home.doctor;
  const band = page.lang === "es"
    ? { ...page.home.ctaBand, heading: t.ctaHeading, text: t.ctaText, ctas: [{ label: t.ctaBook, href: "/appointment/" }, { label: t.ctaCall, href: page.settings.phoneHref }] }
    : { ...page.home.ctaBand, ctas: [{ label: t.ctaBook, href: "/appointment/" }, { label: t.ctaCall, href: page.settings.phoneHref }] };

  return (
    <>
      {/* 1. Hero: as on the service pages, the photo card beside the title card. */}
      <section className="container-x mb-[25px] pt-[25px]">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="relative h-[230px] overflow-hidden rounded-[var(--radius-card)] sm:h-auto sm:aspect-[638/460] lg:order-none lg:aspect-auto lg:min-h-[480px]">
            <Image src={page.photo.src} alt={page.photo.alt || page.title} fill priority fetchPriority="high" sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
          </div>
          <div className="card flex flex-col justify-center px-5 py-7 sm:px-8 md:p-10">
            <Pill className="self-start">{page.eyebrow}</Pill>
            <h1 className="mt-5 text-[1.75rem] leading-[1.25] md:text-[2.5rem] md:leading-[1.15]">{page.title}</h1>
            <RichText value={first} className="mt-5 text-[15px] leading-[1.7] md:text-base" />
            <Byline page={page} className="mt-6 border-t border-line pt-5" />
            <BookButtons page={page} className="mt-6" />
          </div>
        </div>
      </section>

      {/* 2. Details: the page's own sections, with the list of them on the left. */}
      <section aria-label={page.title} className="container-x mb-[25px]">
        <div className="card px-5 py-8 sm:px-6 md:p-10">
          <div className="grid gap-5 lg:grid-cols-[299px_minmax(0,1fr)] lg:gap-5">
            <nav aria-label={t.toc} className="hidden p-2.5 lg:block">
              <div className="sticky top-28">
                <ol className="list-decimal rounded-[10px] bg-page py-3 pl-8 pr-4 text-sm leading-[1.65] marker:text-ink">
                  {page.sections.map((s) => (
                    <li key={s.id} className="py-0.5 pl-1">
                      <a href={`#${s.id}`} className="hover:text-teal-deep">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                  {page.faq ? (
                    <li className="py-0.5 pl-1">
                      <a href={`#${page.faq.id}`} className="hover:text-teal-deep">
                        {page.faq.heading}
                      </a>
                    </li>
                  ) : null}
                </ol>
                <div className="mt-5 rounded-[10px] bg-cream/70 p-5">
                  <p className="font-display text-lg font-bold leading-[1.35]">{t.book}</p>
                  <a href={page.settings.phoneHref} data-track="click_to_call" className="mt-1 block text-[15px] font-semibold text-teal-deep hover:underline">
                    {page.settings.phone}
                  </a>
                  <Button href="/appointment/" className="mt-4 w-full !py-4" bold>
                    {t.book}
                  </Button>
                </div>
              </div>
            </nav>
            <div className="min-w-0 lg:p-2.5">
              {rest.length ? <RichText value={rest} className="mb-10 text-[15px] leading-[1.7] md:text-[17px]" /> : null}
              {page.sections.map((s, i) => (
                <div key={s.id} id={s.id} className={i || rest.length ? "mt-10 border-t border-line pt-10 lg:mt-[50px] lg:pt-[50px]" : ""}>
                  <h2 className="text-[1.375rem] leading-[1.35] md:text-[1.75rem] md:leading-[1.4]">{s.heading}</h2>
                  <RichText value={s.body} className="mt-5 text-[15px] leading-[1.7] md:text-[17px] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-[1.25rem] [&_h3]:leading-[1.35]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Before and after: only photos the matching service page already shows. */}
      {page.beforeAfter.length ? (
        <section aria-label={t.baHeading} className="container-x mb-[25px]">
          <div className="card px-5 py-8 sm:px-6 md:p-10">
            <div className="text-center">
              <Pill>{t.baEyebrow}</Pill>
              <h2 className="mt-5 text-[1.75rem] leading-[1.2] md:text-[2.5rem]">{t.baHeading}</h2>
            </div>
            <div className="mx-auto mt-8 max-w-[960px]">
              <BeforeAfterGrid page={page} sizes="(min-width: 960px) 470px, (min-width: 640px) 50vw, 100vw" />
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Dr. Jiveh: the split card of the service pages. */}
      <section aria-label={t.meet} className="container-x mb-[25px]">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card flex flex-col justify-center px-5 py-8 md:p-10">
            <Pill className="self-start">{page.lang === "es" ? t.meet : doctor.eyebrow}</Pill>
            <h2 className="mt-5 text-[1.5rem] leading-[1.3] md:text-[2rem] md:leading-[1.25]">{page.lang === "es" ? "Dr. Farokh Jiveh" : doctor.heading}</h2>
            {page.lang === "es" ? null : (
              <>
                <RichText value={doctor.text} className="mt-5 text-[15px] leading-[1.7]" />
                <ul className="mt-5 grid gap-3">
                  {doctor.highlights.map((h) => (
                    <li key={h} className="flex gap-4 text-[15px] leading-[1.6] text-[#424242]">
                      <span aria-hidden="true" className="mt-3 h-[2px] w-3 shrink-0 bg-ink" />
                      {h}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-7">
              <Button href="/meet-dr-jiveh/" variant="outline">
                {t.meet}
              </Button>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[var(--radius-card)] md:min-h-[460px]">
            <Image src={page.doctor.src} alt={page.doctor.alt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover object-top" />
          </div>
        </div>
      </section>

      {/* 5. The site's process (English), the questions, related services. */}
      {page.lang === "en" ? <Process data={page.shared.process} showCtas={false} /> : null}

      {page.faq ? (
        <section id={page.faq.id} aria-label={page.faq.heading} className="container-x mb-[25px]">
          <div className="card px-5 py-8 sm:px-6 md:p-10">
            <div className="text-center">
              <Pill>{t.faqEyebrow}</Pill>
              <h2 className="mt-5 text-[1.75rem] leading-[1.2] md:text-[2.5rem] md:leading-[1.1]">{page.faq.heading}</h2>
            </div>
            <div className="mx-auto mt-8 max-w-[892px]">
              <FaqList page={page} />
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label={t.related} className="container-x mb-[25px]">
        <div className="card px-5 py-8 sm:px-6 md:p-10">
          <h2 className="text-center text-[1.75rem] leading-[1.2] md:text-[2.5rem]">{t.related}</h2>
          {t.relatedText ? <p className="mt-3 text-center text-[15px] text-muted">{t.relatedText}</p> : null}
          <div className="mt-8">
            <RelatedCards page={page} />
          </div>
        </div>
      </section>

      {/* 6. Closing band. */}
      <HomeCtaBand band={band} />
    </>
  );
}
