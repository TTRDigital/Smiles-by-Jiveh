import Image from "next/image";
import { HomeCtaBand } from "@/components/home/HomeSections";
import { Process } from "@/components/sections/SharedSections";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { RichText } from "@/components/ui/RichText";
import { focal } from "@/lib/data/focal";
import { firstParagraph } from "./content";
import { BeforeAfterGrid, BookButtons, Byline, FaqList, RelatedCards } from "./parts";
import type { V2Page } from "./types";

/*
 * Direction A, "service page": a TTR OS page is built like the site's treatment pages, in the site's design
 * (ivory grounds, light serif headings, small-caps labels, white-framed photos, soft teal panels):
 *   1. Title beside the photo: label, H1, the opening answer, Dr. Jiveh's byline, Book and Call.
 *   2. The page's sections, with "On this page" and a booking card beside them (desktop).
 *   3. Before and after, only when the matching service page shows them.
 *   4. Dr. Jiveh: his portrait and the site's own words about him.
 *   5. The Smiles By Jiveh Experience (English pages), the questions, related services.
 *   6. The home page's closing band with Book and Call.
 * Headings are plain text (one text node each), as everywhere on the site.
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
      {/* 1. Title beside the photo, as the treatment pages' header. */}
      <section className="container-x pb-14 pt-5 md:pb-20 md:pt-14">
        <div className="grid gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
          <div className="lg:order-2">
            <div className="photo-frame relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-panel)] lg:aspect-square">
              <Image
                src={page.photo.src}
                alt={page.photo.alt || page.title}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1340px) 720px, (min-width: 1024px) 55vw, 100vw"
                className="object-cover"
                style={{ objectPosition: focal(page.photo.src) }}
              />
            </div>
          </div>
          <div className="lg:order-1">
            <Pill>{page.eyebrow}</Pill>
            <h1 className="display mt-6 text-[36px] leading-[1.08] md:text-[52px] lg:text-[56px] lg:leading-[1.05]">{page.title}</h1>
            <span aria-hidden="true" className="mt-8 block h-px w-20 bg-sand" />
            <RichText value={first} className="mt-7 text-[15px] leading-[1.8] md:text-[16.5px]" />
            <Byline page={page} className="mt-8 border-t border-line pt-6" />
            <BookButtons page={page} className="mt-8" />
          </div>
        </div>
      </section>

      {/* 2. The page's own sections, with the list of them and a booking card on the left (desktop). */}
      <section aria-label={page.title} className="container-x pb-16 md:pb-24">
        <div className="grid gap-10 border-t border-line pt-14 md:pt-20 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label={t.toc} className="hidden lg:block">
            <div className="sticky top-32">
              <ol className="border-t border-line">
                {page.sections.map((s, i) => (
                  <li key={s.id} className="border-b border-line">
                    <a href={`#${s.id}`} className="flex gap-3 py-3 text-[14px] leading-[1.5] text-ink transition-colors hover:text-teal">
                      <span aria-hidden="true" className="font-display italic text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                      {s.heading}
                    </a>
                  </li>
                ))}
                {page.faq ? (
                  <li className="border-b border-line">
                    <a href={`#${page.faq.id}`} className="flex gap-3 py-3 text-[14px] leading-[1.5] text-ink transition-colors hover:text-teal">
                      <span aria-hidden="true" className="font-display italic text-teal before:content-[attr(data-n)]" data-n={String(page.sections.length + 1).padStart(2, "0")} />
                      {page.faq.heading}
                    </a>
                  </li>
                ) : null}
              </ol>
              <div className="mt-8 rounded-[var(--radius-card)] bg-mist p-6">
                <p className="font-display text-[22px] font-light leading-[1.25] text-heading">{t.book}</p>
                <a href={page.settings.phoneHref} data-track="click_to_call" className="mt-2 block text-[15px] font-semibold text-teal hover:underline">
                  {page.settings.phone}
                </a>
                <Button href="/appointment/" className="mt-5 w-full" bold>
                  {t.book}
                </Button>
              </div>
            </div>
          </nav>
          <div className="min-w-0 max-w-[820px]">
            {rest.length ? <RichText value={rest} className="mb-12 text-[15px] leading-[1.85] md:text-[17px]" /> : null}
            {page.sections.map((s, i) => (
              <div key={s.id} id={s.id} className={`scroll-mt-28 ${i || rest.length ? "mt-12 border-t border-line pt-12 md:mt-14 md:pt-14" : ""}`}>
                <h2 className="display text-[28px] leading-[1.15] md:text-[38px]">{s.heading}</h2>
                <RichText
                  value={s.body}
                  className="mt-6 text-[15px] leading-[1.85] md:text-[17px] [&_h3]:mb-3 [&_h3]:mt-9 [&_h3]:font-display [&_h3]:text-[22px] [&_h3]:font-light [&_h3]:leading-[1.3] md:[&_h3]:text-[26px]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Before and after: only photos the matching service page already shows. */}
      {page.beforeAfter.length ? (
        <section aria-label={t.baHeading} className="bg-mist py-20 md:py-28">
          <div className="container-x">
            <div className="text-center">
              <Pill centered>{t.baEyebrow}</Pill>
              <h2 className="display mt-6 text-[34px] leading-[1.1] md:text-[50px]">{t.baHeading}</h2>
            </div>
            <div className="mx-auto mt-12 max-w-[960px]">
              <BeforeAfterGrid page={page} sizes="(min-width: 960px) 470px, (min-width: 640px) 50vw, 100vw" />
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. Dr. Jiveh: the home page's doctor panel (portrait beside his words). */}
      <section aria-label={t.meet} className="py-12 md:py-20">
        <div className="container-x">
          <div className="grid items-start gap-10 rounded-[var(--radius-panel)] bg-mist p-5 sm:p-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:p-10 lg:gap-20 lg:p-14">
            <div className="w-full max-w-[460px] justify-self-center md:max-w-none md:self-stretch">
              <div className="photo-frame relative aspect-[1121/1403] overflow-hidden rounded-[var(--radius-panel)] bg-[linear-gradient(180deg,#f5f2e9_0%,#d3e0e0_100%)] md:sticky md:top-28 [&_img]:mix-blend-multiply">
                <Image src={page.doctor.src} alt={page.doctor.alt} fill sizes="(min-width: 1340px) 480px, (min-width: 768px) 40vw, 100vw" className="object-contain object-bottom" />
              </div>
            </div>
            <div>
              <Pill>{page.lang === "es" ? t.meet : doctor.eyebrow}</Pill>
              <h2 className="display mt-6 text-[30px] leading-[1.12] md:text-[40px] lg:text-[44px]">{page.lang === "es" ? "Dr. Farokh Jiveh" : doctor.heading}</h2>
              {page.lang === "es" ? null : (
                <>
                  <RichText value={doctor.text} className="mt-6 text-[15px] leading-[1.85] md:text-base" />
                  <ul className="mt-8 border-t border-teal/20">
                    {doctor.highlights.map((h, i) => (
                      <li key={h} className="flex gap-5 border-b border-teal/20 py-4 text-[14.5px] leading-[1.65] text-body">
                        <span aria-hidden="true" className="font-display text-[20px] italic leading-none text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                        {h}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-9">
                <Button href="/meet-dr-jiveh/" variant="outline">
                  {t.meet}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. The site's process (English), the questions, related services. */}
      {page.lang === "en" ? <Process data={page.shared.process} showCtas={false} /> : null}

      {page.faq ? (
        <section id={page.faq.id} aria-label={page.faq.heading} className="scroll-mt-28 py-20 md:py-28">
          <div className="container-x">
            <div className="text-center">
              <Pill centered>{t.faqEyebrow}</Pill>
              <h2 className="display mt-6 text-[34px] leading-[1.1] md:text-[50px]">{page.faq.heading}</h2>
            </div>
            <div className="mx-auto mt-12 max-w-[892px]">
              <FaqList page={page} />
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label={t.related} className="pb-16 pt-4 md:pb-24">
        <div className="container-x">
          <div className="text-center">
            <h2 className="display text-[34px] leading-[1.1] md:text-[50px]">{t.related}</h2>
            {t.relatedText ? <p className="mx-auto mt-4 max-w-[640px] text-[15px] leading-[1.8] text-body">{t.relatedText}</p> : null}
          </div>
          <div className="mt-12">
            <RelatedCards page={page} />
          </div>
        </div>
      </section>

      {/* 6. Closing band. */}
      <HomeCtaBand band={band} />
    </>
  );
}
