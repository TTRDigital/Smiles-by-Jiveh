/*
 * Parts of the site that are built and stay off until the practice confirms a detail.
 * To put one back, set it to false.
 */
export const onHold: Record<"packages", boolean> = {
  /** Wedding Smile Package and TMJ Relief Package: waiting for their dates (lib/data/packages.ts). */
  packages: true,
};

/** The Wedding Smile page: while the packages are on hold, its address opens Cosmetic Dentistry. */
export const WEDDING_SLUG = "wedding-smile-package";
export const WEDDING_ON_HOLD_PATH = "/cosmetic-dentistry/";
