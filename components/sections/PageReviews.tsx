import { getShared, getSiteSettings, getTestimonials } from "@/lib/content";
import { ReviewsCard } from "@/components/sections/SharedSections";

/**
 * The Google reviews section the service pages carry, as the last section of a page (the practice's review, Dec 18:
 * Google reviews at the bottom of every page). The home and service pages already show it in their own place.
 */
export async function PageReviews() {
  const [shared, settings, reviews] = await Promise.all([getShared(), getSiteSettings(), getTestimonials()]);
  return (
    <div className="pb-10 md:pb-16">
      <ReviewsCard id="reviews" data={shared.testimonials} settings={settings} reviews={reviews} />
    </div>
  );
}
