import { test } from "node:test";
import assert from "node:assert/strict";
import { focal, localPath } from "../lib/data/focal.ts";

// A seeded Sanity copy of a local photo keeps its local path in the file name (scripts/seed.ts), so its crop and kind stay the same.
test("a Sanity copy of a local photo finds its local path and its crop", () => {
  const cdn = "https://cdn.sanity.io/images/3wz2011s/production/0f46eeabdaa242407be1afc74b1192ae6058dcb2-800x533.jpg?f=images__team__team-group.jpg";
  assert.equal(localPath(cdn), "/images/team/team-group.jpg");
  assert.equal(focal(cdn), focal("/images/team/team-group.jpg"));
  assert.ok(focal(cdn));
  assert.equal(localPath("/images/team/team-group.webp"), "/images/team/team-group.webp");
  const other = "https://cdn.sanity.io/images/3wz2011s/production/0f46eeabdaa242407be1afc74b1192ae6058dcb2-800x533.jpg?f=IMG_2041.jpg";
  assert.equal(localPath(other), other);   // a photo the client added: no local path, no crop
  assert.equal(focal(other), undefined);
});
