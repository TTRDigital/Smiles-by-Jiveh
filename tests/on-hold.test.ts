import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { heldPages, KOR_ON_HOLD_PATH, KOR_SLUG, onHold, WEDDING_ON_HOLD_PATH, WEDDING_SLUG } from "../lib/data/on-hold.ts";
import { korPhotos } from "../lib/data/kor.ts";
import { fallbackSettings } from "../lib/data/site.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";

test("the Wedding Smile page is still written, and its address opens a real page while it is on hold", () => {
  const paths = fallbackTreatments.map((t) => `/${t.slug}/`);
  assert.ok(paths.includes(`/${WEDDING_SLUG}/`));
  assert.ok(paths.includes(WEDDING_ON_HOLD_PATH));
});

test("the two portraits are in public/ only when Reconstructive Dentistry shows them", () => {
  for (const name of ["reconstructive-before-face", "reconstructive-after-face"]) {
    const there = existsSync(new URL(`../public/images/farokh/${name}.webp`, import.meta.url));
    assert.equal(there, !onHold.reconstructivePortraits, `${name}.webp: see lib/data/on-hold.ts`);
  }
});

test("the KöR Whitening page is written, and its address opens a real page while it is on hold", () => {
  const paths = fallbackTreatments.map((t) => `/${t.slug}/`);
  assert.ok(paths.includes(`/${KOR_SLUG}/`));
  assert.ok(paths.includes(KOR_ON_HOLD_PATH));
  assert.equal(heldPages.get(KOR_SLUG), onHold.korPage ? KOR_ON_HOLD_PATH : undefined);
  assert.equal(heldPages.get(WEDDING_SLUG), onHold.packages ? WEDDING_ON_HOLD_PATH : undefined);
});

test("no page on hold opens another page on hold", () => {
  for (const to of heldPages.values()) assert.ok(!heldPages.has(to.replaceAll("/", "")), to);
});

test("while the KöR Whitening page is on hold, no built-in link and no text for crawlers names its address", () => {
  if (!onHold.korPage) return;
  const others = fallbackTreatments.filter((t) => t.slug !== KOR_SLUG);
  assert.ok(!JSON.stringify([others, fallbackSettings]).includes(KOR_SLUG));
  assert.ok(!readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes(KOR_SLUG));
});

test("the KöR photos are in public/", () => {
  for (const p of korPhotos) assert.ok(existsSync(new URL(`../public${p.src}`, import.meta.url)), p.src);
});
