#!/usr/bin/env node
/*
 * TTR-4016 (Dec 9): the client reviews the redesign in preview mode, which reads Sanity DRAFTS, and a draft once
 * crashed a page there (Dental Cleanings, HTTP 500). This turns preview mode on the way the client's private link does
 * (scripts/preview-mode.mjs), loads every page of the live sitemap and of the staging sitemap at 1440 and 375, and
 * fails on any response other than 200, any uncaught page error, and any console error from the site itself
 * (third-party widgets' console noise is listed but doesn't fail).
 *
 * Usage: PREVIEW_LINK=<signed /api/preview link> node scripts/check-preview.mjs [--staging=https://...]
 *        PREVIEW_SECRET=... npm run check:preview
 * Then the image checks in preview mode: add --preview to compare-live-images.mjs and check-photo-crops.mjs.
 */
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { enablePreview } from "./preview-mode.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)(?:=(.*))?$/);
    return m ? [m[1], m[2] ?? true] : [a, true];
  }),
);
const LIVE = String(args.live || process.env.LIVE_URL || "https://smilesbyjiveh.com").replace(/\/$/, "");
const STAGING = String(args.staging || process.env.STAGING_URL || "https://smiles-by-jiveh-git-claude-redesign-staging-ttr15.vercel.app").replace(/\/$/, "");
const WIDTHS = String(args.widths || "1440,375").split(",").map(Number);

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  try {
    return req("playwright");
  } catch {
    return createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
  }
}

async function sitemap(base) {
  try {
    const xml = await (await fetch(`${base}/sitemap.xml`)).text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => !p.endsWith(".xml"));
  } catch {
    return [];
  }
}

async function main() {
  const paths = args.only ? String(args.only).split(",") : [...new Set([...(await sitemap(LIVE)), ...(await sitemap(STAGING))])];
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const own = new URL(STAGING).host;
  const failures = [];
  const noise = [];
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 812 : 900 } });
    await enablePreview(ctx, STAGING);
    let next = 0;
    await Promise.all(
      Array.from({ length: Number(args.concurrency || 4) }, async () => {
        const page = await ctx.newPage();
        let current = "";
        page.on("pageerror", (e) => failures.push(`${current} @${w}: page error: ${String(e.message).slice(0, 200)}`));
        page.on("console", (m) => {
          if (m.type() !== "error") return;
          const from = m.location()?.url || "";
          const text = m.text().slice(0, 200);
          // React's minified errors (#418 hydration, #441, ...) and errors from the site's own scripts fail the check.
          if (!from || from.includes(own) || /Minified React error|Hydration/i.test(text)) failures.push(`${current} @${w}: console error: ${text}`);
          else noise.push(`${current} @${w}: ${new URL(from).host}: ${text}`);
        });
        while (next < paths.length) {
          current = paths[next++];
          const res = await page.goto(STAGING + current, { waitUntil: "load", timeout: 90000 }).catch((e) => ({ status: () => `error ${e.message.slice(0, 80)}` }));
          if (res?.status() !== 200) failures.push(`${current} @${w}: HTTP ${res?.status()}`);
          await page.waitForTimeout(1500); // hydration
        }
        await page.close();
      }),
    );
    await ctx.close();
  }
  await browser.close();
  for (const n of noise) console.log(`note  ${n}`);
  for (const f of failures) console.log(`FAIL  ${f}`);
  const bad = new Set(failures.map((f) => f.split(" @")[0]));
  console.log(`\n${paths.length - bad.size}/${paths.length} pages load in preview mode with HTTP 200 and no errors at ${WIDTHS.join(", ")} (${STAGING}).`);
  if (failures.length) process.exitCode = 1;
}

await main();
