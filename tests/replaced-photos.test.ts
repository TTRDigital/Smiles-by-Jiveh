import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { images } from "../lib/data/images.ts";
import { replacePhoto } from "../lib/data/replaced-photos.ts";

const cdn = "https://cdn.sanity.io/images/3wz2011s/production/0f46eeabdaa242407be1afc74b1192ae6058dcb2-2560x1440.webp?f=";

// The old name "Smiles By Jiveh" is printed on these photos: a copy that Sanity still holds must not bring it back.
test("a Sanity copy of a photo with the old name on it becomes this site's own copy", () => {
  assert.deepEqual(replacePhoto({ src: `${cdn}images__home__hero-team.webp`, alt: "", width: 2560, height: 1440 }), images.teamFrontDesk);
  assert.deepEqual(replacePhoto({ src: `${cdn}images__before-after__smile-3.webp`, alt: "Our patient", width: 1080, height: 1350 }), { ...images.compare3, alt: "Our patient" });
  assert.deepEqual(replacePhoto({ src: `${cdn}images__treatments__general-dentistry.webp`, alt: "", width: 1717, height: 916 }), images.generalHero);
});

test("every other photo and value stays as it is", () => {
  for (const name of ["images__team__team-group.jpg", "images__treatments__general-dentistry-consultation.webp", "IMG_2041.jpg"]) {
    const photo = { src: cdn + name, alt: "", width: 2000, height: 1000 };
    assert.equal(replacePhoto(photo), photo);
  }
  const link = { label: "Home", href: "/" };
  assert.equal(replacePhoto(link), link);
});

test("the photos with the old name on them are gone and their copies are there", () => {
  const there = (path: string) => existsSync(new URL(`../public${path}`, import.meta.url));
  for (const old of ["home/hero-team", "before-after/smile-1", "before-after/smile-2", "before-after/smile-3", "before-after/smile-4", "treatments/general-dentistry"]) assert.equal(there(`/images/${old}.webp`), false, old);
  for (const im of [images.heroVideoPoster, images.teamFrontDesk, images.compare1, images.compare2, images.compare3, images.compare4, images.generalHero]) assert.ok(there(im.src), im.src);
});
