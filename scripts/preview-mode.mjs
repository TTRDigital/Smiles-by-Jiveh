/*
 * Preview (draft) mode for the page checks, the way the client's private link turns it on: one signed
 * /api/preview link sets Next's draft-mode cookie, and every page then reads Sanity drafts.
 *   PREVIEW_LINK=https://<site>/api/preview?path=/&exp=..&sig=..   a signed link (any path), or
 *   PREVIEW_SECRET=...                                            the site's secret: a 15-minute link to "/" is signed here.
 * Neither is ever printed or written to the repo.
 */
import { createHmac } from "node:crypto";

export function previewLink(base) {
  if (process.env.PREVIEW_LINK) return process.env.PREVIEW_LINK;
  const secret = process.env.PREVIEW_SECRET;
  if (!secret) return null;
  const path = "/";
  const exp = Math.floor(Date.now() / 1000) + 15 * 60;
  const sig = createHmac("sha256", secret).update(`${path}\n${exp}`).digest("hex");
  return `${base}/api/preview?path=${encodeURIComponent(path)}&exp=${exp}&sig=${sig}`;
}

/** Turns draft mode on in a browser context. Throws when the link is refused or sets no draft cookie. */
export async function enablePreview(ctx, base) {
  const link = previewLink(base);
  if (!link) throw new Error("Preview mode needs PREVIEW_LINK (a signed /api/preview link) or PREVIEW_SECRET.");
  const page = await ctx.newPage();
  const res = await page.goto(link, { waitUntil: "load", timeout: 60000 });
  await page.close();
  const cookies = await ctx.cookies();
  if (!cookies.some((c) => c.name === "__prerender_bypass")) throw new Error(`The preview link did not turn draft mode on (HTTP ${res?.status()}).`);
}
