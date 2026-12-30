import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { equestrian, equestrianEs, snowbirds } from "../lib/data/communities.ts";
import { spanishEquestrianOnHold } from "../lib/data/on-hold.ts";
import { fallbackSettings } from "../lib/data/site.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";

test("the English Equestrian page links to the Spanish one only when it is on, and both addresses have a page", () => {
  assert.equal(equestrian.other?.path, spanishEquestrianOnHold ? undefined : equestrianEs.path);
  for (const { path } of [equestrian, equestrianEs]) assert.ok(existsSync(new URL(`../app/(site)${path}page.tsx`, import.meta.url)), path);
});

test("while the Spanish Equestrian page is on hold, no built-in link and no text for crawlers names its address", () => {
  if (!spanishEquestrianOnHold) return;
  assert.ok(!JSON.stringify([equestrian, snowbirds, fallbackTreatments, fallbackSettings]).includes(equestrianEs.path));
  assert.ok(!readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8").includes(equestrianEs.path));
});
