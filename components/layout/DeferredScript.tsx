"use client";

import { useEffect } from "react";

/**
 * A third-party script added only AFTER React has hydrated the page. The TTR OS review and edit bars change the page
 * (they add their own elements to <body> and mark page elements); run before hydration, as a plain <script> tag
 * could be, that is a hydration mismatch (React #418), which reviewers saw in preview mode (Dec 9).
 */
export function DeferredScript({ src }: { src: string }) {
  useEffect(() => {
    if (document.querySelector(`script[src="${src}"]`)) return;
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    document.body.appendChild(s);
  }, [src]);
  return null;
}
