import type { Metadata } from "next";
import { getHome, getShared, getSiteSettings, getTestimonials, swapped } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { HomeAbout, HomeApproach, HomeBeforeAfter, HomeContact, HomeCtaBand, HomeDoctor, HomeHero, HomeIntro, HomeServices } from "@/components/home/HomeSections";
import { Process } from "@/components/sections/SharedSections";
import { JsonLd, PageJsonLd, SeoSchema } from "@/components/ui/JsonLd";
import { websiteSchema } from "@/lib/schema";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { ReviewsWidget } from "@/components/sections/Reviews";
import { HomeMembership } from "@/components/sections/Membership";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome();
  return pageMetadata(home.seo, "/", home.hero.image);
}

export default async function HomePage() {
  const [home, settings, reviews, shared] = await Promise.all([swapped("/", getHome()), getSiteSettings(), getTestimonials(), swapped("/", getShared())]);
  return (
    <>
      <PageJsonLd path="/" />
      <JsonLd data={websiteSchema(settings)} />
      <SeoSchema seo={home.seo} />
      <HomeHero hero={home.hero} />
      <HomeMembership />
      <HomeIntro intro={home.intro} />
      <HomeAbout about={home.about} />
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
