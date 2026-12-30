import type { Metadata } from "next";
import type { Img, Seo } from "@/lib/types";
import { images } from "@/lib/data/images";
import { overrideFor } from "@/lib/seo-overrides";

const SITE_NAME = "Jiveh Aesthetics";

/**
 * One place for title, description, canonical, Open Graph and Twitter tags. Titles name the service and the town ("Service in Royal Palm Beach, FL - Jiveh Aesthetics"), 50 to 60 characters.
 * What seo/overrides.json holds for the page wins over the page's own.
 */
export function pageMetadata(own: Seo, path: string, fallbackImage?: Img): Metadata {
  const override = overrideFor(path);
  const seo = { ...own, title: override.title || own.title, description: override.description || own.description };
  const canonical = override.canonical || path;
  // A page without a photo of its own shares the Jiveh Aesthetics logo (the rebrand, Jan 4, 2027).
  const photo = seo.image ?? fallbackImage ?? images.shareLogo;
  // The home banner's photo is too wide for a link preview: the logo stands in for it.
  const image = photo.src === images.heroVideoPoster.src ? images.shareLogo : photo;
  const og = { url: image.src, width: image.width, height: image.height, alt: image.alt };
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical },
    robots: seo.noIndex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: canonical, title: seo.title, description: seo.description, images: [og] },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [image.src] },
  };
}
