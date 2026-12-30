import type { Img } from "../types";
import { localPath } from "./focal.ts";
import { images } from "./images.ts";

/**
 * Photos of the live site with the old name "Smiles By Jiveh" printed on them, and this site's own copies, cut so that the print is left out.
 * Sanity is shared with the live site and may still hold the full photos (scripts/seed.ts names them images__home__hero-team.<type>), so
 * lib/sanity/fetch.ts gives the cut copy wherever one of them comes in.
 */
const replaced: Record<string, Img> = {
  "/images/home/hero-team": images.teamFrontDesk,
  "/images/before-after/smile-1": images.compare1,
  "/images/before-after/smile-2": images.compare2,
  "/images/before-after/smile-3": images.compare3,
  "/images/before-after/smile-4": images.compare4,
  "/images/treatments/general-dentistry": images.generalHero,
};

/** The cut copy of a photo with the old name on it, with the photo's own alt text; anything else comes back as it is. */
export function replacePhoto<T extends object>(value: T): T {
  const { src, alt } = value as Partial<Img>;
  if (typeof src !== "string") return value;
  const own = replaced[localPath(src).split("?")[0].replace(/\.\w+$/, "")];
  return own ? { ...value, ...own, alt: alt || own.alt } : value;
}
