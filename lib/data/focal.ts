/**
 * Face-aware crop positions (generated from the faces in each photo): the object-position that keeps every
 * head, with a margin, inside the crop whenever the frame can hold it. Photos without people are not listed.
 */
const focalPoints: Record<string, string> = {
  "/images/before-after/all-on-x-man": "54% 0%",
  "/images/before-after/all-on-x-woman": "56% 0%",
  "/images/before-after/full-mouth-reconstruction-man": "44% 0%",
  "/images/before-after/portrait-woman": "54% 36%",
  "/images/before-after/smile-makeover-woman": "84% 0%",
  "/images/home/consultation": "67% 4%",
  "/images/home/hero-team": "50% 3%",
  "/images/team/dr-farokh-jiveh": "56% 8%",
  "/images/team/team-collage": "87% 0%",
  "/images/team/team-group": "51% 15%",
  "/images/treatments/all-on-x-patient": "57% 0%",
  "/images/treatments/clear-aligners": "70% 0%",
  "/images/treatments/cosmetic-dentistry": "63% 0%",
  "/images/treatments/dental-bridges": "69% 0%",
  "/images/treatments/dental-cleaning": "56% 23%",
  "/images/treatments/dental-crowns": "12% 0%",
  "/images/treatments/dentures": "51% 0%",
  "/images/treatments/fotona-laser": "59% 41%",
  "/images/treatments/general-dentistry": "51% 6%",
  "/images/treatments/general-dentistry-consultation": "72% 20%",
  "/images/treatments/invisalign": "97% 0%",
  "/images/treatments/porcelain-veneers": "65% 35%",
  "/images/treatments/sedation-dentistry": "29% 72%",
  "/images/treatments/sleep-apnea": "49% 5%",
  "/images/treatments/smile-makeover-shade-guide": "93% 0%",
  "/images/treatments/smiling-man": "65% 0%",
  "/images/treatments/surgical-implant-rehabilitation": "55% 10%",
  "/images/treatments/teeth-whitening": "50% 15%",
  "/images/treatments/tmj-jaw-pain": "44% 6%",
};

/** object-position for a photo, by its path (any size suffix or extension), or undefined for photos without faces. */
export function focal(src: string | undefined): string | undefined {
  if (!src) return undefined;
  const key = src.split("?")[0].replace(/\.(webp|jpe?g|png|avif)$/i, "").replace(/-\d+$/, "");
  return focalPoints[key];
}
