#!/usr/bin/env node
/*
 * TTR-4016 (Dec 9): the client reviews the redesign in preview mode, which reads Sanity DRAFTS, and a draft once
 * crashed a page there (Dental Cleanings, HTTP 500). This turns preview mode on the way the client's private link does
 * (scripts/preview-mode.mjs), loads every page of the live sitemap and of the staging sitemap at 1440 and 375, and
 * fails on any response other than 200, any uncaught page error, and ANY console error (third-party ones too).
 * Without PREVIEW_SECRET (or PREVIEW_LINK) it says so and skips without failing.
 *
 * Usage: PREVIEW_LINK=<signed /api/preview link> node scripts/check-preview.mjs [--staging=https://...]
 *        PREVIEW_SECRET=... npm run check:preview
 * Then the image checks in preview mode: add --preview to compare-live-images.mjs and check-photo-crops.mjs.
 */
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { enablePreview, skipWithoutPreview } from "./preview-mode.mjs";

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
  if (skipWithoutPreview("the page check")) return;
  const paths = args.only ? String(args.only).split(",") : [...new Set([...(await sitemap(LIVE)), ...(await sitemap(STAGING))])];
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const failures = [];
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ extraHTTPHeaders: { "x-vercel-skip-toolbar": "1" }, viewport: { width: w, height: w < 800 ? 812 : 900 } });
    await enablePreview(ctx, STAGING);
    let next = 0;
    await Promise.all(
      Array.from({ length: Number(args.concurrency || 4) }, async () => {
        const page = await ctx.newPage();
        let current = "";
        page.on("pageerror", (e) => failures.push(`${current} @${w}: page error: ${String(e.message).slice(0, 200)}`));
        page.on("console", (m) => {
          if (m.type() !== "error") return;
          // ANY console error fails, the site's own and third parties' alike (Kia: "I shouldn't catch that from you"),
          // except exactly one that isn't the site: Vercel injects its own toolbar script (vercel.live) into every
          // preview deployment, and the site's CSP blocks it. Preview deployments only; never on the live site.
          if (/vercel\.live\/_next-live\/feedback/.test(m.text()) && /Content Security Policy/.test(m.text())) return;
          const from = m.location()?.url || "";
          failures.push(`${current} @${w}: console error${from ? ` (${new URL(from).host})` : ""}: ${m.text().slice(0, 240)}`);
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
  for (const f of failures) console.log(`FAIL  ${f}`);
  const bad = new Set(failures.map((f) => f.split(" @")[0]));
  console.log(`\n${paths.length - bad.size}/${paths.length} pages load in preview mode with HTTP 200 and no errors at ${WIDTHS.join(", ")} (${STAGING}).`);
  if (failures.length) process.exitCode = 1;
}

await main();
