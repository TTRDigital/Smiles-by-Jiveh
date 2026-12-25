import type { Metadata } from "next";
import type { Img, Seo } from "@/lib/types";
import { images } from "@/lib/data/images";

const SITE_NAME = "Jiveh Aesthetics";

/** One place for title, description, canonical, Open Graph and Twitter tags. Titles name the service and the town ("Service in Royal Palm Beach, FL - Jiveh Aesthetics"), 50 to 60 characters. */
export function pageMetadata(seo: Seo, path: string, fallbackImage?: Img): Metadata {
  const own = seo.image ?? fallbackImage ?? images.teamFrontDesk;
  // The home banner's photo is too wide for a link preview: its closer copy (1200 by 630) stands in for it.
  const image = own.src === images.heroVideoPoster.src ? images.teamFrontDesk : own;
  const og = { url: image.src, width: image.width, height: image.height, alt: image.alt };
  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: path },
    robots: seo.noIndex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", url: path, title: seo.title, description: seo.description, images: [og] },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [image.src] },
  };
}
