import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fallbackTreatments } from "../lib/data/treatments.ts";

// The addresses of the site before the May 2026 move (/dental-veneers.html and so on) are still in Google's records and
// in links on other sites. Each one must land in one step on a page this site has. Vercel answers these, not Next.js,
// so this reads vercel.json instead of asking a running site.
type Redirect = { source: string; destination: string; permanent?: boolean; statusCode?: number; has?: unknown[] };
const redirects = (JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8")) as { redirects: Redirect[] }).redirects;

// Rules for plain addresses; the one for the vercel.app host is a pattern.
const plain = redirects.filter((r) => !r.has);
const target = new Map(plain.map((r) => [r.source, r.destination]));

const treatments = new Set(fallbackTreatments.map((t) => `/${t.slug}/`));
const isPage = (path: string) => path === "/" || treatments.has(path) || existsSync(new URL(`../app/(site)${path}page.tsx`, import.meta.url));

// Every old .html address Google showed between August 2025 and December 2026 (Search Console), and its page here.
const oldAddresses: Record<string, string> = {
  "/all-on-4-teeth-in-a-day.html": "/all-on-x-full-arch-restoration/",
  "/clear-aligners.html": "/clear-aligners/",
  "/contact.html": "/appointment/",
  "/cosmetic-dentistry.html": "/cosmetic-dentistry/",
  "/dental-bridges.html": "/dental-bridges/",
  "/dental-cleanings.html": "/dental-cleanings/",
  "/dental-crowns.html": "/dental-crowns/",
  "/dental-implants.html": "/dental-implants/",
  "/dental-veneers.html": "/dental-veneers/",
  "/dentist-dr-farokh-jiveh.html": "/meet-dr-jiveh/",
  "/dentures.html": "/dentures/",
  "/full-mouth-reconstruction.html": "/full-mouth-reconstruction/",
  "/general-dentistry.html": "/general-dentistry/",
  "/gum-therapy.html": "/gum-therapy/",
  "/invisalign.html": "/invisalign/",
  "/laser-dental-treatment.html": "/laser-dental-treatment/",
  "/oral-surgery.html": "/oral-surgery/",
  "/physicians/dr-farokh-jiveh/index.html": "/meet-dr-jiveh/",
  "/reconstructive-dentistry.html": "/reconstructive-dentistry/",
  "/root-canal.html": "/root-canal-treatment/",
  "/sedation-dentistry.html": "/sedation-dentistry/",
  "/sleep-apnea-treatment.html": "/sleep-apnea-treatment/",
  "/slow-dentistry.html": "/who-we-are/",
  "/smiles-makeovers.html": "/smile-makeovers/",
  "/teeth-whitening.html": "/teeth-whitening-treatment/",
  "/tmj-treatment.html": "/tmj-treatment/",
  "/tooth-color-filling.html": "/tooth-color-fillings/",
  "/why-choose-our-dental-office.html": "/who-we-are/",
  "/worn-teeth-rehabilitation.html": "/worn-teeth-rehabilitation/",
};

test("every old .html address goes to its page, with and without a closing slash", () => {
  for (const [from, to] of Object.entries(oldAddresses)) {
    assert.equal(target.get(from), to, from);
    assert.equal(target.get(`${from}/`), to, `${from}/`);
  }
});

test("the All-on-4 address of the first new site goes to the All-on-X page", () => {
  for (const from of ["/all-on-4-teeth-in-a-day", "/all-on-4-teeth-in-a-day/"]) assert.equal(target.get(from), "/all-on-x-full-arch-restoration/", from);
});

// Pages on hold (TTR-4738): the wedding package and the Spanish page come back when Katrin sends the package dates, so their forwards are temporary (307).
// A browser remembers a 301 and would keep skipping the page after it is back. Only these; every real old-address move stays permanent.
const ON_HOLD = new Set(["/wedding-smile-package", "/wedding-smile-package/", "/es/dentista-ecuestre-wellington", "/es/dentista-ecuestre-wellington/"]);

test("the pages on hold forward temporarily (307), never permanently", () => {
  for (const src of ON_HOLD) { const r = plain.find((x) => x.source === src); assert.ok(r, src); assert.equal(r!.statusCode, 307, src); assert.notEqual(r!.permanent, true, src); }
});

test("every forward is permanent and lands in one step on a page of this site", () => {
  for (const r of plain) {
    if (!ON_HOLD.has(r.source)) assert.ok(r.permanent === true || r.statusCode === 301 || r.statusCode === 308, `${r.source} is not permanent`);
    if (r.destination.startsWith("/api/")) continue; // the form handler, not a page
    assert.ok(r.destination.endsWith("/"), `${r.source}: ${r.destination} would need a second step for its slash`);
    assert.ok(isPage(r.destination), `${r.source}: there is no page at ${r.destination}`);
    assert.ok(!target.has(r.destination), `${r.source}: ${r.destination} is itself forwarded`);
  }
});

test("no address is forwarded twice", () => {
  assert.equal(target.size, plain.length);
});
