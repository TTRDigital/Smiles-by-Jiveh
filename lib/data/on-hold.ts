/*
 * Parts of the site that are built and stay off until the practice confirms a detail.
 * To put one back, set it to false.
 */
export const onHold: Record<"packages" | "reconstructivePortraits" | "reviewNumbers", boolean> = {
  /** Wedding Smile Package and TMJ Relief Package: waiting for their dates (lib/data/packages.ts). */
  packages: true,
  /**
   * The before and after portraits on Reconstructive Dentistry. Their two files are out of public/ meanwhile. Bring them back with:
   * git checkout cbdf1b1 -- public/images/farokh/reconstructive-before-face.webp public/images/farokh/reconstructive-after-face.webp
   */
  reconstructivePortraits: false,
  /** Average Google rating and number of five-star reviews on Who We Are (specialties.stats in lib/data/pages.ts, or Who We Are in /cms), the
   *  "on Google" rating in each service page's banner, and the rating and count beside the reviews. */
  reviewNumbers: true,
};

/**
 * The three KöR photos on Teeth Whitening; the heading and the words above them stay. Their files are out of public/ meanwhile.
 * To put them back, set this to false and bring the files back with: git checkout 792854c -- public/images/kor
 */
export const whiteningKorPhotosOnHold: boolean = false;

/**
 * The before and after close-up on Reconstructive Dentistry. Its file is out of public/ meanwhile.
 * To put it back, set this to false and: git checkout 792854c -- public/images/farokh/reconstructive-before-after.webp
 */
export const reconstructiveCloseUpOnHold: boolean = false;

/**
 * The close-up in the banner of Full Mouth Reconstruction; meanwhile the banner has the model photo of Dental Implants. Its file is out of public/.
 * To put it back, set this to false and: git checkout 792854c -- public/images/farokh/full-mouth-smile.webp
 */
export const fullMouthBannerOnHold: boolean = false;

/**
 * The Spanish Equestrian page (equestrianEs in lib/data/communities.ts): its wording is still to be confirmed.
 * Meanwhile nothing links to it or lists it, and its address opens the English page. To put it back, set this to false.
 */
export const spanishEquestrianOnHold: boolean = true;

/** The Wedding Smile page: while the packages are on hold, its address opens Cosmetic Dentistry (a 301 in vercel.json too: remove those two lines
 *  when the packages come back, and the two for the Spanish page when it does). */
export const WEDDING_SLUG = "wedding-smile-package";
export const WEDDING_ON_HOLD_PATH = "/cosmetic-dentistry/";
