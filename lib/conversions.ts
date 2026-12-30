/**
 * Conversion events TTR OS counts in Google Analytics 4 (TTR-3457, TTR-3566).
 * - phone_call_click: the first tap on any tel: link in a page view (a second tap on the same page is the same call).
 *   A tap on 911 in a safety note (lib/data/safety.ts) is not a call to the practice, so it doesn't count.
 * - generate_lead: once per form the server really accepted (never on a blocked, failed or spam send).
 * Each event goes out once: through gtag() when the Google tag is on the page (gtag queues it in dataLayer until
 * Google's script loads), otherwise as a Tag Manager dataLayer event. No number, name or other personal data is sent.
 */
export const PHONE_TAP_SCRIPT =
  `(function(){var f=false;document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href^="tel:"]');` +
  `if(!a||f||a.href==='tel:911')return;f=true;var p={page_path:location.pathname};` +
  `if(window.gtag)window.gtag('event','phone_call_click',p);else(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:'phone_call_click'},p))},true)})();`;

type Win = { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

/** One generate_lead, sent the same way as the phone tap. Call it only after the server accepted the form. */
export function sendLead(params: Record<string, string> = {}, w: Win = globalThis as unknown as Win) {
  if (w.gtag) w.gtag("event", "generate_lead", params);
  else (w.dataLayer = w.dataLayer || []).push({ event: "generate_lead", ...params });
}

/**
 * True only when the lead endpoint says it delivered the form (app/api/lead and public/api/lead.php answer
 * { ok: true, delivered: true }). The spam trap also answers { ok: true } so a bot learns nothing: that is not a lead.
 */
export function leadDelivered(body: unknown) {
  return !!body && typeof body === "object" && (body as { delivered?: unknown }).delivered === true;
}

/**
 * The live forms are GoHighLevel's embedded form (components/forms/GhlFormEmbed.tsx), in an iframe the page cannot read.
 * After GoHighLevel accepts a submission, its success handler posts ["set-sticky-contacts", "embedded_iframe_<id>", ...]
 * to the page, once per accepted form (read from its form bundle, Dec 7; nothing else sends that key, and a blocked or
 * failed send never reaches that handler). That message, from GoHighLevel's own hosts only, is one generate_lead. Only the
 * message name and key are read: no contact details.
 */
export const GHL_LEAD_SCRIPT =
  `(function(){addEventListener('message',function(e){var d=e.data,h='';try{h=new URL(e.origin).hostname}catch(x){}` +
  `if(!/(^|\\.)(leadconnectorhq|msgsndr)\\.com$/.test(h)||!d||d[0]!=='set-sticky-contacts'||String(d[1]).indexOf('embedded_iframe_')!==0)return;` +
  `var p={form:'ghl',page_path:location.pathname};` +
  `if(window.gtag)window.gtag('event','generate_lead',p);else(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:'generate_lead'},p))})})();`;
