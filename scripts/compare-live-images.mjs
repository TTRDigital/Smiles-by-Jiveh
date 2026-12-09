#!/usr/bin/env node
/*
 * TTR-4016, Kia's rule (Dec 9): NO image may appear on the new site unless it already exists somewhere on the live
 * site (smilesbyjiveh.com). Reusing a live image on another page is fine. No new, stock, generated or edited images.
 *
 * 1. Renders every page in the LIVE sitemap at 1440 wide, scrolls to the bottom so lazy images load, and collects
 *    the live site's whole image set (img, video poster, SVG image, CSS background images; header and footer too).
 * 2. Renders every page in the live sitemap and in the staging sitemap on staging the same way.
 * 3. Fails if ANY image on ANY staging page is not in the live set,
 * 4. or if any page shows the same photo more than once (Ben, Dec 9). The logo and the reviews widget don't count;
 *    a before and after slider (data-image-group) counts once, though it draws its photo as two halves and a thumbnail.
 *
 * Identity: the file, past our image pipeline and Next/Image/Sanity URL params
 *   /_img/images/treatments/teeth-whitening-640.webp   -> treatments/teeth-whitening
 *   /_next/image?url=%2Fimages%2Fteam%2Fx.jpg&w=1080    -> team/x
 *   https://cdn.sanity.io/images/p/d/<hash>-1536x1024.webp?w=640 -> the asset's originalFilename (the seed writes
 *     the local path there), else sanity:<hash>
 * When a staging file's name is not on live, its pixels are compared with every live image (a 64-bit difference
 * hash of a small greyscale copy), so a live photo under another name still counts as live.
 * Not counted: the Google reviews widget (reviewer photos are Google's), anything marked data-live-images-ignore,
 * and inline data: URIs.
 *
 * Exceptions (should stay empty): scripts/live-images-exceptions.json  { "images": { "team/x": "reason" } }
 *
 * Usage:
 *   node scripts/compare-live-images.mjs [--staging=https://...] [--live=https://smilesbyjiveh.com]
 *        [--only=/a/,/b/] [--json=report.json] [--md=report.md] [--concurrency=6]
 *   npm run check:live-images        (exits 1 when any staging image is not on live)
 * Env: STAGING_URL, LIVE_URL work in place of the flags.
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? true] : [a, true];
  }),
);
const LIVE = String(args.live || process.env.LIVE_URL || "https://smilesbyjiveh.com").replace(/\/$/, "");
const STAGING = String(
  args.staging || process.env.STAGING_URL || "https://smiles-by-jiveh-git-claude-redesign-staging-ttr15.vercel.app",
).replace(/\/$/, "");
const ONLY = args.only ? String(args.only).split(",") : null;
const EXCEPTIONS_FILE = new URL("./live-images-exceptions.json", import.meta.url);
const req = createRequire(import.meta.url);

// Playwright: the project's own copy if it has one, else the machine's global one.
function loadPlaywright() {
  try {
    return req("playwright");
  } catch {
    const globalRoot = execSync("npm root -g").toString().trim();
    return createRequire(globalRoot + "/")("playwright");
  }
}

export function normalise(raw) {
  if (!raw) return null;
  const s = raw.trim().replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
  if (!s || s === "none" || s.startsWith("data:")) return null;
  let u;
  try {
    u = new URL(s, "https://x.invalid");
  } catch {
    return s;
  }
  if (u.pathname.startsWith("/_next/image") && u.searchParams.get("url")) return normalise(u.searchParams.get("url"));
  if (u.hostname === "cdn.sanity.io") {
    const m = u.pathname.match(/\/images\/[^/]+\/[^/]+\/([a-f0-9]+)-\d+x\d+\.\w+/);
    return m ? `sanity:${m[1]}` : u.pathname;
  }
  let p = decodeURIComponent(u.pathname);
  p = p.replace(/^\/_img\//, "/").replace(/^\/images\//, "/").replace(/^\/wp-content\/uploads\/(\d+\/\d+\/)?/, "/");
  p = p.replace(/\.(webp|jpe?g|png|gif|avif|svg|mp4|webm)$/i, "");
  p = p.replace(/-\d{2,4}$/, ""); // our pipeline's width suffix (x-640.webp)
  p = p.replace(/-\d+x\d+$/, ""); // WordPress-style size suffix
  return p.replace(/^\//, "");
}

async function sitemapPaths(base) {
  try {
    const xml = await (await fetch(`${base}/sitemap.xml`)).text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => !p.endsWith(".xml"));
  } catch {
    return [];
  }
}

async function pageImages(page, url) {
  const res = await page.goto(url, { waitUntil: "load", timeout: 60000 }).catch((e) => ({ err: e }));
  if (!res || res.err) return { status: "error", images: [] };
  const status = res.status();
  // Scroll to the bottom in steps so lazy images load, then give them a moment to finish.
  for (let i = 0; i < 80; i++) {
    const done = await page.evaluate(() => {
      window.scrollBy(0, 700);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
    await page.waitForTimeout(60);
    if (done) break;
  }
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
  await page
    .evaluate(() =>
      Promise.race([
        Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))),
        new Promise((r) => setTimeout(r, 5000)),
      ]),
    )
    .catch(() => {});
  const found = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      // Third-party widgets (the Google reviews carousel's reviewer photos) are not the site's images.
      if (el.closest("[data-live-images-ignore], [class*='elfsight'], [class*='eapps-']")) continue;
      const srcs = [];
      if (el.tagName === "IMG") srcs.push(el.currentSrc || el.src);
      else if (el.tagName === "VIDEO") srcs.push(el.poster);
      else if (el.tagName.toLowerCase() === "image") srcs.push(el.href?.baseVal);
      const bg = getComputedStyle(el).backgroundImage;
      if (bg && bg !== "none") for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) srcs.push(m[1]);
      const r = el.getBoundingClientRect();
      // One image shown as one thing: a before and after slider shows one photo as two halves and a thumbnail.
      const group = el.closest("[data-image-group]");
      const groupId = group ? [...document.querySelectorAll("[data-image-group]")].indexOf(group) : -1;
      for (const src of srcs) if (src) out.push({ src: new URL(src, location.href).href, top: Math.round(r.top + window.scrollY), visible: r.width > 0 && r.height > 0, group: groupId });
    }
    return out.sort((a, b) => a.top - b.top);
  });
  return { status, images: found };
}

// Sanity photos: name them by the asset's originalFilename (the seed writes the local path there).
async function sanityNames(hashes) {
  const names = {};
  if (!hashes.length) return names;
  let projectId, dataset;
  try {
    const env = readFileSync(new URL("../sanity/env.ts", import.meta.url), "utf8");
    projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || env.match(/projectId[^"']*["']([a-z0-9]+)["']/)?.[1];
    dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || env.match(/dataset[^"']*["']([a-z0-9_-]+)["']/)?.[1] || "production";
  } catch {}
  if (!projectId) return names;
  const ids = hashes.map((h) => `"${h}"`).join(",");
  const q = encodeURIComponent(`*[_type=="sanity.imageAsset" && assetId in [${ids}]]{assetId, originalFilename}`);
  try {
    const r = await fetch(`https://${projectId}.apicdn.sanity.io/v2024-01-01/data/query/${dataset}?query=${q}`);
    for (const a of (await r.json()).result || []) {
      if (a.originalFilename) names[a.assetId] = normalise("/" + a.originalFilename.replace(/__/g, "/"));
    }
  } catch {}
  return names;
}

// 64-bit difference hash of a 9x8 greyscale copy: the same photo at any size or format hashes (nearly) the same.
async function dhash(url) {
  try {
    const sharp = req("sharp");
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    const px = await sharp(buf).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
    let h = 0n;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) h = (h << 1n) | (px[y * 9 + x] > px[y * 9 + x + 1] ? 1n : 0n);
    return h;
  } catch {
    return null;
  }
}
function hamming(a, b) {
  let x = a ^ b;
  let n = 0;
  while (x) {
    n += Number(x & 1n);
    x >>= 1n;
  }
  return n;
}

async function renderAll(ctx, base, paths, label) {
  const rows = new Array(paths.length);
  let next = 0;
  const worker = async () => {
    while (next < paths.length) {
      const i = next++;
      const page = await ctx.newPage();
      const r = await pageImages(page, base + paths[i]);
      await page.close();
      rows[i] = { path: paths[i], ...r };
      process.stderr.write(`${label} ${paths[i]} ${r.status} (${r.images.length})\n`);
    }
  };
  await Promise.all(Array.from({ length: Number(args.concurrency || 6) }, worker));
  return rows;
}

function orderedUnique(list) {
  const seen = new Set();
  return list.filter((x) => x && !seen.has(x) && seen.add(x));
}

async function main() {
  const exceptions = existsSync(EXCEPTIONS_FILE) ? JSON.parse(readFileSync(EXCEPTIONS_FILE, "utf8")).images || {} : {};
  const livePaths = await sitemapPaths(LIVE);
  const stagingPaths = ONLY || orderedUnique([...livePaths, ...(await sitemapPaths(STAGING))]);
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const live = await renderAll(ctx, LIVE, livePaths, "live");
  const staging = await renderAll(ctx, STAGING, stagingPaths, "staging");
  await browser.close();

  const all = [...live, ...staging].flatMap((r) => r.images.map((i) => normalise(i.src)));
  const names = await sanityNames(orderedUnique(all).filter((n) => n?.startsWith("sanity:")).map((n) => n.slice(7)));
  const name = (src) => {
    const n = normalise(src);
    return n?.startsWith("sanity:") && names[n.slice(7)] ? names[n.slice(7)] : n;
  };

  // The live site's whole image set, with one URL per image for the pixel comparison.
  const liveSet = new Map();
  for (const r of live) for (const i of r.images) if (name(i.src) && !liveSet.has(name(i.src))) liveSet.set(name(i.src), i.src);

  // Staging images whose name is not on live: compare pixels with every live image before calling them new.
  const unknown = new Map();
  for (const r of staging) {
    for (const i of r.images) {
      const n = name(i.src);
      if (n && !liveSet.has(n) && !unknown.has(n)) unknown.set(n, i.src);
    }
  }
  const sameAs = {};
  if (unknown.size) {
    const liveHashes = [];
    for (const [n, src] of liveSet) {
      const h = await dhash(src);
      if (h !== null) liveHashes.push([n, h]);
    }
    for (const [n, src] of unknown) {
      const h = await dhash(src);
      const hit = h === null ? null : liveHashes.find(([, lh]) => hamming(h, lh) <= 6);
      if (hit) sameAs[n] = hit[0];
    }
  }
  const onLive = (n) => liveSet.has(n) || n in sameAs;

  const liveByPath = Object.fromEntries(live.map((r) => [r.path, orderedUnique(r.images.map((i) => name(i.src)))]));
  const report = staging.map((r) => {
    const S = orderedUnique(r.images.map((i) => name(i.src)));
    const notOnLive = S.filter((n) => !onLive(n) && !(n in exceptions));
    const excepted = S.filter((n) => !onLive(n) && n in exceptions);
    // Rule 2 (Ben, Dec 9): no photo appears more than once on the same page (the logo aside). A use is a visible image,
    // or one slider (data-image-group) however many times it draws the photo.
    const uses = {};
    const counted = new Set();
    for (const i of r.images) {
      const n = name(i.src);
      if (!n || !i.visible || /(^|\/)brand\//.test(n)) continue;
      const key = i.group >= 0 ? `${n}#g${i.group}` : `${n}#${i.top}#${uses[n] ?? 0}`;
      if (counted.has(key)) continue;
      counted.add(key);
      uses[n] = (uses[n] ?? 0) + 1;
    }
    const repeats = Object.entries(uses).filter(([, c]) => c > 1).map(([n, c]) => `${n} x${c}`);
    return { path: r.path, status: r.status, live: liveByPath[r.path] ?? null, staging: S, notOnLive, excepted, repeats, ok: r.status === 200 && !notOnLive.length && !repeats.length };
  });
  const bad = report.filter((r) => !r.ok);
  const unusedExceptions = Object.keys(exceptions).filter((n) => onLive(n) || !report.some((r) => r.staging.includes(n)));

  const fmt = (l) => (l && l.length ? l.join(", ") : "(none)");
  const md = [
    `Live site image set: ${liveSet.size} images on ${live.length} pages. Staging pages checked: ${report.length}.`,
    "",
    `| Page | Live page images | Staging page images | Not on live site | Repeated |`,
    `|---|---|---|---|---|`,
    ...report.map((r) => `| ${r.path} | ${r.live ? fmt(r.live) : "(not a live page)"} | ${fmt(r.staging)} | ${r.notOnLive.length ? fmt(r.notOnLive) : "none"} | ${r.repeats.length ? fmt(r.repeats) : "none"} |`),
  ].join("\n");
  if (args.json) writeFileSync(String(args.json), JSON.stringify({ liveSet: [...liveSet.keys()], sameAs, report }, null, 2));
  if (args.md) writeFileSync(String(args.md), md + "\n");

  for (const r of report) {
    if (r.ok) console.log(`ok    ${r.path}  [${fmt(r.staging)}]${r.excepted.length ? `  (exceptions: ${fmt(r.excepted)})` : ""}`);
    else {
      console.log(`FAIL  ${r.path}  status ${r.status}`);
      if (r.notOnLive.length) console.log(`        not on the live site: ${fmt(r.notOnLive)}`);
      if (r.repeats.length) console.log(`        shown more than once: ${fmt(r.repeats)}`);
    }
  }
  for (const [n, l] of Object.entries(sameAs)) console.log(`note  ${n} is the live image ${l} under another name`);
  for (const n of unusedExceptions) console.log(`note  exception ${n} is not needed any more; remove it from scripts/live-images-exceptions.json`);
  console.log(`\n${report.length - bad.length}/${report.length} staging pages use only images from the live site and show no photo twice (${liveSet.size} live images; ${STAGING} vs ${LIVE}).`);
  if (bad.length) process.exitCode = 1;
}

await main();
