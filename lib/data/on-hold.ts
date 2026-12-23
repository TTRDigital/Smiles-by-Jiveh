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
  reconstructivePortraits: true,
  /** Average Google rating and number of five-star reviews on Who We Are (specialties.stats in lib/data/pages.ts, or Who We Are in /cms). */
  reviewNumbers: true,
};

/** The Wedding Smile page: while the packages are on hold, its address opens Cosmetic Dentistry. */
export const WEDDING_SLUG = "wedding-smile-package";
export const WEDDING_ON_HOLD_PATH = "/cosmetic-dentistry/";
