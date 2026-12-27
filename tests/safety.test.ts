import { test } from "node:test";
import assert from "node:assert/strict";
import { equestrian, equestrianEs, snowbirds } from "../lib/data/communities.ts";
import { appointmentSafety, SAFETY_PHONE, treatmentSafety, type SafetyNote } from "../lib/data/safety.ts";
import { fallbackSettings } from "../lib/data/site.ts";
import { fallbackTreatments } from "../lib/data/treatments.ts";

const words = (n: SafetyNote) => [n.heading, ...n.items.flatMap((i) => [i.title ?? "", i.text].flat())].join(" ");

test("the safety notes print the practice's own phone number", () => {
  assert.equal(SAFETY_PHONE, fallbackSettings.phone);
});

test("every treatment safety note belongs to a page that exists", () => {
  const slugs = fallbackTreatments.map((t) => t.slug);
  for (const slug of Object.keys(treatmentSafety)) assert.ok(slugs.includes(slug), slug);
});

test("pages about swelling, urgent care or a request form name the emergency room and 911", () => {
  for (const note of [treatmentSafety["general-dentistry"], treatmentSafety["root-canal-treatment"], appointmentSafety, snowbirds.safety.note]) {
    assert.match(words(note), /emergency room/);
    assert.match(words(note), /911/);
  }
});

test("snoring and sleep apnea pages send people to a physician first, and sedation asks for a driver", () => {
  for (const slug of ["laser-dental-treatment", "sleep-apnea-treatment"]) assert.match(words(treatmentSafety[slug]), /see a physician first/);
  assert.match(words(treatmentSafety["sedation-dentistry"]), /adult to drive you/);
});

test("the Equestrian pages open with the head injury line, above everything about teeth", () => {
  for (const page of [equestrian, equestrianEs]) {
    assert.equal(page.safety.first, true);
    assert.match(page.safety.note.items[0].title ?? "", /911/);
  }
  // The held Spanish page has the same points as the English one.
  const shape = (n: SafetyNote) => n.items.map((i) => (Array.isArray(i.text) ? i.text.length : 1));
  assert.deepEqual(shape(equestrianEs.safety.note), shape(equestrian.safety.note));
});
