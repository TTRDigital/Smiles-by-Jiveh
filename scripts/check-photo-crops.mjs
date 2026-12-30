#!/usr/bin/env node
/*
 * TTR-4016 / TTR-4036 (Kia, Dec 9): a photo must never cut a face, and must never be so large it fills the screen.
 * Renders every page of the live sitemap on staging at 375x812, 390x844, 1440x900 and 1920x1080, scrolls to the bottom
 * so lazy photos load, and for every visible photo works out which part of it shows (object-fit, object-position and
 * every clipping parent). Three rules:
 *  1. People photos (lib/data/people-photos.json): the photo's keep box (every face with hair and chin, set by eye;
 *     the whole photo when it has none) must be fully visible. Cropping background outside the box is fine.
 *  2. No photo taller than 70% of the screen (--tall=0.7), measured on the img element cut to what shows, after load
 *     plus 2 seconds. The full-screen home banner (data-full-bleed): no taller than 85%.
 *  3. No frame around a hero photo ([data-hero-photo], TTR-4036): no border, padding, outline or shadow on its wrapper,
 *     the photo fills the wrapper (object-fit cover), and no light strip over 2px along any edge, or along 30% of one (a
 *     pixel scan of the screenshot). A white strip baked into a photo's file is listed in lib/data/photo-trim.json and kept out of frame.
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
// Photos whose file has a white strip along an edge, pushed out of the frame by FramedPhoto: not part of the keep box.
const TRIM_DATA = JSON.parse(readFileSync(new URL("../lib/data/photo-trim.json", import.meta.url), "utf8"));
const TRIMS = TRIM_DATA.trims;
// Photos that are white or very light at an edge in the picture itself (backdrop, wall, counter): noted, not failed.
const BACKDROPS = new Set(TRIM_DATA.backdrops ?? []);
const notes = new Map();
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

/** Rule 3 for each hero photo ([data-hero-photo]) on the page: styles, fill and a pixel scan of its edges. */
async function heroEdges(page) {
  const out = [];
  const heroes = page.locator("[data-hero-photo]");
  const n = await heroes.count();
  for (let i = 0; i < n; i++) {
    const el = heroes.nth(i);
    if (!(await el.isVisible())) continue;
    const css = await el.evaluate((w) => {
      const s = getComputedStyle(w);
      const img = w.querySelector("img");
      const wr = w.getBoundingClientRect();
      const ir = img?.getBoundingClientRect();
      const bad = [];
      for (const side of ["Top", "Right", "Bottom", "Left"]) {
        if (parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none") bad.push(`border-${side.toLowerCase()} ${s[`border${side}Width`]}`);
        if (parseFloat(s[`padding${side}`]) > 0) bad.push(`padding-${side.toLowerCase()} ${s[`padding${side}`]}`);
      }
      if (s.boxShadow !== "none") bad.push(`box-shadow ${s.boxShadow}`);
      if (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) bad.push(`outline ${s.outlineWidth}`);
      const fills = ir && ir.left <= wr.left + 1 && ir.top <= wr.top + 1 && ir.right >= wr.right - 1 && ir.bottom >= wr.bottom - 1;
      if (!fills) bad.push("the photo does not fill its frame");
      else if (img && getComputedStyle(img).objectFit !== "cover") bad.push(`object-fit ${getComputedStyle(img).objectFit} (not cover)`);
      if (!fills && s.backgroundColor !== "rgba(0, 0, 0, 0)") bad.push(`background ${s.backgroundColor} shows`);
      return { bad, src: img?.currentSrc || img?.src || "" };
    });
    const name = normalise(css.src);
    if (css.bad.length) out.push({ name, rule: `frame style: ${css.bad.join("; ")}` });
    const strips = edgeStrips(await el.screenshot({ animations: "disabled" }));
    const over = Object.entries(await strips).filter(([, px]) => px > 2);
    if (over.length && BACKDROPS.has(name)) notes.set(name, `${name}: light ${over.map(([side, px]) => `${side} ${px}px`).join(", ")} is the photo's own light background`);
    else if (over.length) out.push({ name, rule: `light strip along the ${over.map(([side, px]) => `${side} (${px}px)`).join(", ")}` });
  }
  return out;
}

/**
 * How many pixel rows or columns from each edge are a light strip: a line whose middle 80% (clear of rounded corners)
 * has one unbroken light run (every channel over 225) at least 30% of its length. A frame or a composite's white margin
 * runs along the edge like that, even when it shows on only part of it.
 */
async function edgeStrips(png) {
  const sharp = createRequire(import.meta.url)("sharp");
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const light = (x, y) => {
    const i = (y * W + x) * C;
    return data[i] > 225 && data[i + 1] > 225 && data[i + 2] > 225;
  };
  const run = (count, len, at) => {
    const a = Math.floor(len * 0.1);
    const z = Math.ceil(len * 0.9);
    let k = 0;
    for (; k < Math.min(count, 40); k++) {
      let best = 0;
      let cur = 0;
      for (let j = a; j < z; j++) {
        cur = at(k, j) ? cur + 1 : 0;
        best = Math.max(best, cur);
      }
      if (best < len * 0.3) break;
    }
    return k;
  };
  return {
    top: run(H, W, (k, j) => light(j, k)),
    bottom: run(H, W, (k, j) => light(j, H - 1 - k)),
    left: run(W, H, (k, j) => light(k, j)),
    right: run(W, H, (k, j) => light(W - 1 - k, j)),
  };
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
              const [l, t, r, b] = TRIMS[name] ?? [0, 0, 0, 0];
              const k0 = KEEP[name] ?? [0, 0, 1, 1];
              const k = [Math.max(k0[0], l), Math.max(k0[1], t), Math.min(k0[2], 1 - r), Math.min(k0[3], 1 - b)];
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
          // Rule 3: no frame around a hero photo (TTR-4036). Its wrapper has no border, padding, outline or shadow, the
          // photo fills it, and no light strip over 2px shows along any edge.
          for (const f of await heroEdges(page)) flags.push({ path, width: w, name: f.name, rule: f.rule, where: "(hero photo)" });
        }
        await page.close();
      }),
    );
    await ctx.close();
  }
  await browser.close();
  flags.sort((a, b) => a.path.localeCompare(b.path) || a.width - b.width);
  for (const f of flags) console.log(`PHOTO  ${f.path} @${f.width}  ${f.name}  ${f.rule}  ${f.where}`);
  for (const n of notes.values()) console.log(`NOTE   ${n} (lib/data/photo-trim.json backdrops)`);
  const pages = new Set(flags.map((f) => f.path));
  console.log(`\n${list.length - pages.size}/${list.length} pages: no face cut, no photo taller than ${TALL * 100}% of the screen and no frame or light strip around a hero photo, at ${WIDTHS.join(", ")}.`);
  if (flags.length) process.exitCode = 1;
}

await main();
