import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { GHL_LEAD_SCRIPT, PHONE_TAP_SCRIPT, leadDelivered, sendLead } from "../lib/conversions.ts";

/** Runs the phone tap script in a fake page and returns a click function plus what reached gtag and dataLayer. */
function page(withGtag: boolean) {
  const listeners: ((e: unknown) => void)[] = [];
  const calls: unknown[][] = [];
  const win: Record<string, unknown> = {
    location: { pathname: "/contact/" },
    document: { addEventListener: (_t: string, fn: (e: unknown) => void) => listeners.push(fn) },
    dataLayer: [] as unknown[],
  };
  if (withGtag) win.gtag = (...a: unknown[]) => calls.push(a);
  win.window = win;
  vm.runInNewContext(PHONE_TAP_SCRIPT, win);
  const link = (href: string) => ({ closest: (sel: string) => (sel.includes("tel:") && href.startsWith("tel:") ? { href } : null) });
  const click = (href: string) => listeners.forEach((fn) => fn({ target: link(href) }));
  // Objects made inside the fake page come from another realm: compare them as plain JSON.
  const plain = (v: unknown) => JSON.parse(JSON.stringify(v));
  return { click, get calls() { return plain(calls) as unknown[][]; }, get dataLayer() { return plain(win.dataLayer) as unknown[]; } };
}

test("a normal link sends nothing", () => {
  const p = page(true);
  p.click("/services/");
  assert.equal(p.calls.length, 0);
});

test("one tap on a phone link sends one phone_call_click, with no number in it", () => {
  const p = page(true);
  p.click("tel:+15555550100");
  assert.deepEqual(p.calls, [["event", "phone_call_click", { page_path: "/contact/" }]]);
  assert.equal(p.dataLayer.length, 0);
});

test("a tap on 911 is not a call to the practice, and a later call to the practice still counts", () => {
  const p = page(true);
  p.click("tel:911");
  assert.equal(p.calls.length, 0);
  p.click("tel:+15555550100");
  assert.equal(p.calls.length, 1);
});

test("more taps in the same page view are the same call", () => {
  const p = page(true);
  p.click("tel:+15555550100");
  p.click("tel:+15555550100");
  assert.equal(p.calls.length, 1);
});

test("without the Google tag it goes to the Tag Manager dataLayer once", () => {
  const p = page(false);
  p.click("tel:+15555550100");
  p.click("tel:+15555550100");
  assert.deepEqual(p.dataLayer, [{ event: "phone_call_click", page_path: "/contact/" }]);
});

test("a lead counts only when the server delivered it", () => {
  assert.equal(leadDelivered({ ok: true, delivered: true }), true);
  assert.equal(leadDelivered({ ok: true }), false); // spam trap
  assert.equal(leadDelivered({ ok: false, error: "We could not send your request." }), false);
  assert.equal(leadDelivered(null), false);
});

test("sendLead sends one generate_lead: gtag when it is there, else dataLayer", () => {
  const calls: unknown[][] = [];
  const withTag = { gtag: (...a: unknown[]) => calls.push(a), dataLayer: [] as unknown[] };
  sendLead({ form: "contact" }, withTag);
  assert.deepEqual(calls, [["event", "generate_lead", { form: "contact" }]]);
  assert.equal(withTag.dataLayer.length, 0);
  const noTag: { dataLayer?: unknown[] } = {};
  sendLead({ form: "contact" }, noTag);
  assert.deepEqual(noTag.dataLayer, [{ event: "generate_lead", form: "contact" }]);
});

/** Runs the GoHighLevel listener in a fake page and returns a function that delivers a window message. */
function ghlPage() {
  const listeners: ((e: unknown) => void)[] = [];
  const calls: unknown[][] = [];
  const win: Record<string, unknown> = { location: { pathname: "/appointment/" }, URL, gtag: (...a: unknown[]) => calls.push(a) };
  win.addEventListener = (_t: string, fn: (e: unknown) => void) => listeners.push(fn);
  win.window = win;
  vm.runInNewContext(GHL_LEAD_SCRIPT, win);
  const post = (origin: string, data: unknown) => listeners.forEach((fn) => fn({ origin, data }));
  return { post, get calls() { return JSON.parse(JSON.stringify(calls)) as unknown[][]; } };
}

test("GoHighLevel form: one generate_lead per accepted submission, nothing else counts", () => {
  const p = ghlPage();
  const gh = "https://api.leadconnectorhq.com";
  p.post(gh, ["iframeLoaded"]);
  p.post(gh, ["fetch-sticky-contacts", "loc"]);
  p.post(gh, ["set-sticky-contacts", "_ud", "{}", "loc", "fp"]); // the contact cookie, sent next to the success message
  p.post("https://evil.example.com", ["set-sticky-contacts", "embedded_iframe_x", "x"]); // another site
  assert.equal(p.calls.length, 0);
  p.post(gh, ["set-sticky-contacts", "embedded_iframe_o5N2Cg1KTnReA0wS8Jh2", "o5N2Cg1KTnReA0wS8Jh2", "loc", "fp"]);
  assert.deepEqual(p.calls, [["event", "generate_lead", { form: "ghl", page_path: "/appointment/" }]]);
});
