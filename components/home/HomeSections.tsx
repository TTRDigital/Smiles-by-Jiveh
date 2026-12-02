import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import type { HomeContent, SharedSections, SiteSettings } from "@/lib/types";
import { richLength } from "@/lib/rich";
import { ContactForm } from "@/components/forms/ContactForm";
import { GhlFormEmbed } from "@/components/forms/GhlFormEmbed";
import { Button } from "@/components/ui/Button";
import { Display } from "@/components/ui/Display";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Pill } from "@/components/ui/Pill";
import { ReadMore } from "@/components/ui/ReadMore";
import { RichText } from "@/components/ui/RichText";
import { heroVideoFiles, images } from "@/lib/data/images";
import { Slider } from "@/components/ui/Slider";
import { HeroVideo } from "@/components/home/HeroVideo";

/* Section rhythm (home): film hero -> philosophy + three image cards -> office story -> numbers -> services gallery ->
   Dr. Jiveh -> expandable approach -> before & after -> reviews -> three-step process -> contact -> closing call. */

/** A second banner button that repeats the first one's link ("Learn More" -> /appointment/ in the old content) goes to Who We Are instead. */
const heroHref = (ctas: HomeContent["hero"]["ctas"], i: number) =>
  i > 0 && ctas.slice(0, i).some((c) => c.href === ctas[i].href) ? "/who-we-are/" : ctas[i].href;

/** The heading's words, each in its own span so they rise in one after another; the last sentence is the italic accent. */
function RiseWords({ text }: { text: string }) {
  const sentences = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  const accent = sentences.length > 1 ? sentences.pop()! : "";
  let i = 0;
  const words = (t: string) =>
    t.split(/\s+/).map((w, k, all) => (
      <span key={`${k}-${w}`}>
        <span className="w" style={{ "--i": i++ } as React.CSSProperties}>
          {w}
        </span>
        {k < all.length - 1 ? " " : null}
      </span>
    ));
  return (
    <>
      {words(sentences.join(" "))}
      {accent ? (
        <>
          {" "}
          <em>{words(accent)}</em>
        </>
      ) : null}
    </>
  );
}

/**
 * Full-screen film banner: the self-hosted video (or YouTube) over the real banner photo, which drifts slowly while
 * no video plays. Headline low on the image, one clear call to action, a scroll cue.
 */
export function HomeHero({ hero }: { hero: HomeContent["hero"] }) {
  return (
    <section className="on-dark relative isolate flex h-[calc(100svh-68px)] min-h-[600px] items-end overflow-hidden bg-spruce text-ivory lg:h-[calc(100svh-84px)] lg:max-h-[980px]">
      <div className="drift absolute inset-0 -z-20">
        <Image src={hero.image.src} alt={hero.image.alt ?? ""} fill priority fetchPriority="high" sizes="(orientation: portrait) 180vh, 112vw" className="object-cover object-[50%_35%]" />
      </div>
      <div className="absolute inset-0 -z-10">
        <HeroVideo url={hero.videoUrl} files={heroVideoFiles} />
      </div>
      {/* Deep-teal fade where the type sits, so ivory text always reads (never navy as a field). */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(55_78_83/0.96)_0%,rgb(79_109_115/0.78)_32%,rgb(79_109_115/0.2)_62%,rgb(79_109_115/0)_80%)] lg:bg-[linear-gradient(to_top,rgb(55_78_83/0.9)_0%,rgb(79_109_115/0.45)_40%,rgb(79_109_115/0)_70%),linear-gradient(to_right,rgb(55_78_83/0.78)_0%,rgb(79_109_115/0.35)_45%,rgb(79_109_115/0)_68%)]"
      />
      <div className="container-x relative pb-32 md:pb-28 lg:pb-24">
        <div className="max-w-[760px]">
          <h1 className="rise text-[42px] font-light leading-[1.04] tracking-[-0.015em] text-ivory sm:text-[58px] lg:text-[72px] xl:text-[84px]">
            <RiseWords text={hero.heading} />
          </h1>
          <p className="rise-late mt-6 max-w-[540px] text-[15px] leading-[1.75] text-ivory md:mt-7 md:text-[17px]" style={{ "--d": "650ms" } as React.CSSProperties}>
            {hero.text}
          </p>
          <div className="rise-late mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-10" style={{ "--d": "850ms" } as React.CSSProperties}>
            {hero.ctas.map((c, i) =>
              i === 0 ? (
                <Button key={c.label} href={heroHref(hero.ctas, i)} variant="white" bold className="w-full sm:w-auto sm:min-w-[240px]">
                  {c.label}
                </Button>
              ) : (
                <Link
                  key={c.label}
                  href={heroHref(hero.ctas, i)}
                  className="group inline-flex min-h-11 items-center gap-3 text-[12px] font-bold uppercase tracking-[0.18em] text-ivory"
                >
                  <span className="border-b border-ivory/70 pb-1 transition-colors group-hover:border-sand">{c.label}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              ),
            )}
          </div>
        </div>
      </div>
      <a
        href="#intro"
        aria-label="Scroll down"
        className="absolute bottom-6 left-1/2 flex min-h-11 -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-ivory md:bottom-8 lg:left-auto lg:right-[max(20px,calc((100vw-1296px)/2))] lg:translate-x-0"
      >
        <span aria-hidden="true">Scroll</span>
        <span aria-hidden="true" className="relative block h-10 w-px overflow-hidden bg-ivory/25">
          <span className="cue-line absolute inset-0 bg-ivory" />
        </span>
      </a>
    </section>
  );
}

/** Real practice photos for the three core-approach cards (the CMS cards have no photo field). */
const introPhotos = [images.hygienistTreating, images.drJivehTreating, images.teamCollage];

/** Short philosophy statement, then the three core-approach cards as image cards. Phones swipe the cards. */
export function HomeIntro({ intro }: { intro: HomeContent["intro"] }) {
  return (
    <section id="intro" className="scroll-mt-24 py-24 md:py-36">
      <div className="container-x">
        <div className="mx-auto max-w-[940px] text-center" data-reveal="up">
          <Pill centered>{intro.eyebrow}</Pill>
          <Display text={intro.heading} className="mt-7 text-[32px] leading-[1.14] md:text-[52px] md:leading-[1.1]" />
        </div>
        <ul
          tabIndex={0}
          aria-label={intro.eyebrow || intro.heading}
          className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 md:mt-20 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-0"
        >
          {intro.cards.map((c, i) => {
            const photo = introPhotos[i % introPhotos.length];
            return (
              <li key={c.title} data-reveal="up" style={{ "--reveal-delay": `${i * 140}ms` } as React.CSSProperties} className="group w-[80%] shrink-0 snap-center md:w-[46%] lg:w-auto">
                <div className="photo-frame relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-mist">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1340px) 560px, (min-width: 1024px) 42vw, (min-width: 768px) 62vw, 110vw"
                    className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="mt-7 flex items-baseline gap-4 px-1">
                  <span aria-hidden="true" className="font-display text-[20px] italic text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                  <div>
                    <h3 className="text-[25px] leading-[1.2] md:text-[27px]">{c.title}</h3>
                    <p className="mt-3 text-[15px] leading-[1.75] text-body">{c.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Large office photo with the practice story under it. */
export function HomeAbout({ about }: { about: HomeContent["about"] }) {
  const office = images.teamGroup;
  return (
    <section className="pb-24 md:pb-36">
      <div className="container-x">
        <div data-reveal="up" className="photo-frame relative aspect-[16/11] overflow-hidden rounded-[var(--radius-panel)] sm:aspect-[2/1]">
          <Image src={office.src} alt={office.alt} fill sizes="(min-width: 1340px) 1296px, 100vw" className="object-cover object-[50%_30%]" />
        </div>
        <div className="mt-14 grid gap-8 md:mt-20 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 lg:gap-24">
          <div data-reveal="up">
            <span aria-hidden="true" className="mb-7 block h-px w-14 bg-sand" />
            <Display text={about.heading} className="text-[32px] leading-[1.12] md:text-[46px]" />
          </div>
          <div data-reveal="up" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            <ReadMore fold={richLength(about.text) > 420} height={190}>
              <RichText value={about.text} className="text-[15px] leading-[1.85] md:text-[16.5px]" />
            </ReadMore>
            {about.cta ? (
              <div className="mt-9">
                <Button href={about.cta.href}>{about.cta.label}</Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Large numbers on the teal gradient: ivory cards, navy numerals. */
export function HomeStats({ stats }: { stats: { value: string; label: string }[] }) {
  if (!stats.length) return null;
  return (
    <section aria-label="Smiles By Jiveh in numbers" className="band-teal py-16 md:py-24">
      <ul className={`container-x grid gap-4 md:gap-6 ${stats.length === 3 ? "md:grid-cols-3" : "grid-cols-2 md:grid-cols-4"}`}>
        {stats.map((s, i) => (
          <li
            key={s.label}
            data-reveal="up"
            style={{ "--reveal-delay": `${i * 120}ms` } as React.CSSProperties}
            className="rounded-[var(--radius-card)] bg-ivory px-4 py-8 text-center shadow-[0_30px_60px_-40px_rgb(36_56_61/0.6)] md:px-6 md:py-14"
          >
            <p className="font-display text-[52px] font-light leading-none text-heading md:text-[42px] lg:text-[56px] xl:text-[72px]">{s.value}</p>
            <p className="mt-4 text-[12px] font-bold uppercase tracking-[0.18em] text-teal md:mt-5">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Services as a gallery of tall photo cards; title and a short description under each photo; arrows under the row. */
export function HomeServices({ services }: { services: HomeContent["services"] }) {
  return (
    <section className="py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:items-end md:gap-16" data-reveal="up">
          <Display text={services.heading} className="text-[32px] leading-[1.12] md:text-[50px]" />
          {services.text ? (
            <ReadMore fold={services.text.length > 240} height={112}>
              <p className="text-[15px] leading-[1.8] text-body">{services.text}</p>
            </ReadMore>
          ) : null}
        </div>
        <div data-reveal="up" className="mt-12 md:mt-16">
          <Slider label="Our services" slide="basis-[80%] sm:basis-[calc(50%-12px)] lg:basis-[calc(33.333%-16px)]" gap="gap-5 md:gap-6" autoplay={5500} arrows="below">
            {services.slides.map((s) => (
              <Link key={s.title} href={s.href} className="group block h-full">
                <span className="photo-frame relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-mist">
                  <Image
                    src={s.image.src}
                    alt={s.image.alt || s.title}
                    fill
                    sizes="(min-width: 1340px) 430px, (min-width: 1024px) 34vw, (min-width: 640px) 50vw, 85vw"
                    className="object-cover object-[50%_30%] transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                </span>
                <span className="mt-6 flex items-start justify-between gap-3 px-1">
                  <span className="block font-display text-[24px] leading-[1.2] text-heading md:text-[26px]">{s.title}</span>
                  <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal/30 text-teal transition-colors group-hover:border-teal group-hover:bg-teal group-hover:text-ivory">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </span>
                <span className="mt-3 line-clamp-3 block px-1 text-[14.5px] leading-[1.75] text-body">{s.text}</span>
              </Link>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}

export function HomeDoctor({ doctor }: { doctor: HomeContent["doctor"] }) {
  return (
    <section className="bg-mist py-24 md:py-36">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
        <div data-reveal="left" className="relative w-full max-w-[520px] justify-self-center lg:max-w-none">
          {/* The portrait is a cut-out on white: it sits on a light ivory-to-teal panel inside a white border. */}
          <div className="photo-frame relative aspect-[588/736] overflow-hidden rounded-[var(--radius-panel)] bg-[linear-gradient(180deg,#f5f2e9_0%,#cddcdc_100%)] [&_img]:mix-blend-multiply">
            <Image src={doctor.image.src} alt={doctor.image.alt || doctor.heading} fill sizes="(min-width: 1340px) 560px, (min-width: 1024px) 44vw, 100vw" className="object-cover object-top" />
          </div>
        </div>
        <div data-reveal="up">
          <Pill>{doctor.eyebrow}</Pill>
          <Display text={doctor.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[46px]" />
          <ReadMore fold={richLength(doctor.text) > 380} height={165} className="mt-7">
            <RichText value={doctor.text} className="text-[15px] leading-[1.85] md:text-base" />
          </ReadMore>
          <ul className="mt-9 border-t border-teal/20">
            {doctor.highlights.map((h, i) => (
              <li key={h} className="flex gap-5 border-b border-teal/20 py-4 text-[14.5px] leading-[1.65] text-body">
                <span aria-hidden="true" className="font-display text-[20px] italic leading-none text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                {h}
              </li>
            ))}
          </ul>
          {doctor.cta ? (
            <div className="mt-10">
              <Button href={doctor.cta.href}>{doctor.cta.label}</Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** The practice's approach ("Why Choose Smiles By Jiveh") as an expandable list. */
export function HomeApproach({ data }: { data: SharedSections["whyChooseUs"] }) {
  if (!data.cards.length) return null;
  return (
    <section aria-label={data.heading} className="py-24 md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        <div data-reveal="up" className="lg:sticky lg:top-32 lg:self-start">
          <Pill>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[46px]" statementClassName="md:text-[42px]!" />
          {data.text ? <p className="mt-6 max-w-[520px] text-[15px] leading-[1.85] text-body md:text-base">{data.text}</p> : null}
        </div>
        <div data-reveal="up" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <FaqAccordion items={data.cards.map((c) => ({ question: c.title, answer: c.text ?? "" }))} />
        </div>
      </div>
    </section>
  );
}

/** Before and after as a carousel of framed photos. */
export function HomeBeforeAfter({ data }: { data: HomeContent["beforeAfter"] }) {
  return (
    <section className="bg-mist py-24 md:py-36">
      <div className="container-x">
        <div className="text-center" data-reveal="up">
          <Pill centered>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[36px] leading-[1.1] md:text-[56px]" statementClassName="md:text-[50px]!" />
        </div>
        <div data-reveal="up" className="mt-12 md:mt-16">
          <Slider label={data.heading} slide="basis-[72%] sm:basis-[calc(50%-12px)] lg:basis-[calc(30%-16px)]" gap="gap-5 md:gap-6" arrows="below">
            {data.images.map((img) => (
              <div key={img.src} className="photo-frame relative aspect-[1080/1350] overflow-hidden rounded-[var(--radius-card)]">
                <Image src={img.src} alt={img.alt || data.heading} fill sizes="(min-width: 1340px) 380px, (min-width: 1024px) 30vw, (min-width: 640px) 50vw, 75vw" className="object-cover" />
              </div>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}

/**
 * Closing call to action. The light top of the teal gradient carries the logo (navy on light teal, as supplied);
 * the text sits on the deep teal base below it, so ivory type always reads.
 */
export function HomeCtaBand({ band, logo }: { band: HomeContent["ctaBand"]; logo: SiteSettings["logo"] }) {
  return (
    <section className="on-dark overflow-hidden text-ivory">
      <div className="bg-[linear-gradient(180deg,#8fb1b8_0%,#81a5ac_55%,#4f6d73_100%)] pb-6 pt-16 md:pt-20">
        <div className="container-x flex justify-center" data-reveal="up">
          <Image src={logo.src} alt={logo.alt || "Smiles By Jiveh"} width={482} height={213} sizes="200px" className="h-[64px] w-auto md:h-[80px]" />
        </div>
      </div>
      <div className="bg-spruce pb-20 pt-10 md:pb-28">
        <div className="container-x flex flex-col items-center text-center" data-reveal="up">
          <Display text={band.heading} className="max-w-[860px] text-[32px] leading-[1.12] md:text-[50px] lg:text-[56px] lg:leading-[1.06]" />
          {band.text ? <p className="mt-6 max-w-[660px] text-[15px] leading-[1.85] text-ivory md:text-[16.5px]">{band.text}</p> : null}
          <div className="mt-9 flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4">
            {band.ctas.map((c, i) => (
              <Button key={c.label} href={c.href} variant={i ? "light" : "white"} arrow={!i} bold className="w-full sm:w-auto">
                {c.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Contact: the story and direct lines on the left, the GoHighLevel form in a white card on the right. */
export function HomeContact({ contact, settings }: { contact: HomeContent["contact"]; settings: SiteSettings }) {
  const ghl = contact.ghlFormId && contact.ghlFormId.toLowerCase() !== "off" ? contact.ghlFormId.trim() : "";
  return (
    <section id="contact" aria-label={contact.heading} className="py-24 md:py-36">
      <div className="container-x grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
        <div className="lg:sticky lg:top-32" data-reveal="up">
          <Pill>{contact.eyebrow}</Pill>
          <Display text={contact.heading} className="mt-6 text-[40px] leading-[1.05]" statementClassName="md:text-[56px]! lg:text-[48px]! xl:text-[56px]!" />
          <span aria-hidden="true" className="mt-7 block h-px w-20 bg-sand" />
          {contact.lead ? <p className="mt-7 font-display text-[24px] font-light italic leading-[1.35] text-teal md:text-[28px]">{contact.lead}</p> : null}
          {contact.text ? <p className="mt-4 max-w-[480px] text-[15px] leading-[1.85] text-body md:text-base">{contact.text}</p> : null}
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href={settings.phoneHref}
              data-track="click_to_call"
              className="group flex items-center gap-4 rounded-[20px] bg-paper px-4 py-3.5 shadow-[0_20px_40px_-34px_rgb(36_56_61/0.6)] transition-colors hover:bg-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal text-ivory">
                <Phone className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-display text-[22px] font-light text-heading">{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="group flex items-center gap-4 rounded-[20px] bg-paper px-4 py-3.5 shadow-[0_20px_40px_-34px_rgb(36_56_61/0.6)] transition-colors hover:bg-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal text-ivory">
                <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="text-[15px] text-ink">{settings.email}</span>
            </a>
          </div>
        </div>
        <div data-reveal="up" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          {/* GoHighLevel draws its own white card; ours only rounds and clips it, in a white border. */}
          <div className="photo-frame overflow-hidden rounded-[var(--radius-card)] bg-white text-ink">
            {ghl ? (
              // GoHighLevel's script takes the iframe out of the layout while the form loads; reserving the height it
              // sizes this form to keeps everything below from jumping.
              <div className="min-h-[859px]">
                <GhlFormEmbed formId={ghl} height={859} />
              </div>
            ) : (
              <div className="p-5 md:p-7">
                <ContactForm phone={settings.phone} phoneHref={settings.phoneHref} practice={settings.name} />
              </div>
            )}
          </div>
          {contact.formNote ? <p className="mt-6 text-[14px] italic leading-[1.7] text-muted">{contact.formNote}</p> : null}
        </div>
      </div>
    </section>
  );
}
