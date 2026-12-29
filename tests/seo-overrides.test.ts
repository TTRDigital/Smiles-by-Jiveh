// The SEO fields kept in seo/overrides.json (TTR-5955): which entry a page gets, when its structured data replaces the site's own, and
// which pictures get alt text from the file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fillMissingAlt, overrideFor, overrideSchema, overrides, pagesWithSchema, pictureKey, type SeoOverrides } from "../lib/seo-overrides.ts";

const BUSINESS = { "@context": "https://schema.org", "@type": "Dentist", name: "A" };
const GRAPH = { "@context": "https://schema.org", "@graph": [{ "@type": "WebPage", name: "B" }] };
const file = (pages: SeoOverrides["pages"]): SeoOverrides => ({ version: 1, pages });

test("the file in the repo is one the site can read: real page addresses and valid structured data", () => {
  assert.equal(overrides.version, 1);
  for (const [path, entry] of Object.entries(overrides.pages)) {
    assert.match(path, /^\/([a-z0-9-]+\/?)*$/, path);
    if (entry.jsonLd) assert.ok(overrideSchema(entry), `${path}: structured data`);
  }
});

test("a page gets its own entry, with or without the slash, and no other page's", () => {
  const f = file({ "/": { title: "Home" }, "/services/": { title: "Services" }, "/dental-implants": { title: "Implants" } });
  assert.equal(overrideFor("/", f).title, "Home");
  assert.equal(overrideFor("/services", f).title, "Services");
  assert.equal(overrideFor("/services/", f).title, "Services");
  assert.equal(overrideFor("/dental-implants/", f).title, "Implants");
  assert.deepEqual(overrideFor("/teeth-whitening/", f), {});
  assert.deepEqual(overrideFor("/anything/", file({})), {});
});

test("structured data: one block, a list, and a list with an @graph block", () => {
  for (const v of [BUSINESS, GRAPH, [BUSINESS, { "@type": "BreadcrumbList" }], [BUSINESS, GRAPH]]) assert.deepEqual(overrideSchema({ jsonLd: JSON.stringify(v) }), v);
});

test("structured data that isn't valid is left out, so the page keeps its own", () => {
  for (const bad of ["", "not json", "{}", "[]", "null", "7", '"text"', '{"name":"no type"}', '{"@graph":[{"name":"no type"}]}', '[{"@type":"WebPage"},{"name":"x"}]'])
    assert.equal(overrideSchema({ jsonLd: bad }), null, bad);
  assert.equal(overrideSchema({ title: "Only a title" }), null);
  const f = file({ "/": { jsonLd: JSON.stringify(BUSINESS) }, "/blog/": { jsonLd: "not json" }, "/who-we-are/": { title: "T" }, "/services/": { jsonLd: JSON.stringify([GRAPH]) } });
  assert.deepEqual(pagesWithSchema(f), ["/", "/services"]);
});

test("review and rating markup is never printed from the file", () => {
  const withRating = { ...BUSINESS, aggregateRating: { "@type": "AggregateRating", ratingValue: 5 }, review: [{ "@type": "Review" }] };
  assert.deepEqual(overrideSchema({ jsonLd: JSON.stringify(withRating) }), BUSINESS);
  assert.deepEqual(overrideSchema({ jsonLd: JSON.stringify([BUSINESS, { "@type": "Review", name: "x" }]) }), [BUSINESS]);
  assert.equal(overrideSchema({ jsonLd: JSON.stringify({ "@type": "AggregateRating", ratingValue: 5 }) }), null);
});

test("one photo has one key under each of its addresses", () => {
  assert.equal(pictureKey("/images/office.jpg"), pictureKey("/_img/images/office-1920.webp"));
  assert.equal(pictureKey("https://www.smilesbyjiveh.com/_img/images/office-640.webp"), pictureKey("/images/office.jpg"));
  const cdn = "https://cdn.sanity.io/images/p/production/abc-800x600.jpg";
  assert.equal(pictureKey(cdn), pictureKey(`${cdn}?w=1920&q=75&fit=max&auto=format`));
  assert.notEqual(pictureKey(cdn), pictureKey("/images/p/production/abc-800x600.jpg"));
  assert.notEqual(pictureKey("/images/office.jpg"), pictureKey("/images/office-2.jpg"));
  assert.notEqual(pictureKey(cdn), pictureKey(cdn.replace(".jpg", ".png")));
});

test("alt text goes only to a picture that has none, wherever it sits in the content", () => {
  const src = "https://cdn.sanity.io/images/p/production/abc-800x600.jpg";
  const f = file({ "/": { alt: { [`${src}?w=1920&q=75&fit=max&auto=format`]: "The front desk" } } });
  const content = { title: "T", hero: { image: { src, alt: "", width: 800 } }, cards: [{ image: { src, alt: "Its own text" } }, { image: { src } }, { image: { src: `${src}x`, alt: "" } }], none: null };
  assert.deepEqual(fillMissingAlt(content, f), {
    ...content,
    hero: { image: { src, alt: "The front desk", width: 800 } },
    cards: [{ image: { src, alt: "Its own text" } }, { image: { src, alt: "The front desk" } }, { image: { src: `${src}x`, alt: "" } }],
  });
  assert.equal(fillMissingAlt(content, file({ "/": { title: "T" } })), content, "nothing to add: the content is passed on as it is");
});

test("every page prints its structured data from the file", () => {
  const root = new URL("../app/", import.meta.url);
  const pages = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((p) => /(^|\/)(page(\.vercel|\.static)?|slug-page)\.tsx$/.test(p));
  assert.ok(pages.length > 8);
  for (const p of pages) {
    const code = readFileSync(new URL(p.split("/").map(encodeURIComponent).join("/"), root), "utf8");
    // A page that takes its title from the file takes its structured data from it too.
    if (/\bpageMetadata\(/.test(code)) assert.match(code, /<(PageJsonLd|PostArticle|ContentPageArticle)\b/, p);
  }
  for (const c of ["blog/PostArticle", "pages/ContentPageArticle"]) assert.match(readFileSync(new URL(`../components/${c}.tsx`, import.meta.url), "utf8"), /<PageJsonLd path=/, c);
});
