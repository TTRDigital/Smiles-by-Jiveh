#!/usr/bin/env node
/*
 * TTR-4016 (Kia, Dec 9): every page on the redesign must use the SAME images as the same page on the
 * live site. This renders every URL in the LIVE sitemap and the same path on staging, at 1440 wide,
 * scrolls to the bottom so lazy images load, and lists the page's images in order (hero first, then
 * the sections), skipping the header, footer and nav (logo, icons).
 *
 * An image is named by its file, past our image pipeline and Next/Image/Sanity URL params:
 *   /_img/images/treatments/teeth-whitening-640.webp   -> treatments/teeth-whitening
 *   /_next/image?url=%2Fimages%2Fteam%2Fx.jpg&w=1080    -> team/x
 *   https://cdn.sanity.io/images/p/d/<hash>-1536x1024.webp?w=640 -> sanity:<hash>
 *     (the seed keeps the local path in the asset's file name, so a Sanity photo is named by
 *      that path when the asset's originalFilename can be read; see sanityNames below)
 *
 * A page fails when its set of images differs from live: an image live has that staging lacks, or
 * an image staging shows that live does not. A different hero is also a failure. Anything inside an element
 * marked data-live-images-ignore (the Google reviews widget) is not counted. Intentional
 * exceptions go in scripts/live-images-allowlist.json:
 *   { "/path/": { "allowExtra": ["team/team-group"], "allowMissing": ["treatments/x"], "reason": "..." } }
 *
 * Usage:
 *   node scripts/compare-live-images.mjs [--staging=https://...] [--live=https://smilesbyjiveh.com]
 *        [--only=/teeth-whitening-treatment/,/dental-cleanings/] [--json=report.json] [--md=report.md] [--concurrency=4]
 *   npm run check:live-images        (same, exits 1 on any mismatch)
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
const ALLOWLIST_FILE = new URL("./live-images-allowlist.json", import.meta.url);

// Playwright: the project's own copy if it has one, else the machine's global one (CI installs it).
function loadPlaywright() {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright");
  } catch {
    const globalRoot = execSync("npm root -g").toString().trim();
    return createRequire(globalRoot + "/")("playwright");
  }
}

export function normalise(raw) {
  if (!raw) return null;
  let s = raw.trim().replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
  if (!s || s.startsWith("data:") || /\.svg(\?|$)/i.test(s)) return null;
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
  p = p.replace(/\.(webp|jpe?g|png|gif|avif|mp4|webm)$/i, "");
  p = p.replace(/-\d{2,4}$/, ""); // our pipeline's width suffix (x-640.webp)
  p = p.replace(/-\d+x\d+$/, ""); // WordPress-style size suffix
  return p.replace(/^\//, "");
}

async function sitemapPaths() {
  const xml = await (await fetch(`${LIVE}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

async function pageImages(page, url) {
  const res = await page.goto(url, { waitUntil: "load", timeout: 60000 }).catch((e) => ({ err: e }));
  if (!res || res.err) return { status: "error", images: [] };
  const status = res.status();
  // Scroll to the bottom in steps so lazy images load, then wait for them to finish.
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
    const els = document.querySelectorAll("img, video, picture source, [style*='background-image']");
    for (const el of els) {
      // Site chrome, and third-party widgets (the Google reviews carousel's avatars): not the page's own photos.
      if (el.closest("header, footer, nav, [role='dialog'], [data-live-images-ignore], [class*='elfsight'], [class*='eapps-']")) continue;
      if (el.tagName === "SOURCE") continue; // the <img> inside the <picture> carries currentSrc
      const r = el.getBoundingClientRect();
      const box = el.tagName === "IMG" ? { w: el.naturalWidth || r.width, h: el.naturalHeight || r.height } : { w: r.width, h: r.height };
      if (box.w && box.w < 48 && box.h < 48) continue; // icons
      let src = "";
      if (el.tagName === "IMG") src = el.currentSrc || el.src;
      else if (el.tagName === "VIDEO") src = el.poster || el.currentSrc || el.querySelector("source")?.src || "";
      else src = getComputedStyle(el).backgroundImage;
      const section = el.closest("main > *, section");
      out.push({ src, top: Math.round(r.top + window.scrollY), section: section ? [...section.parentElement.children].indexOf(section) : -1 });
    }
    return out;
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

function orderedUnique(list) {
  const seen = new Set();
  return list.filter((x) => x && !seen.has(x) && seen.add(x));
}

async function main() {
  const allow = existsSync(ALLOWLIST_FILE) ? JSON.parse(readFileSync(ALLOWLIST_FILE, "utf8")) : {};
  delete allow._note;
  const paths = (ONLY || (await sitemapPaths())).filter((p) => !p.endsWith(".xml"));
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const rows = new Array(paths.length);
  let next = 0;
  // A few pages at a time; each page is rendered on both sites side by side.
  const worker = async () => {
    while (next < paths.length) {
      const i = next++;
      const path = paths[i];
      const pages = await Promise.all([ctx.newPage(), ctx.newPage()]);
      const [live, staging] = await Promise.all([pageImages(pages[0], LIVE + path), pageImages(pages[1], STAGING + path)]);
      await Promise.all(pages.map((p) => p.close()));
      rows[i] = { path, live, staging };
      process.stderr.write(`${path} live ${live.status} (${live.images.length}) staging ${staging.status} (${staging.images.length})\n`);
    }
  };
  await Promise.all(Array.from({ length: Number(args.concurrency || 4) }, worker));
  await browser.close();

  const hashes = orderedUnique(rows.flatMap((r) => [...r.live.images, ...r.staging.images].map((i) => normalise(i.src))))
    .filter((n) => n?.startsWith("sanity:"))
    .map((n) => n.slice(7));
  const names = await sanityNames(hashes);
  const name = (src) => {
    const n = normalise(src);
    return n?.startsWith("sanity:") && names[n.slice(7)] ? names[n.slice(7)] : n;
  };

  const report = rows.map(({ path, live, staging }) => {
    const L = orderedUnique(live.images.map((i) => name(i.src)));
    const S = orderedUnique(staging.images.map((i) => name(i.src)));
    const a = allow[path] || {};
    const missing = L.filter((x) => !S.includes(x) && !(a.allowMissing || []).includes(x));
    const extra = S.filter((x) => !L.includes(x) && !(a.allowExtra || []).includes(x));
    const heroDiffers = L.length > 0 && S[0] !== L[0] && !a.allowHero && !missing.includes(L[0]);
    const orderDiffers = JSON.stringify(L.filter((x) => S.includes(x))) !== JSON.stringify(S.filter((x) => L.includes(x)));
    const ok = live.status === 200 && staging.status === 200 && !missing.length && !extra.length && !heroDiffers;
    return { path, liveStatus: live.status, stagingStatus: staging.status, live: L, staging: S, missing, extra, heroDiffers, orderDiffers, ok };
  });

  const bad = report.filter((r) => !r.ok);
  const fmt = (l) => (l.length ? l.join(", ") : "(none)");
  const md = [
    `| Page | Live images | Staging images | Match |`,
    `|---|---|---|---|`,
    ...report.map((r) => `| ${r.path} | ${fmt(r.live)} | ${fmt(r.staging)} | ${r.ok ? "yes" : "NO"}${r.orderDiffers && r.ok ? " (order differs)" : ""} |`),
  ].join("\n");
  if (args.json) writeFileSync(String(args.json), JSON.stringify(report, null, 2));
  if (args.md) writeFileSync(String(args.md), md + "\n");
  for (const r of report) {
    if (r.ok) {
      console.log(`ok    ${r.path}  [${fmt(r.live)}]${r.orderDiffers ? "  (order differs, same set)" : ""}`);
      continue;
    }
    console.log(`FAIL  ${r.path}  live ${r.liveStatus}, staging ${r.stagingStatus}`);
    console.log(`        live:    ${fmt(r.live)}`);
    console.log(`        staging: ${fmt(r.staging)}`);
    if (r.missing.length) console.log(`        missing on staging: ${fmt(r.missing)}`);
    if (r.extra.length) console.log(`        not on live:        ${fmt(r.extra)}`);
    if (r.heroDiffers) console.log(`        hero differs: live ${r.live[0]}, staging ${r.staging[0] || "(none)"}`);
  }
  console.log(`\n${report.length - bad.length}/${report.length} pages match live (${STAGING} vs ${LIVE}).`);
  if (bad.length) process.exitCode = 1;
}

await main();
