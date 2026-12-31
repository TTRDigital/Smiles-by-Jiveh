// Photo and word swaps (TTR-6226 for Smiles by Jiveh): only what the page shows changes; headings, buttons, questions and answers, reviews and SEO keep the
// built-in copy; each swapped photo says which swap it is; the plan lists each page's own photos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applySwaps, applyPhotoSwaps, applyTextSwaps, swapsFromCms, photosOn, ttrAttr, NO_SWAPS } from "../lib/photo-swaps.ts";
import { fallbackAbout, fallbackDoctor, fallbackHome } from "../lib/data/pages.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";

const SRC = "/images/office/reception.jpg";
const img = { src: SRC, alt: "Built-in", width: 800, height: 600 };
const SWAP = { src: "https://cdn.sanity.io/images/p/d/abc-1600x1200.webp", alt: "", width: 1600, height: 1200 };
const LINE = "Gentle cosmetic dentistry for every smile in Wellington.";
const page = {
  hero: { heading: LINE, eyebrow: LINE, image: img, ctas: [{ label: LINE, href: "/appointment/" }] },
  intro: { text: LINE, paragraphs: [LINE, "Short"] },
  body: [{ style: "h2", text: LINE }, { style: "normal", text: `${LINE} Book today.` }],
  faqs: [{ question: LINE, answer: LINE }],
  seo: { title: "Cosmetic", description: LINE, image: img },
};

test("the photoSwaps document as the page reads it; anything unusable is left out", () => {
  const s = swapsFromCms({ swaps: [{ _key: "sw1", from: SRC, image: { src: "x" } }, { _key: "sw2", from: "/images/x.jpg", image: {} }],
    textSwaps: [{ _key: "tx1", from: LINE, text: "Gentle care." }, { _key: "tx2", from: "Too short", text: "x" }] }, (v) => (v.src ? SWAP : null));
  assert.deepEqual(s.photos.map((p) => p.key), ["sw1"]);
  assert.deepEqual(s.words.map((w) => w.key), ["tx1"]);
});

test("a swapped photo shows the new picture with its place for the editing bar; the SEO share image keeps the built-in one", () => {
  const out = applyPhotoSwaps(page, [{ key: "sw1", from: SRC, image: SWAP }]);
  assert.equal(out.hero.image.src, SWAP.src);
  assert.deepEqual(ttrAttr(out.hero.image), { "data-ttr-field": 'swaps[_key=="sw1"].image' });
  assert.deepEqual(ttrAttr(img), {});
  assert.equal(out.seo.image.src, SRC);
});

test("words change only in body text: never a heading, eyebrow, button, question, answer or SEO", () => {
  const out = applyTextSwaps(page, [{ key: "tx1", from: LINE, text: "Gentle care." }]);
  assert.equal(out.intro.text, "Gentle care.");
  assert.equal(out.intro.paragraphs[0], "Gentle care.");
  assert.equal(out.body[1].text, "Gentle care. Book today.");
  assert.equal(out.body[0].text, LINE, "a heading block stays");
  assert.equal(out.hero.heading, LINE);
  assert.equal(out.hero.eyebrow, LINE);
  assert.equal(out.hero.ctas[0].label, LINE);
  assert.deepEqual(out.faqs, page.faqs);
  assert.equal(out.seo.description, LINE);
});

test("no swaps: built-in content is exactly as built; the plan lists each page's own photos", () => {
  for (const v of [fallbackHome, fallbackAbout, fallbackDoctor, ...fallbackTreatments]) assert.deepEqual(applySwaps(v, NO_SWAPS), v);
  const plan = JSON.parse(readFileSync("content/photo-swaps-plan.json", "utf8")) as Record<string, { from: string; file: string }[]>;
  assert.deepEqual(plan["/who-we-are/"].map((p) => p.from), photosOn(fallbackAbout));
  for (const list of Object.values(plan)) for (const p of list) assert.ok(p.from.startsWith("/images/") && p.from === p.file);
});
