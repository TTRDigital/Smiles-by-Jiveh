import Image from "next/image";
import Link from "next/link";
import { preconnect } from "react-dom";
import { ArrowDown, ArrowUp, ArrowUpRight, Mail, Phone } from "lucide-react";
import type { HomeContent, SharedSections, SiteSettings } from "@/lib/types";
import { richLength } from "@/lib/rich";
import { ContactForm } from "@/components/forms/ContactForm";
import { GhlFormEmbed } from "@/components/forms/GhlFormEmbed";
import { Button } from "@/components/ui/Button";
import { CountUp } from "@/components/ui/CountUp";
import { Display } from "@/components/ui/Display";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { ReadMore } from "@/components/ui/ReadMore";
import { RichText } from "@/components/ui/RichText";
import { SnapRow } from "@/components/ui/SnapRow";
import { StackCards } from "@/components/ui/StackCards";
import { heroVideoFiles } from "@/lib/data/images";
import { Slider } from "@/components/ui/Slider";
import { HeroVideo } from "@/components/home/HeroVideo";

/* Home rhythm: film banner -> philosophy + stacking cards -> story with its photo -> numbers band -> services gallery ->
   Dr. Jiveh -> why choose -> before & after -> reviews -> stacking process -> contact -> closing call.
   Images sit exactly where the live site has them: banner (hero), story (consultation), services (5), Dr. Jiveh,
   before & after (4), closing call (its banner photo). */

/** A second banner button that repeats the first one's link ("Learn More" -> /appointment/ in the old content) goes to Who We Are instead. */
const heroHref = (ctas: HomeContent["hero"]["ctas"], i: number) =>
  i > 0 && ctas.slice(0, i).some((c) => c.href === ctas[i].href) ? "/who-we-are/" : ctas[i].href;

/** The banner heading as two lines (the last sentence is the italic accent). Real text with real spaces. */
function HeroLines({ text }: { text: string }) {
  const parts = text.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  const accent = parts.length > 1 ? parts.pop()! : "";
  return (
    <>
      <span className="block overflow-hidden pb-[0.08em]">
        <span className="line-in">{parts.join(" ")}</span>
      </span>{" "}
      {accent ? (
        <span className="block overflow-hidden pb-[0.12em]">
          <em className="line-in" style={{ "--d": "120ms" } as React.CSSProperties}>
            {accent}
          </em>
        </span>
      ) : null}
    </>
  );
}

/**
 * Full-screen film banner. The real banner photo (the live site's) is the poster; the film plays over it once it is
 * actually playing. A deep-teal scrim sits under the type at every width, so the headline and both buttons are solid
 * and readable from the first paint (the lines only slide into place; they are never transparent).
 */
export function HomeHero({ hero }: { hero: HomeContent["hero"] }) {
  preconnect("https://www.youtube-nocookie.com");
  preconnect("https://i.ytimg.com");
  return (
    <section className="on-dark relative isolate flex h-[calc(100svh-68px)] min-h-[540px] items-end overflow-hidden bg-spruce text-ivory lg:h-[calc(100svh-122px)] lg:max-h-[960px]">
      <div className="drift absolute inset-0 -z-20">
        <Image src={hero.image.src} alt={hero.image.alt ?? ""} fill priority fetchPriority="high" sizes="(orientation: portrait) 180vh, 110vw" className="object-cover object-[50%_35%]" />
      </div>
      <div className="absolute inset-0 -z-10">
        <HeroVideo url={hero.videoUrl} files={heroVideoFiles} />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(47_68_73/0.95)_0%,rgb(55_78_83/0.9)_52%,rgb(55_78_83/0.45)_78%,rgb(55_78_83/0.2)_100%)] md:bg-[linear-gradient(to_right,rgb(47_68_73/0.93)_0%,rgb(55_78_83/0.86)_42%,rgb(55_78_83/0.4)_66%,rgb(55_78_83/0.08)_88%),linear-gradient(to_top,rgb(47_68_73/0.6)_0%,rgb(47_68_73/0)_45%)]"
      />
      <div className="container-x relative pb-24 md:pb-24 lg:pb-20">
        <div className="max-w-[720px]">
          <h1 className="text-[clamp(38px,min(8.6vw,7.4vh),84px)] font-light leading-[1.02] tracking-[-0.015em] text-ivory">
            <HeroLines text={hero.heading} />
          </h1>
          <span aria-hidden="true" className="mt-6 block h-px w-20 bg-sand md:mt-8" />
          <p className="mt-5 max-w-[520px] text-[15px] leading-[1.7] text-ivory md:mt-6 md:text-[17px]">{hero.text}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3 md:mt-9">
            {hero.ctas.map((c, i) =>
              i === 0 ? (
                <Button key={c.label} href={heroHref(hero.ctas, i)} variant="white" bold className="w-full sm:w-auto sm:min-w-[240px]">
                  {c.label}
                </Button>
              ) : (
                <Link
                  key={c.label}
                  href={heroHref(hero.ctas, i)}
                  className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-ivory/70 px-6 text-[12px] font-bold uppercase tracking-[0.16em] text-ivory transition-colors hover:bg-ivory/10"
                >
                  {c.label}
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
        className="absolute bottom-7 right-[max(20px,calc((100vw-1296px)/2))] hidden min-h-11 flex-col items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-ivory lg:flex"
      >
        <span aria-hidden="true">Scroll</span>
        <span aria-hidden="true" className="relative block h-10 w-px overflow-hidden bg-ivory/25">
          <span className="cue-line absolute inset-0 bg-ivory" />
        </span>
      </a>
    </section>
  );
}

/* The three pillar cards: ivory, deep teal and light teal, so the stack reads as layers. */
const pillarTones = [
  { card: "bg-paper text-ink", num: "text-teal", icon: "bg-teal text-ivory", title: "text-heading", text: "text-body" },
  { card: "on-dark teal-base text-ivory", num: "text-sand", icon: "bg-ivory text-teal", title: "text-ivory", text: "text-ivory" },
  { card: "bg-[linear-gradient(160deg,#8fb1b8,#81a5ac)] text-ink", num: "text-heading", icon: "bg-ivory text-teal", title: "text-heading", text: "text-ink" },
];

/** Philosophy statement, then the three pillars as stacking cards (they pile up as you scroll). */
export function HomeIntro({ intro }: { intro: HomeContent["intro"] }) {
  return (
    <section id="intro" className="scroll-mt-20 py-24 md:py-32">
      <div className="container-x">
        <div className="mx-auto max-w-[940px] text-center" data-reveal="up">
          <Pill centered>{intro.eyebrow}</Pill>
          <Display text={intro.heading} className="mt-7 text-[32px] leading-[1.14] md:text-[52px] md:leading-[1.1]" />
        </div>
        <StackCards label={intro.eyebrow || intro.heading} className="mx-auto mt-14 max-w-[1080px] md:mt-20">
          {intro.cards.map((c, i) => {
            const t = pillarTones[i % pillarTones.length];
            return (
              <div
                key={c.title}
                className={`grid gap-8 rounded-[var(--radius-panel)] p-8 shadow-[0_40px_80px_-46px_rgb(36_56_61/0.65)] ring-1 ring-black/5 md:min-h-[300px] md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-14 md:p-14 ${t.card}`}
              >
                <div className="flex items-center gap-6 md:flex-col md:items-start">
                  <span aria-hidden="true" className={`font-display text-[64px] font-light leading-none md:text-[104px] ${t.num} before:content-[attr(data-n)]`} data-n={String(i + 1).padStart(2, "0")} />
                  <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${t.icon}`}>
                    <Icon name={c.icon} className="h-6 w-6" strokeWidth={1.5} />
                  </span>
                </div>
                <div>
                  <h3 className={`text-[28px] leading-[1.15] md:text-[42px] ${t.title}`}>{c.title}</h3>
                  <p className={`mt-4 max-w-[560px] text-[15px] leading-[1.75] md:text-[17px] ${t.text}`}>{c.text}</p>
                </div>
              </div>
            );
          })}
        </StackCards>
      </div>
    </section>
  );
}

/** The practice story with its photo (the consultation photo, as on the live site), the photo drifting gently. */
export function HomeAbout({ about }: { about: HomeContent["about"] }) {
  return (
    <section className="pb-24 md:pb-32">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20">
        <div data-reveal="up" className="photo-frame parallax relative aspect-[5/4] overflow-hidden rounded-[var(--radius-panel)]">
          <Image src={about.image.src} alt={about.image.alt || about.heading} fill sizes="(min-width: 1340px) 820px, (min-width: 1024px) 62vw, 110vw" className="object-cover object-[50%_30%]" />
        </div>
        <div data-reveal="up" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
          <span aria-hidden="true" className="mb-7 block h-px w-14 bg-sand" />
          <Display text={about.heading} className="text-[32px] leading-[1.12] md:text-[46px]" />
          <ReadMore fold={richLength(about.text) > 420} height={190} className="mt-7">
            <RichText value={about.text} className="text-[15px] leading-[1.85] md:text-[16.5px]" />
          </ReadMore>
          {about.cta ? (
            <div className="mt-9">
              <Button href={about.cta.href}>{about.cta.label}</Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Numbers band: full-bleed deep teal, very large counting numerals. */
export function HomeStats({ stats }: { stats: { value: string; label: string }[] }) {
  if (!stats.length) return null;
  return (
    <section aria-label="Smiles By Jiveh in numbers" className="on-dark teal-base relative overflow-hidden py-20 text-ivory md:py-28">
      <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgb(143_177_184/0.35),transparent_65%)]" />
      <ul className="container-x relative grid divide-y divide-ivory/20 md:grid-cols-3 md:divide-x md:divide-y-0">
        {stats.map((s, i) => (
          <li key={s.label} data-reveal="up" style={{ "--reveal-delay": `${i * 140}ms` } as React.CSSProperties} className="py-8 text-center md:px-4 md:py-4 lg:px-8">
            <p className="whitespace-nowrap font-display text-[76px] font-light leading-none tracking-[-0.02em] text-ivory md:text-[clamp(52px,7.2vw,104px)]">
              <CountUp value={s.value} />
            </p>
            <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.24em] text-ivory">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Services as a gallery of tall photo cards; title and a short description under each photo; arrows under the row. */
export function HomeServices({ services }: { services: HomeContent["services"] }) {
  return (
    <section className="py-24 md:py-32">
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

/** Dr. Jiveh: the portrait beside the text from 768px, the whole portrait shown (head room kept, never cropped). */
export function HomeDoctor({ doctor }: { doctor: HomeContent["doctor"] }) {
  return (
    <section className="py-12 md:py-20">
      <div className="container-x">
        <div className="grid items-start gap-10 rounded-[var(--radius-panel)] bg-mist p-5 sm:p-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:p-10 lg:gap-20 lg:p-14">
          <div data-reveal="left" className="w-full max-w-[460px] justify-self-center md:max-w-none md:self-stretch">
            {/* The portrait is a cut-out on white: shown whole (contain) on an ivory-to-teal panel, in a white border. */}
            <div className="photo-frame relative aspect-[1121/1403] overflow-hidden rounded-[var(--radius-panel)] md:sticky md:top-28 bg-[linear-gradient(180deg,#f5f2e9_0%,#d3e0e0_100%)] [&_img]:mix-blend-multiply">
              <Image src={doctor.image.src} alt={doctor.image.alt || doctor.heading} fill sizes="(min-width: 1340px) 480px, (min-width: 768px) 40vw, 100vw" className="object-contain object-bottom" />
            </div>
          </div>
          <div data-reveal="up">
            <Pill>{doctor.eyebrow}</Pill>
            <Display text={doctor.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[40px] lg:text-[46px]" />
            <ReadMore fold={richLength(doctor.text) > 380} height={165} className="mt-6">
              <RichText value={doctor.text} className="text-[15px] leading-[1.85] md:text-base" />
            </ReadMore>
            <ul className="mt-8 border-t border-teal/20">
              {doctor.highlights.map((h, i) => (
                <li key={h} className="flex gap-5 border-b border-teal/20 py-4 text-[14.5px] leading-[1.65] text-body">
                  <span aria-hidden="true" className="font-display text-[20px] italic leading-none text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                  {h}
                </li>
              ))}
            </ul>
            {doctor.cta ? (
              <div className="mt-9">
                <Button href={doctor.cta.href}>{doctor.cta.label}</Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Why Choose Smiles By Jiveh: icon cards on the light teal gradient (a grid; a snap row with arrows on phones). */
export function HomeApproach({ data }: { data: SharedSections["whyChooseUs"] }) {
  if (!data.cards.length) return null;
  return (
    <section aria-label={data.heading} className="band-teal py-24 md:py-32">
      <div className="container-x">
        <div className="mx-auto max-w-[820px] text-center" data-reveal="up">
          {data.eyebrow ? <p className="pill centered text-ink! before:bg-ink/40! after:bg-ink/40!">{data.eyebrow}</p> : null}
          <Display text={data.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[50px]" statementClassName="md:text-[46px]!" />
          {data.text ? <p className="mx-auto mt-6 max-w-[680px] text-[15px] leading-[1.8] text-ink md:text-base">{data.text}</p> : null}
        </div>
        <div className="mt-12 md:mt-16" data-reveal="up">
          <SnapRow label={data.heading} grid="md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
            {data.cards.map((c, i) => (
              <div key={c.title} className="group flex h-full flex-col rounded-[var(--radius-card)] bg-ivory p-7 shadow-[0_30px_60px_-42px_rgb(36_56_61/0.7)] transition-transform duration-500 hover:-translate-y-1 md:p-9">
                <div className="flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal text-ivory transition-transform duration-500 group-hover:scale-110">
                    <Icon name={c.icon} className="h-6 w-6" strokeWidth={1.5} />
                  </span>
                  <span aria-hidden="true" className="font-display text-[22px] italic text-teal before:content-[attr(data-n)]" data-n={String(i + 1).padStart(2, "0")} />
                </div>
                <h3 className="mt-7 text-[24px] leading-[1.2] md:text-[26px]">{c.title}</h3>
                <p className="mt-3 text-[14.5px] leading-[1.75] text-body">{c.text}</p>
              </div>
            ))}
          </SnapRow>
        </div>
      </div>
    </section>
  );
}

/**
 * Before and after carousel. Each photo is a pair (before on top, after below); a divider band across the seam labels
 * both halves, and also covers the watermark that sat on one patient's lip.
 */
export function HomeBeforeAfter({ data }: { data: HomeContent["beforeAfter"] }) {
  return (
    <section className="bg-mist py-24 md:py-32">
      <div className="container-x">
        <div className="text-center" data-reveal="up">
          <Pill centered>{data.eyebrow}</Pill>
          <Display text={data.heading} className="mt-6 text-[36px] leading-[1.1] md:text-[56px]" statementClassName="md:text-[50px]!" />
        </div>
        <div data-reveal="up" className="mt-12 md:mt-16">
          <Slider label={data.heading} slide="basis-[76%] sm:basis-[calc(50%-12px)] lg:basis-[calc(30%-16px)]" gap="gap-5 md:gap-6" arrows="below">
            {data.images.map((img) => (
              <figure key={img.src} className="photo-frame relative aspect-[1080/1350] overflow-hidden rounded-[var(--radius-card)]">
                <Image src={img.src} alt={img.alt || data.heading} fill sizes="(min-width: 1340px) 380px, (min-width: 1024px) 30vw, (min-width: 640px) 50vw, 80vw" className="object-cover" />
                <figcaption className="absolute inset-x-0 top-[40.5%] flex h-[11.5%] items-center justify-between bg-ivory/95 px-4 text-[12px] font-bold uppercase tracking-[0.18em] text-teal shadow-[0_8px_20px_-12px_rgb(0_0_0/0.4)] md:px-5 md:text-[12px]">
                  <span className="flex items-center gap-1.5">
                    <ArrowUp className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    Before
                  </span>
                  <span className="flex items-center gap-1.5">
                    After
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  </span>
                </figcaption>
              </figure>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}

/** Closing call to action on deep teal, beside its banner photo (the live site's), framed on the smile. */
export function HomeCtaBand({ band }: { band: HomeContent["ctaBand"] }) {
  return (
    <section className="py-12 md:py-20">
      <div className="container-x">
        <div className="on-dark teal-base relative isolate overflow-hidden rounded-[var(--radius-panel)] text-ivory">
          {band.image ? (
            // The live site's closing banner: the photo sits behind the text, as on smilesbyjiveh.com.
            <div aria-hidden="true" className="parallax relative aspect-[16/9] overflow-hidden md:absolute md:inset-0 md:-z-10 md:aspect-auto">
              <Image src={band.image.src} alt="" fill sizes="(min-width: 1340px) 1240px, 100vw" className="object-cover object-[60%_8%]" />
              <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgb(79_109_115)_100%)] md:bg-[linear-gradient(90deg,rgb(79_109_115/0.97)_0%,rgb(79_109_115/0.9)_45%,rgb(79_109_115/0.35)_80%,rgb(79_109_115/0.15)_100%)]" />
            </div>
          ) : null}
          <div className="flex max-w-[640px] flex-col items-start justify-center px-6 pb-12 pt-8 md:min-h-[480px] md:px-12 md:py-16 lg:px-16" data-reveal="up">
            <Display text={band.heading} className="text-[30px] leading-[1.12] md:text-[40px] lg:text-[48px] lg:leading-[1.08]" />
            {band.text ? <p className="mt-5 max-w-[520px] text-[15px] leading-[1.8] text-ivory md:mt-6 md:text-[16px]">{band.text}</p> : null}
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-4">
              {band.ctas.map((c, i) => (
                <Button key={c.label} href={c.href} variant={i ? "light" : "white"} arrow={!i} bold className="w-full sm:w-auto">
                  {c.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Contact: the story and direct lines, and the GoHighLevel form (kept under 640px wide, where it is one exact height). */
export function HomeContact({ contact, settings }: { contact: HomeContent["contact"]; settings: SiteSettings }) {
  const ghl = contact.ghlFormId && contact.ghlFormId.toLowerCase() !== "off" ? contact.ghlFormId.trim() : "";
  return (
    <section id="contact" aria-label={contact.heading} className="py-24 md:py-32">
      <div className="container-x grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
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
        <div data-reveal="up" style={{ "--reveal-delay": "120ms" } as React.CSSProperties} className="mx-auto w-full max-w-[656px] lg:mx-0">
          {/* GoHighLevel draws its own white card; ours only rounds and clips it, in a white border. */}
          <div className="photo-frame overflow-hidden rounded-[var(--radius-card)] bg-white text-ink">
            {ghl ? (
              <GhlFormEmbed formId={ghl} height={859} />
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
