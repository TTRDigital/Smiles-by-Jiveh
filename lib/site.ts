/**
 * Public site URL, used for canonical links, the sitemap, schema and Open
 * Graph. NEXT_PUBLIC_SITE_URL overrides the default.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://smilesbyjiveh.com").replace(/\/$/, "");

/** Page paths get the trailing slash the static export uses (/about-us/); files (/sitemap.xml) do not. */
export const absoluteUrl = (path = "/") => {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl}${p.endsWith("/") || /\.[a-z0-9]+$/i.test(p) ? p : `${p}/`}`;
};

/** The practice's name until January 2027. People still search for it, so the footer and the page data say that both names are one practice. */
export const FORMER_NAME = "Smiles By Jiveh";

/** Shown at the foot of every page, so that the site names the dentist and the license. */
export const LICENSE_LINE = "Dr. Farokh Jiveh, licensed dentist, Florida license DN14120";
