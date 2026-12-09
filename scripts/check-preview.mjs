#!/usr/bin/env node
/*
 * TTR-4016 (Dec 9): the client reviews the redesign in preview mode, which reads Sanity DRAFTS, and a draft once
 * crashed a page there (Dental Cleanings, HTTP 500). This turns preview mode on the way the client's private link does
 * (scripts/preview-mode.mjs), loads every page of the live sitemap and of the staging sitemap at 1440 and 375, and
 * fails on any response other than 200, any uncaught page error, and any console error, third-party scripts on
 * the page included; only errors logged inside the YouTube and Google Maps embeds' own iframes are not counted.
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

/** Third-party embeds that log inside their own iframes (YouTube hero film, Google Maps on Appointment). */
const EMBED_HOSTS = /(^|\.)(youtube-nocookie\.com|youtube\.com|ytimg\.com|googlevideo\.com|gstatic\.com|google\.com|googleapis\.com|ggpht\.com)$/;

/** In the page: the first element that differs between the server's HTML and the live page (scripts and widgets aside). */
function firstDifference(html) {
  const server = new DOMParser().parseFromString(html, "text/html").body;
  const skip = (n) => n.nodeType !== 1 || /^(SCRIPT|STYLE|LINK|NOSCRIPT|IFRAME|TEMPLATE)$/.test(n.tagName) || /elfsight|eapps|ttr-/i.test(n.className + " " + (n.id || "")) || n.hasAttribute("data-ttr-note-bar");
  const kids = (n) => [...n.childNodes].filter((c) => !skip(c));
  const label = (n) => (n ? `<${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ""}${n.className && typeof n.className === "string" ? `.${n.className.trim().split(/\s+/).slice(0, 3).join(".")}` : ""}>` : "(nothing)");
  const where = (n) => {
    const out = [];
    for (let e = n; e && e.tagName !== "BODY" && out.length < 5; e = e.parentElement) out.unshift(label(e));
    return out.join(" > ");
  };
  const walk = (a, b) => {
    const A = kids(a);
    const B = kids(b);
    for (let i = 0; i < Math.max(A.length, B.length); i++) {
      if (!A[i] || !B[i] || A[i].tagName !== B[i].tagName) {
        return `inside ${where(b)}: server has ${label(A[i])} ${A[i] ? `"${A[i].textContent.trim().slice(0, 60)}"` : ""}, browser has ${label(B[i])} ${B[i] ? `"${B[i].textContent.trim().slice(0, 60)}"` : ""}`;
      }
      const d = walk(A[i], B[i]);
      if (d) return d;
    }
    return null;
  };
  return walk(server, document.body) || "no structural difference in <body> (look at <head> or text)";
}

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
  let embedNoise = 0;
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
          // The YouTube and Google Maps embeds run in their own iframes and log their own network/CORS noise there
          // (worse in automated browsers). Not the site: listed, not failed. Page errors and our own errors still fail.
          let host = "";
          try { host = from ? new URL(from).host : ""; } catch {}
          if (EMBED_HOSTS.test(host)) {
            embedNoise++;
            return;
          }
          failures.push(`${current} @${w}: console error${from ? ` (${new URL(from).host})` : ""}: ${m.text().slice(0, 240)}`);
        });
        while (next < paths.length) {
          current = paths[next++];
          const res = await page.goto(STAGING + current, { waitUntil: "load", timeout: 90000 }).catch((e) => ({ status: () => `error ${e.message.slice(0, 80)}` }));
          if (res?.status() !== 200) failures.push(`${current} @${w}: HTTP ${res?.status()}`);
          await page.waitForTimeout(1500); // hydration
          // A hydration error on this page: after one, React has rendered the page again in the browser, so the first
          // structural difference between the server's HTML and the page now is where the mismatch is.
          if (failures.some((f) => f.startsWith(`${current} @${w}`) && /418|ydrat/.test(f))) {
            const html = await (await page.request.get(STAGING + current)).text();
            const diff = await page.evaluate(firstDifference, html).catch((e) => `diff failed: ${e.message}`);
            failures.push(`${current} @${w}:   first difference, server HTML vs browser: ${diff}`);
          }
        }
        await page.close();
      }),
    );
    await ctx.close();
  }
  await browser.close();
  for (const f of failures) console.log(`FAIL  ${f}`);
  if (embedNoise) console.log(`note  ${embedNoise} console errors from the YouTube / Google Maps embeds' own iframes were not counted.`);
  const bad = new Set(failures.map((f) => f.split(" @")[0]));
  console.log(`\n${paths.length - bad.size}/${paths.length} pages load in preview mode with HTTP 200 and no errors at ${WIDTHS.join(", ")} (${STAGING}).`);
  if (failures.length) process.exitCode = 1;
}

await main();
