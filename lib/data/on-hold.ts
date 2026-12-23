/*
 * Parts of the site that are built and stay off until the practice confirms a detail.
 * To put one back, set it to false.
 */
export const onHold: Record<"packages" | "korPage" | "korPagePhotos" | "reconstructivePortraits" | "reviewNumbers", boolean> = {
  /** Wedding Smile Package and TMJ Relief Package: waiting for their dates (lib/data/packages.ts). */
  packages: true,
  /**
   * The KöR Whitening page (lib/data/kor.ts, and "kor-whitening" in lib/data/treatments.ts): written, and off until its go-ahead.
   * On, it also gets its place in the menu, the footer and the sitemap, and a link from Teeth Whitening. Add it to public/llms.txt by hand then.
   */
  korPage: true,
  /** The before and after photos at the top of the KöR Whitening page. Off, a short list of facts is in their place. Check their caption (KorWhitening.tsx) before they go back. */
  korPagePhotos: true,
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

/** The KöR Whitening page: while it is on hold, its address opens Teeth Whitening, which has a section about KöR. */
export const KOR_SLUG = "kor-whitening";
export const KOR_ON_HOLD_PATH = "/teeth-whitening-treatment/";

/** The pages that are off right now, each with the page that its address opens meanwhile. */
export const heldPages = new Map<string, string>([
  ...(onHold.packages ? [[WEDDING_SLUG, WEDDING_ON_HOLD_PATH] as const] : []),
  ...(onHold.korPage ? [[KOR_SLUG, KOR_ON_HOLD_PATH] as const] : []),
]);
