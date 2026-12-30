import { getShared, getSiteSettings, getTestimonials } from "@/lib/content";
import { ReviewsCard } from "@/components/sections/SharedSections";

/**
 * The service pages' Google reviews section, for the pages built on their own (the practice's review, Dec 18: Google
 * reviews on every page). As on the service pages it sits above the closing call band; on a page without one it is the
 * last section, with room above the footer.
 */
export async function PageReviews({ last = false }: { last?: boolean }) {
  const [shared, settings, reviews] = await Promise.all([getShared(), getSiteSettings(), getTestimonials()]);
  return (
    <div className={last ? "pb-10 md:pb-16" : undefined}>
      <ReviewsCard id="reviews" data={shared.testimonials} settings={settings} reviews={reviews} />
    </div>
  );
}
