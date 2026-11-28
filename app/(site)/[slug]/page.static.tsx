/*
 * Static export (SiteGround): only the pages known at build time exist.
 * Vercel builds use page.vercel.tsx instead (next.config.ts picks the file).
 */
export { default, generateMetadata, generateStaticParams } from "./slug-page";
export const dynamicParams = false;
