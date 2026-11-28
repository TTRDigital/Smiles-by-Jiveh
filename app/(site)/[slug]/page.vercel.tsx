/*
 * Vercel builds only (*.vercel.tsx): the same page as the static export, but
 * an address that was not prerendered is rendered when it is first asked for.
 * So a new page (Sanity type "page") opens without a rebuild: its draft from a
 * signed /api/preview link, and the published page after /api/revalidate.
 * An address that is neither a treatment nor a page still answers 404.
 */
export { default, generateMetadata, generateStaticParams } from "./slug-page";
export const dynamicParams = true;
