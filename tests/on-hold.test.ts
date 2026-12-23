import { test } from "node:test";
import assert from "node:assert/strict";
import { WEDDING_ON_HOLD_PATH, WEDDING_SLUG } from "../lib/data/on-hold.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";

test("the Wedding Smile page is still written, and its address opens a real page while it is on hold", () => {
  const paths = fallbackTreatments.map((t) => `/${t.slug}/`);
  assert.ok(paths.includes(`/${WEDDING_SLUG}/`));
  assert.ok(paths.includes(WEDDING_ON_HOLD_PATH));
});
