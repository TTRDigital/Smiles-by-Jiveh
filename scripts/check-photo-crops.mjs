#!/usr/bin/env node
/*
 * TTR-4016 (Kia, Dec 9): a photo of people must never crop a face. This renders every page of the live sitemap on
 * staging at 375, 390 and 1440 wide, scrolls to the bottom so lazy photos load, and for every visible photo listed in
 * scripts/people-photos.json works out how much of the photo is cut off on each side: by object-fit/object-position
 * in its frame, and by any parent that clips it (overflow hidden/clip, rounded frames). It fails when a people photo
 * loses more than 10% on any side.
 * Not checked: the before and after slider (data-image-group), which shows the before half and the after half of
 * one pair file by design, and its thumbnails; the Google reviews widget. No face detection: the people list says
 * which photos have people, and the crop is measured on the whole photo.
 *
 * Usage: node scripts/check-photo-crops.mjs [--staging=https://...] [--only=/a/,/b/] [--widths=375,390,1440] [--preview]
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
const WIDTHS = String(args.widths || "375,390,1440").split(",").map(Number);
const LIMIT = Number(args.limit || 0.1);
const PEOPLE = new Set(JSON.parse(readFileSync(new URL("./people-photos.json", import.meta.url), "utf8")).people);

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
    if (img.closest("[data-image-group], [data-live-images-ignore], [class*='elfsight'], [class*='eapps-'], header, footer, nav")) continue;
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
    out.push({ src: img.currentSrc || img.src, cut, top: Math.round(r.top + scrollY), label: img.closest("section")?.getAttribute("aria-label") || "" });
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
    const ctx = await browser.newContext({ extraHTTPHeaders: { "x-vercel-skip-toolbar": "1" }, viewport: { width: w, height: w < 800 ? 812 : 900 } });
    if (args.preview) await enablePreview(ctx, STAGING);
    let next = 0;
    await Promise.all(
      Array.from({ length: Number(args.concurrency || 5) }, async () => {
        const page = await ctx.newPage();
        while (next < list.length) {
          const path = list[next++];
          await page.goto(STAGING + path, { waitUntil: "load", timeout: 60000 }).catch(() => {});
          for (let i = 0; i < 80; i++) {
            const done = await page.evaluate(() => (window.scrollBy(0, 700), window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2));
            await page.waitForTimeout(50);
            if (done) break;
          }
          await page.evaluate(() => Promise.race([Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))), new Promise((r) => setTimeout(r, 4000))]));
          for (const m of await page.evaluate(measure)) {
            const name = normalise(m.src);
            if (!PEOPLE.has(name)) continue;
            const worst = Object.entries(m.cut).sort((a, b) => b[1] - a[1])[0];
            if (worst[1] > LIMIT) flags.push({ path, width: w, name, side: worst[0], cut: Math.round(worst[1] * 100), section: m.label, top: m.top });
          }
        }
        await page.close();
      }),
    );
    await ctx.close();
  }
  await browser.close();
  flags.sort((a, b) => a.path.localeCompare(b.path) || a.width - b.width);
  for (const f of flags) console.log(`CROP  ${f.path} @${f.width}  ${f.name}  ${f.cut}% off the ${f.side}  (section "${f.section}", y=${f.top})`);
  const pages = new Set(flags.map((f) => f.path));
  console.log(`\n${list.length - pages.size}/${list.length} pages show every people photo with no more than ${LIMIT * 100}% cut off any side at ${WIDTHS.join(", ")}.`);
  if (flags.length) process.exitCode = 1;
}

await main();
