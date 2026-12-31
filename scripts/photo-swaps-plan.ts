/**
 * Photo swaps seed plan (TTR-6226 for Smiles by Jiveh; the same shape as Alpha's, Capital's and Diamond's): for each built-in page, the site photos its
 * content shows, in order, from the same built-in content the page applies its swaps to (swapped(...) in each page), so TTR OS can seed each page's
 * photoSwaps document with them. Read only; it writes content/photo-swaps-plan.json.
 *   node --experimental-strip-types --no-warnings scripts/photo-swaps-plan.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { fallbackAbout, fallbackAppointment, fallbackDoctor, fallbackHome, fallbackInsurance, fallbackPrivacy } from "../lib/data/pages.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";
import { equestrian, equestrianEs, snowbirds } from "../lib/data/communities.ts";
import { fallbackShared } from "../lib/data/site.ts";
import { photosOn } from "../lib/photo-swaps.ts";

const pages: Record<string, unknown[]> = {
  "/": [fallbackHome, fallbackShared],
  "/who-we-are/": [fallbackAbout],
  "/meet-dr-jiveh/": [fallbackDoctor],
  "/insurance-payment-options/": [fallbackInsurance],
  "/appointment/": [fallbackAppointment],
  "/privacy-policy/": [fallbackPrivacy],
  "/equestrian-dentist-wellington/": [equestrian],
  "/es/dentista-ecuestre-wellington/": [equestrianEs],
  "/dentist-away-from-home/": [snowbirds],
  // a treatment page shows its own content, the shared sections and (on some cosmetic pages) the home page's before and after gallery
  ...Object.fromEntries(fallbackTreatments.map((t) => [`/${t.slug}/`, [t, fallbackShared, ...(["cosmetic-dentistry", "teeth-whitening-treatment", "smile-makeovers"].includes(t.slug) ? [fallbackHome.beforeAfter] : [])]])),
};
const plan: Record<string, { from: string; file: string }[]> = {};
for (const [path, values] of Object.entries(pages)) {
  const photos = photosOn(...values);
  if (photos.length) plan[path] = photos.map((src) => ({ from: src, file: src }));
}
mkdirSync("content", { recursive: true });
writeFileSync("content/photo-swaps-plan.json", JSON.stringify(plan, null, 1) + "\n");
console.log(`${Object.keys(plan).length} pages, ${Object.values(plan).reduce((n, l) => n + l.length, 0)} photos`);
