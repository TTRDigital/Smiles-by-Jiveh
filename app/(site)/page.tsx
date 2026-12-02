import type { Metadata } from "next";
import { getAbout, getHome, getShared, getSiteSettings, getTestimonials } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { HomeAbout, HomeApproach, HomeBeforeAfter, HomeContact, HomeCtaBand, HomeDoctor, HomeHero, HomeIntro, HomeServices, HomeStats } from "@/components/home/HomeSections";
import { Process } from "@/components/sections/SharedSections";
import { SeoSchema } from "@/components/ui/JsonLd";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { ReviewsWidget } from "@/components/sections/Reviews";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome();
  return pageMetadata(home.seo, "/", home.hero.image);
}

const fmt = (s: { value: number; decimals?: number; suffix?: string }) =>
  `${s.value.toLocaleString("en-US", { minimumFractionDigits: s.decimals ?? 0, maximumFractionDigits: s.decimals ?? 0 })}${s.suffix ?? ""}`;

export default async function HomePage() {
  const [home, settings, reviews, shared, about] = await Promise.all([getHome(), getSiteSettings(), getTestimonials(), getShared(), getAbout()]);
  // Numbers band, in the live site's own words: "10,000+ Smiles Transformed" and the "Average Google Rating" label
  // (Who We Are), and the Why Choose card title "Extensive Experience Since 1997" (shown as its words, then the year).
  // The rating figure is the live Google rating (Site settings; the Google reviews widget shows the same). The site's
  // years-of-experience figures disagree with one another (20+, 27+, over 28), so none is repeated here.
  const [smiles, , ratingStat] = about.specialties.stats;
  const since = shared.whyChooseUs.cards.map((c) => c.title.match(/^(.*\S)\s+(\d{4})$/)).find(Boolean);
  const stats: { value: string; label: string; labelFirst?: boolean }[] = [];
  if (smiles) stats.push({ value: fmt(smiles), label: smiles.label });
  if (since) stats.push({ value: since[2], label: since[1], labelFirst: true });
  if (settings.googleRating && ratingStat) stats.push({ value: settings.googleRating.toFixed(1), label: ratingStat.label });
  return (
    <>
      <SeoSchema seo={home.seo} />
      <HomeHero hero={home.hero} />
      <HomeIntro intro={home.intro} />
      <HomeAbout about={home.about} />
      <HomeStats stats={stats} />
      <HomeServices services={home.services} />
      <HomeDoctor doctor={home.doctor} />
      <HomeApproach data={shared.whyChooseUs} />
      <HomeBeforeAfter data={home.beforeAfter} />
      <section aria-label={home.testimonials.heading} className="py-24 md:py-36">
        <div className="container-x">
          <div className="mx-auto max-w-[760px] text-center" data-reveal="up">
            <Pill centered>{home.testimonials.eyebrow}</Pill>
            <Display text={home.testimonials.heading} className="mt-6 text-[32px] leading-[1.12] md:text-[50px]" />
          </div>
          {/* Google's widget is white: it sits in a white panel so it never floats on the ivory ground. */}
          <div className="mt-12 rounded-[var(--radius-panel)] bg-white p-3 shadow-[0_40px_80px_-60px_rgb(36_56_61/0.5)] sm:p-6 md:mt-14 md:p-10" data-reveal="up">
            <ReviewsWidget
              widgetId={settings.reviewsWidgetId}
              reviews={reviews}
              rating={settings.googleRating}
              count={settings.reviewCount}
              reviewsUrl={settings.reviewsUrl}
              writeReviewUrl={settings.writeReviewUrl}
            />
          </div>
        </div>
      </section>
      <Process data={shared.process} />
      <HomeContact contact={home.contact} settings={settings} />
      <HomeCtaBand band={home.ctaBand} />
    </>
  );
}
