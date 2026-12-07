import Image from "next/image";
import Link from "next/link";
import { HomeCtaBand } from "@/components/home/HomeSections";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { RichText } from "@/components/ui/RichText";
import { firstParagraph } from "./content";
import { BeforeAfterGrid, BookButtons, Byline, FaqList, RelatedCards } from "./parts";
import type { V2Page } from "./types";

/*
 * Direction B, "guide": a TTR OS page reads like a well made patient guide in
 * the site's colors, with booking always one tap away:
 *   1. Full width photo banner (the home page's banner style): label, H1, the
 *      opening answer, Dr. Jiveh's byline, Book and Call.
 *   2. The Why Choose Smiles By Jiveh titles as a small trust row (English pages).
 *   3. The text in one reading column; beside it on desktop a sticky booking
 *      card (phone, address, hours) and "On this page". On phones a booking
 *      card follows the opening text. Before and after photos sit inside the
 *      text, only when the matching service page shows them. The questions
 *      close the column as the site's accordion.
 *   4. Dr. Jiveh band, related services on the mint band, the closing band.
 */
export function Design({ page }: { page: V2Page }) {
  const { t, settings } = page;
  const { first, rest } = firstParagraph(page.intro);
  const doctor = page.home.doctor;
  const band = {
    ...page.home.ctaBand,
    ...(page.lang === "es" ? { heading: t.ctaHeading, text: t.ctaText } : {}),
    ctas: [
      { label: t.ctaBook, href: "/appointment/" },
      { label: t.ctaCall, href: settings.phoneHref },
    ],
  };
  // Before and after photos go after the second section (or the last, if fewer).
  const baAfter = Math.min(1, page.sections.length - 1);
  const address = `${settings.street}, ${settings.city}, ${settings.region} ${settings.postalCode}`;

  const bookingCard = (
    <div className="rounded-[var(--radius-card)] bg-teal-deep p-6 text-white">
      <p className="font-display text-[1.375rem] font-bold leading-[1.3]">{t.book}</p>
      <a href={settings.phoneHref} data-track="click_to_call" className="mt-3 flex items-center gap-2.5 text-lg font-bold hover:underline">
        <Icon name="phone" className="h-5 w-5" />
        {settings.phone}
      </a>
      <p className="mt-3 flex gap-2.5 text-[14px] leading-[1.5] text-white/90">
        <Icon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0" />
        {address}
      </p>
      {page.lang === "en" ? (
        <ul className="mt-3 grid gap-1 text-[14px] leading-[1.5] text-white/90">
          {settings.hours.map((h) => (
            <li key={h.label} className="flex gap-2.5">
              <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <span className="font-semibold text-white">{h.label}:</span> {h.value}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <Button href="/appointment/" variant="white" bold className="mt-5 w-full !py-4">
        {t.book}
      </Button>
    </div>
  );

  return (
    <>
      {/* 1. Banner: the site's photo behind the title, the home page's white fade. */}
      <section className="relative isolate overflow-hidden bg-white md:bg-page">
        {/* Phones: the photo as a clear block above the title. Wider: behind it, faded to white on the text side. */}
        <div className="relative h-[220px] sm:h-[320px] md:absolute md:inset-0 md:-z-20 md:h-auto">
          <Image src={page.photo.src} alt={page.photo.alt || page.title} fill priority fetchPriority="high" sizes="100vw" className="object-cover object-[70%_center]" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-white via-white/90 to-white/30 md:block" />
        <div className="container-x py-8 md:py-[90px]">
          <div className="max-w-[700px]">
            <Pill white>{page.eyebrow}</Pill>
            <h1 className="mt-5 text-[1.875rem] font-extrabold leading-[1.2] text-ink md:text-[3.25rem] md:leading-[1.1]">{page.title}</h1>
            <RichText value={first} className="mt-5 text-[15px] leading-[1.7] text-hero md:text-lg" />
            <Byline page={page} className="mt-6" />
            <BookButtons page={page} className="mt-7" />
          </div>
        </div>
      </section>

      {/* 2. Trust row. */}
      {page.lang === "en" ? (
        <section aria-label={page.shared.whyChooseUs.heading} className="border-y border-line bg-white">
          <ul className="container-x grid grid-cols-2 gap-x-4 gap-y-3 py-5 sm:grid-cols-3 lg:grid-cols-6">
            {page.shared.whyChooseUs.cards.map((c, i) => (
              <li key={c.title} className={`${i > 3 ? "hidden sm:flex" : "flex"} items-center gap-2.5 text-[13px] font-semibold leading-[1.35] text-ink md:text-sm`}>
                <Icon name={c.icon} className="h-5 w-5 shrink-0 text-teal-deep" strokeWidth={1.75} />
                {c.title}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 3. The text, with the booking card beside it. */}
      <div className="container-x py-[25px] md:py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          <article className="card min-w-0 px-5 py-8 sm:px-8 md:px-12 md:py-12">
            {rest.length ? (
              <div className="mb-10 rounded-[15px] border-l-4 border-teal bg-mint px-5 py-5 md:px-7 md:py-6">
                <RichText value={rest} className="text-[15px] leading-[1.75] md:text-[17px]" />
              </div>
            ) : null}
            <div className="mb-10 lg:hidden">{bookingCard}</div>
            {page.sections.map((s, i) => (
              <div key={s.id}>
                <section id={s.id} aria-label={s.heading} className={i ? "mt-12 md:mt-14" : ""}>
                  <h2 className="text-[1.5rem] leading-[1.3] md:text-[2rem] md:leading-[1.25]">{s.heading}</h2>
                  <RichText value={s.body} className="mt-5 text-[15px] leading-[1.75] md:text-[17px] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-[1.25rem] [&_h3]:leading-[1.35]" />
                </section>
                {i === baAfter && page.beforeAfter.length ? (
                  <figure className="mt-12 rounded-[var(--radius-card)] bg-page p-4 md:p-6">
                    <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-xl font-bold">{t.baHeading}</span>
                      <span className="text-[13px] text-muted">{t.baEyebrow}</span>
                    </figcaption>
                    <BeforeAfterGrid page={page} sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw" />
                  </figure>
                ) : null}
              </div>
            ))}
            {page.faq ? (
              <section id={page.faq.id} aria-label={page.faq.heading} className="mt-14 border-t border-line pt-12">
                <Pill>{t.faqEyebrow}</Pill>
                <h2 className="mt-4 text-[1.5rem] leading-[1.3] md:text-[2rem]">{page.faq.heading}</h2>
                <div className="mt-6">
                  <FaqList page={page} />
                </div>
              </section>
            ) : null}
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 grid gap-5">
              {bookingCard}
              <nav aria-label={t.toc} className="rounded-[var(--radius-card)] bg-white p-6">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-muted">{t.toc}</p>
                <ol className="mt-3 grid gap-2 text-[14px] leading-[1.45]">
                  {[...page.sections.map((s) => ({ id: s.id, heading: s.heading })), ...(page.faq ? [{ id: page.faq.id, heading: page.faq.heading }] : [])].map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="block border-l-2 border-line pl-3 hover:border-teal hover:text-teal-deep">
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>
        </div>
      </div>

      {/* 4. Dr. Jiveh, related services, closing band. */}
      <section aria-label={t.meet} className="bg-white py-12 md:py-20">
        <div className="container-x grid items-center gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[25px]">
            <Image src={page.doctor.src} alt={page.doctor.alt} fill sizes="(min-width: 768px) 420px, 100vw" className="object-cover object-top" />
          </div>
          <div>
            <Pill>{page.lang === "es" ? t.meet : doctor.eyebrow}</Pill>
            <h2 className="mt-5 text-[1.625rem] leading-[1.25] md:text-[2.375rem]">{page.lang === "es" ? "Dr. Farokh Jiveh" : doctor.heading}</h2>
            {page.lang === "es" ? null : (
              <>
                <RichText value={doctor.text} className="mt-5 text-[15px] leading-[1.75] md:text-base" />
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
            <Link href="/meet-dr-jiveh/" className="mt-7 inline-block font-semibold text-teal-deep underline underline-offset-4 hover:text-ink">
              {t.meet} →
            </Link>
          </div>
        </div>
      </section>

      <section aria-label={t.related} className="bg-mint py-12 md:py-20">
        <div className="container-x">
          <h2 className="text-center text-[1.75rem] leading-[1.2] md:text-[2.5rem]">{t.related}</h2>
          {t.relatedText ? <p className="mt-3 text-center text-[15px] text-muted">{t.relatedText}</p> : null}
          <div className="mx-auto mt-8 max-w-[1100px]">
            <RelatedCards page={page} />
          </div>
        </div>
      </section>

      <HomeCtaBand band={band} />
    </>
  );
}
