#!/usr/bin/env node
/*
 * TTR-4016 / TTR-4036 (Kia, Dec 9): a photo must never cut a face, and must never be so large it fills the screen.
 * Renders every page of the live sitemap on staging at 375x812, 390x844, 1440x900 and 1920x1080, scrolls to the bottom
 * so lazy photos load, and for every visible photo works out which part of it shows (object-fit, object-position and
 * every clipping parent). Two rules:
 *  1. People photos (lib/data/people-photos.json): the photo's keep box (every face with hair and chin, set by eye;
 *     the whole photo when it has none) must be fully visible. Cropping background outside the box is fine.
 *  2. No photo taller than 70% of the screen (--tall=0.7), measured on the img element cut to what shows, after load
 *     plus 2 seconds. The full-screen home banner (data-full-bleed): no taller than 85%.
 * The before and after slider shows halves of one pair file by design: its height counts, its crop doesn't.
 * Not checked: the Google reviews widget, the header, footer and nav.
 *
 * Usage: node scripts/check-photo-crops.mjs [--staging=https://...] [--only=/a/,/b/] [--widths=375,390,1440,1920] [--preview]
 *        (--preview: in preview/draft mode; needs PREVIEW_LINK or PREVIEW_SECRET, see scripts/preview-mode.mjs)
 *        npm run check:photo-crops
 */
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { normalise } from "./image-names.mjs";
import { enablePreview, skipWithoutPreview } from "./preview-mode.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? true] : [a, true];
  }),
);
const LIVE = String(args.live || process.env.LIVE_URL || "https://smilesbyjiveh.com").replace(/\/$/, "");
const STAGING = String(args.staging || process.env.STAGING_URL || "https://smiles-by-jiveh-git-claude-redesign-staging-ttr15.vercel.app").replace(/\/$/, "");
const WIDTHS = String(args.widths || "375,390,1440,1920").split(",").map(Number);
// Keep boxes: the part of each people photo that must stay visible (faces), or null for the whole photo.
const KEEP = JSON.parse(readFileSync(new URL("../lib/data/people-photos.json", import.meta.url), "utf8")).people;
const VIEWPORT_H = { 375: 812, 390: 844, 1440: 900, 1920: 1080 };
const TALL = Number(args.tall || 0.7);

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright");
  } catch {
    return createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
  }
}

async function paths() {
  if (args.only) return String(args.only).split(",");
  const xml = await (await fetch(`${LIVE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

/** In the page: every visible photo with the share of it cut off on each side. */
function measure() {
  const pos = (v, free) => (v.endsWith("%") ? (parseFloat(v) / 100) * free : parseFloat(v) || 0);
  const out = [];
  for (const img of document.querySelectorAll("img")) {
    if (img.closest("[data-live-images-ignore], [class*='elfsight'], [class*='eapps-'], header, footer, nav")) continue;
    // The before and after slider shows halves of one pair file by design: its height counts, its crop doesn't.
    const inSlider = !!img.closest("[data-image-group]");
    const fullBleed = !!img.closest("[data-full-bleed]");
    const r = img.getBoundingClientRect();
    if (!r.width || !r.height || !img.naturalWidth) continue;
    const cs = getComputedStyle(img);
    if (cs.visibility === "hidden" || Number(cs.opacity) === 0) continue;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const fit = cs.objectFit;
    let dw = r.width;
    let dh = r.height;
    if (fit === "cover" || fit === "contain" || fit === "scale-down") {
      const s = fit === "cover" ? Math.max(r.width / nw, r.height / nh) : Math.min(r.width / nw, r.height / nh, fit === "scale-down" ? 1 : Infinity);
      dw = nw * s;
      dh = nh * s;
    } else if (fit === "none") {
      dw = nw;
      dh = nh;
    }
    const [px = "50%", py = "50%"] = cs.objectPosition.split(" ");
    const dl = r.left + pos(px, r.width - dw);
    const dt = r.top + pos(py, r.height - dh);
    // The visible area: the image box, cut by every parent that clips.
    let vl = r.left, vt = r.top, vr = r.right, vb = r.bottom;
    for (let el = img.parentElement; el && el !== document.documentElement; el = el.parentElement) {
      const s = getComputedStyle(el);
      // A scrolling row (a carousel) shows the rest of its photos as you scroll: that is not a crop.
      const clipX = s.overflowX === "hidden" || s.overflowX === "clip";
      const clipY = s.overflowY === "hidden" || s.overflowY === "clip";
      if (!clipX && !clipY) continue;
      const b = el.getBoundingClientRect();
      if (clipX) { vl = Math.max(vl, b.left); vr = Math.min(vr, b.right); }
      if (clipY) { vt = Math.max(vt, b.top); vb = Math.min(vb, b.bottom); }
    }
    const cut = {
      left: Math.max(0, vl - dl) / dw,
      right: Math.max(0, dl + dw - vr) / dw,
      top: Math.max(0, vt - dt) / dh,
      bottom: Math.max(0, dt + dh - vb) / dh,
    };
    // What part of the photo shows, as fractions of the photo: [left, top, right, bottom].
    const seen = [Math.max(0, (vl - dl) / dw), Math.max(0, (vt - dt) / dh), Math.min(1, (vr - dl) / dw), Math.min(1, (vb - dt) / dh)];
    out.push({ src: img.currentSrc || img.src, cut, seen, shownHeight: Math.max(0, vb - vt), inSlider, fullBleed, top: Math.round(r.top + scrollY), label: img.closest("section")?.getAttribute("aria-label") || "" });
  }
  return out;
}

async function main() {
  if (args.preview && skipWithoutPreview("the crop check")) return;
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const list = await paths();
  const flags = [];
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: VIEWPORT_H[w] ?? (w < 800 ? 812 : 900) } });
    if (args.preview) await enablePreview(ctx, STAGING);
    let next = 0;
    await Promise.all(
      Array.from({ length: Number(args.concurrency || 5) }, async () => {
        const page = await ctx.newPage();
        while (next < list.length) {
          const path = list[next++];
          await page.goto(STAGING + path, { waitUntil: "load", timeout: 60000 }).catch(() => {});
          // As a reviewer sees it: after load and 2 seconds (fonts, client components, late layout).
          await page.waitForTimeout(2000);
          for (let i = 0; i < 80; i++) {
            const done = await page.evaluate(() => (window.scrollBy(0, 700), window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2));
            await page.waitForTimeout(50);
            if (done) break;
          }
          await page.waitForTimeout(300);
          await page.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))), new Promise((r) => setTimeout(r, 4000))]));
          for (const m of await page.evaluate(measure)) {
            const name = normalise(m.src);
            const where = `(section "${m.section ?? m.label}", y=${m.top})`;
            // Rule 1: no face cut. A people photo's keep box (or the whole photo when it has none) must be fully visible.
            if (name in KEEP && !m.inSlider) {
              const k = KEEP[name] ?? [0, 0, 1, 1];
              // 2% of the photo: frames round to whole pixels and the white border overlaps by a pixel or two.
              const tol = 0.02;
              const miss = [k[0] < m.seen[0] - tol && "left", k[1] < m.seen[1] - tol && "top", k[2] > m.seen[2] + tol && "right", k[3] > m.seen[3] + tol && "bottom"].filter(Boolean);
              if (miss.length) flags.push({ path, width: w, name, rule: `keep box cut at the ${miss.join(", ")} (shows ${m.seen.map((v) => v.toFixed(2)).join(",")}, keep ${k.join(",")})`, where });
            }
            // Rule 2: no photo taller than 70% of the screen; the full-screen home banner no more than 85%. Measured on the
            // img element itself, cut to what its clipping parents let show (not on its frame).
            const share = m.fullBleed ? 0.85 : TALL;
            const limit = share * (VIEWPORT_H[w] ?? 900);
            if (m.shownHeight > limit + 1) flags.push({ path, width: w, name, rule: `${Math.round(m.shownHeight)}px tall, over ${Math.round(limit)}px (${Math.round(share * 100)}% of the screen)`, where });
          }
        }
        await page.close();
      }),
    );
    await ctx.close();
  }
  await browser.close();
  flags.sort((a, b) => a.path.localeCompare(b.path) || a.width - b.width);
  for (const f of flags) console.log(`PHOTO  ${f.path} @${f.width}  ${f.name}  ${f.rule}  ${f.where}`);
  const pages = new Set(flags.map((f) => f.path));
  console.log(`\n${list.length - pages.size}/${list.length} pages: no face cut and no photo taller than ${TALL * 100}% of the screen, at ${WIDTHS.join(", ")}.`);
  if (flags.length) process.exitCode = 1;
}

await main();
