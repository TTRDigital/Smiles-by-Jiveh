"use client";

import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";

/**
 * GoHighLevel (LeadConnector) form, embedded exactly as the old WordPress
 * page did: the form's iframe plus GoHighLevel's form_embed.js, which sizes
 * the iframe to the form. Submissions go straight into GoHighLevel.
 *
 * The form loads only when it comes near the screen (on the home page it is
 * far below the fold and weighs about 3 MB with its Cloudflare check); with
 * `eager` (/appointment/, where it is the first screen) the iframe is in the
 * HTML. form_embed.js moves the iframe off screen until the form has loaded,
 * so a lazy iframe it hid before the iframe had started loading never loaded
 * and the form never showed (the home page's form, far below the fold). So:
 * below the fold, the iframe and the script are only added when the form
 * comes near the screen, and the iframe is not lazy; with `eager` the iframe
 * is lazy (it is on screen, so it starts loading at the first layout, before
 * the script arrives, and the browser keeps it from competing with the
 * page's own first load).
 */
export function GhlFormEmbed({
  formId,
  title = "Jiveh Aesthetics appointment form",   // the frame's name for screen readers; the form in GoHighLevel keeps its own
  height = 523,
  eager = false,
}: {
  formId: string;
  title?: string;
  height?: number;
  eager?: boolean;
}) {
  // Open the connections to GoHighLevel early, so the form starts loading sooner.
  preconnect("https://api.leadconnectorhq.com");
  preconnect("https://link.msgsndr.com");
  preconnect("https://stcdn.leadconnectorhq.com");
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  const [shown, setShown] = useState(false);

  // The form's iframe is visible (and blank white) for a while before GoHighLevel has drawn the form, longer on slow
  // connections. A form-shaped placeholder covers it until the form tells the page it has loaded (GoHighLevel posts
  // "iframeLoaded" from the form), with a 25 s fallback so the form always shows in the end.
  useEffect(() => {
    if (!near) return;
    const onMsg = (e: MessageEvent) => {
      if (!/^https:\/\/([\w-]+\.)*(leadconnectorhq|msgsndr)\.com$/.test(e.origin)) return;
      if (Array.isArray(e.data) && e.data[0] === "iframeLoaded") setShown(true);
    };
    window.addEventListener("message", onMsg);
    const t = window.setTimeout(() => setShown(true), 25000);
    return () => {
      window.removeEventListener("message", onMsg);
      window.clearTimeout(t);
    };
  }, [near]);

  useEffect(() => {
    const el = box.current;
    if (!el || eager) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [eager]);

  useEffect(() => {
    if (!near || document.querySelector("script[data-ghl-form-embed]")) return;
    const s = document.createElement("script");
    s.src = "https://link.msgsndr.com/js/form_embed.js";
    s.async = true;
    s.dataset.ghlFormEmbed = "";
    document.body.appendChild(s);
  }, [near]);

  return (
    <div ref={box} className="relative" style={{ minHeight: height }} aria-busy={!shown}>
      {/* Placeholder over the (still blank) iframe: labels, fields and the button, in the site's teal. */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-10 rounded-[8px] bg-white p-5 transition-opacity duration-500 md:p-7 ${shown ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="mb-6">
            <div className="skeleton h-3 w-28 rounded-full" />
            <div className={`mt-2.5 rounded-lg border border-teal/30 bg-white ${i === 6 ? "h-24" : "h-11"}`}>
              <div className="skeleton m-3 h-2.5 w-40 max-w-[60%] rounded-full opacity-70" />
            </div>
          </div>
        ))}
        <div className="skeleton h-12 rounded-full bg-teal/35!" />
      </div>
      {near ? (
        <iframe
          loading={eager ? "lazy" : undefined}
          src={`https://api.leadconnectorhq.com/widget/form/${formId}`}
          id={`inline-${formId}`}
          title="Jiveh Aesthetics appointment form"
          data-layout="{'id':'INLINE'}"
          data-trigger-type="alwaysShow"
          data-trigger-value=""
          data-activation-type="alwaysActivated"
          data-activation-value=""
          data-deactivation-type="neverDeactivate"
          data-deactivation-value=""
          data-form-name={title}
          data-height={String(height)}
          data-layout-iframe-id={`inline-${formId}`}
          data-form-id={formId}
          // GoHighLevel's embed code; form_embed.js then grows the iframe to the form's height.
          style={{ width: "100%", height, border: "none", borderRadius: 8 }}
          className="relative block"
        />
      ) : null}
    </div>
  );
}
