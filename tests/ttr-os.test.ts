// The form's signed copy for TTR OS, sent first (TTR-5054), and the rule for what goes on to GoHighLevel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { goesOn, sendToTtrOs, ttrOsBody, ttrOsSettings, ttrOsSignature } from "../lib/ttr-os.ts";
import { ttrSiteKey } from "../lib/integrations.ts";

const lead = { form: "Appointment form", name: "Pat Patient", email: "pat@example.test", phone: "(916) 555-0100", message: "A filling came out.",
  fields: { Service: "Fillings", "Preferred time": "2027-01-04T09:30", "Spam check": "suspect: sent in 900 ms" }, page: "https://smilesbyjiveh.com/appointment/?gclid=x", ip: "203.0.113.9" };

test("settings: the public tracker key is built in; nothing is sent until TTR_FORM_SECRET is set", () => {
  assert.equal(ttrOsSettings({}).settings, null);
  assert.deepEqual(ttrOsSettings({}).missing, ["TTR_FORM_SECRET"]);
  assert.equal(ttrOsSettings({ TTR_FORM_SECRET: "s" }).settings?.key, ttrSiteKey);
  assert.equal(ttrOsSettings({ TTR_FORM_SECRET: "s", TTR_SITE_KEY: "k2" }).settings?.key, "k2");
});

test("the body: site key, page, name, email, phone, message, the extra fields, the visitor's address; signed HMAC-SHA256 hex", () => {
  const body = ttrOsBody({ ...lead, test: true }, "KEY", 1_700_000_000_000), p = new URLSearchParams(body);
  assert.deepEqual([p.get("k"), p.get("p"), p.get("f_name"), p.get("f_service"), p.get("f_preferred_time"), p.get("f_spam_check")],
    ["KEY", "/appointment/", "Pat Patient", "Fillings", "2027-01-04T09:30", "suspect: sent in 900 ms"]);
  assert.deepEqual([p.get("f_test"), p.get("ttr_bot"), p.get("ttr_ip"), p.get("ttr_ts"), p.get("ttr_hp"), p.get("ttr_ms")], ["1", "unknown", "203.0.113.9", "1700000000000", null, null],
    "the site's own spam signals are not passed on, so its spam rule stays as it was");
  assert.equal(ttrOsSignature(body, "secret"), createHmac("sha256", "secret").update(body).digest("hex"));
});

test("only a lead goes on to GoHighLevel; a pitch and a bot stop; when TTR OS can't say, it goes on", () => {
  assert.equal(goesOn({ result: "lead", reason: "", status: 200 }), true);
  assert.equal(goesOn({ result: "not_customer", reason: "", status: 200 }), false);
  for (const r of ["honeypot", "too_fast", "botid"]) assert.equal(goesOn({ result: "refused", reason: r, status: 200 }), false, r);
  assert.equal(goesOn({ result: "refused", reason: "rate_limit", status: 200 }), true);
  assert.equal(goesOn({ result: "unknown", reason: "signature", status: 401 }), true);
  assert.equal(goesOn(null), true);
});

test("TTR OS's answer: lead, not a customer, refused, or unknown when it is down; one retry when busy; safe words only", async () => {
  const s = { url: "https://portal.example.test", key: "K", secret: "S" };
  const answer = (status: number, json: unknown) => (async () => new Response(JSON.stringify(json), { status })) as unknown as typeof fetch;
  assert.deepEqual(await sendToTtrOs(lead, s, answer(200, { ok: true, outcome: "lead" })), { result: "lead", reason: "", status: 200 });
  assert.deepEqual(await sendToTtrOs(lead, s, answer(200, { ok: true, outcome: "not_customer" })), { result: "not_customer", reason: "", status: 200 });
  assert.deepEqual(await sendToTtrOs(lead, s, answer(200, { ok: false, outcome: "refused", reason: "too_fast" })), { result: "refused", reason: "too_fast", status: 200 });
  assert.deepEqual(await sendToTtrOs(lead, s, answer(200, { ok: false, outcome: "refused", reason: "Pat <pat@example.test>" })), { result: "refused", reason: "", status: 200 });
  let calls = 0;
  const busy = (async () => { calls++; return new Response("{}", { status: 503 }); }) as unknown as typeof fetch;
  assert.equal((await sendToTtrOs(lead, s, busy)).result, "unknown");
  assert.equal(calls, 2, "one retry");
  const down = (async () => { throw Object.assign(new Error("x"), { name: "TypeError" }); }) as unknown as typeof fetch;
  assert.match((await sendToTtrOs(lead, s, down)).reason, /could not be reached/);
});

test("where the visit came from (TTR-6106): r is the first referrer, u the landing address with its codes, and each code as f_<code>", () => {
  const p = new URLSearchParams(ttrOsBody({ ...lead, page: "https://smilesbyjiveh.com/appointment/", referrer: "https://www.google.com/",
    landing: "https://smilesbyjiveh.com/teeth-whitening/?utm_source=google&utm_medium=cpc&gclid=abc", attribution: { utm_source: "google", utm_medium: "cpc", utm_campaign: "", gclid: "abc", fbclid: "fb1", other: "x" } }, "KEY", 1));
  assert.deepEqual([p.get("p"), p.get("r"), p.get("u")], ["/appointment/", "https://www.google.com/", "https://smilesbyjiveh.com/teeth-whitening/?utm_source=google&utm_medium=cpc&gclid=abc"]);
  assert.deepEqual([p.get("f_utm_source"), p.get("f_utm_medium"), p.get("f_utm_campaign"), p.get("f_gclid"), p.get("f_fbclid"), p.get("f_other")], ["google", "cpc", null, "abc", "fb1", null], "only the known codes, never empty ones");
  const none = new URLSearchParams(ttrOsBody(lead, "KEY", 1));
  assert.deepEqual([none.get("r"), none.get("u")], ["", lead.page], "without them, as before: no referrer and the form's page");
});
