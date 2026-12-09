import { test } from "node:test";
import assert from "node:assert/strict";
import { photoKey, safeBlock, safeTreatment } from "../lib/safe-content.ts";

// Dec 9: in preview mode the Dental Cleanings draft has a cards section with no cards. merge() drops the empty list,
// so the section arrived without `cards` and the page crashed (HTTP 500). It must render as heading and text only.
test("a cards section with no cards keeps its heading and gets an empty list", () => {
  const b = safeBlock({ _type: "cardsBlock", _key: "k3t", heading: "The Foundation of Oral & Full-Body Health", text: [{ _type: "block" }] });
  assert.ok(b && b._type === "cardsBlock");
  assert.deepEqual(b.cards, []);
});

test("unknown, empty or photo-less blocks are skipped instead of breaking the page", () => {
  assert.equal(safeBlock({ _type: "videoBlock" }), null);
  assert.equal(safeBlock(null), null);
  assert.equal(safeBlock({ _type: "splitBlock", heading: "No photo" }), null);
  assert.equal(safeBlock({ _type: "faqBlock", heading: "FAQ", items: null }), null);
  assert.equal(safeBlock({ _type: "detailsBlock", items: [null, { body: [] }] }), null);
  assert.equal(safeBlock({ _type: "sharedBlock", kind: "somethingNew" }), null);
  const d = safeBlock({ _type: "detailsBlock", items: [{ heading: "A", body: null, image: { src: "" } }] });
  assert.ok(d && d._type === "detailsBlock");
  assert.deepEqual(d.items, [{ heading: "A", body: [] }]);
});

test("a treatment with half-filled hero and blocks is safe to render", () => {
  const t = safeTreatment({
    slug: "dental-cleanings",
    title: "Dental Cleanings",
    category: "general",
    order: 2,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    hero: { heading: "Dental Cleanings", text: null, images: [null, { src: "/images/x.jpg", alt: "" }], mobileImages: null } as any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    blocks: [{ _type: "cardsBlock", heading: "H" }, { _type: "nope" }, null] as any,
    seo: { title: "", description: "" },
  });
  assert.equal(t.hero.images.length, 1);
  assert.deepEqual(t.hero.mobileImages, []);
  assert.deepEqual(t.hero.text, []);
  assert.equal(t.blocks.length, 1);
});

test("the local and the Sanity copy of one photo have the same key", () => {
  const cdn = "https://cdn.sanity.io/images/3wz2011s/production/bf68-1024x1536.webp?f=images__team__hygienist-treating-patient.webp";
  assert.equal(photoKey(cdn), "team/hygienist-treating-patient");
  assert.equal(photoKey("/images/team/hygienist-treating-patient.webp"), "team/hygienist-treating-patient");
});
