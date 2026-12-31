"use client";

import Image from "next/image";
import { useId, useState } from "react";
import type { Img } from "@/lib/types";
import { ttrAttr } from "@/lib/photo-swaps";

/**
 * Dr. Jiveh's own before and after photos (the live home page's gallery), large, one case at a time with a drag
 * slider. Each photo file is a pair: the before on its top half, the after on its bottom half. The slider shows the
 * after half and uncovers the before half from the left as the handle moves. The handle is a real range input, so it
 * works with a keyboard and screen readers. The thumbnails switch cases.
 */
/* Each view is a strip of the photo, WINDOW high, from BEFORE_FROM and AFTER_FROM down, in pixels of a photo 1080 wide (see below). */
const WINDOW = 469;
const BEFORE_FROM = 94;
const AFTER_FROM = 715;
const BEFORE = { top: `${(-100 * BEFORE_FROM) / WINDOW}%` };
const AFTER = { top: `${(-100 * AFTER_FROM) / WINDOW}%` };

export function BeforeAfterCompare({ images, label, priority = false }: { images: Img[]; label: string; /** In the page banner: load the photo first. */ priority?: boolean }) {
  const [i, setI] = useState(0);
  const [pos, setPos] = useState(50);
  const id = useId();
  const img = images[i];
  if (!img) return null;
  // Both halves come from the same file. The seam sits between 640 and 690 down in these photos, one has a watermark just
  // above it (from 569), and the full-length copies in Sanity have the old logo printed near the bottom (from 1192). So
  // each view is an equal strip clear of all three: the before from 94 to 563, the after from 715 to 1184. Measured from
  // the top, it holds for both the full-length copies and this site's own, which end at 1184.
  const half = (which: "before" | "after") => (
    <Image {...ttrAttr(img)}
      src={img.src}
      alt={which === "before" ? `Before: ${img.alt}` : `After: ${img.alt}`}
      width={img.width ?? 1080}
      height={img.height ?? 1184}
      sizes={priority ? "(min-width: 1340px) 640px, (min-width: 1024px) 48vw, 92vw" : "(min-width: 1340px) 1100px, 92vw"}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
      className="absolute left-0 h-auto w-full max-w-none select-none object-cover"
      style={which === "before" ? BEFORE : AFTER}
    />
  );
  return (
    // data-image-group: one photo shown as one slider (two halves and a thumbnail), counted once by the image check.
    <div data-image-group="">
      <div {...(priority ? { "data-hero-photo": "" } : {})} className="relative mx-auto w-full max-w-[1100px] overflow-hidden rounded-[var(--radius-panel)] bg-ink" style={{ aspectRatio: `1080 / ${WINDOW}` }}>
        {half("after")}
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {half("before")}
        </div>
        {/* Handle: a hairline with a round grip. Decorative; the range input below does the work. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-ivory" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ivory text-teal shadow-[0_12px_30px_-10px_rgb(0_0_0/0.5)]">
            {/* Two chevrons drawn with CSS borders: no icon image. */}
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rotate-45 border-b-[1.5px] border-l-[1.5px] border-current" />
              <span className="h-2 w-2 -rotate-45 border-b-[1.5px] border-r-[1.5px] border-current" />
            </span>
          </span>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 rounded-full bg-ink/55 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-ivory backdrop-blur md:left-6 md:top-6">
          Before
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 rounded-full bg-ivory/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-teal backdrop-blur md:right-6 md:top-6">
          After
        </span>
        <label htmlFor={id} className="sr-only">
          {`${label}: drag to compare before and after`}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="ba-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      {images.length > 1 ? (
        <ul aria-label={`${label}: cases`} className="mx-auto mt-6 flex max-w-[1100px] flex-wrap justify-center gap-3 md:mt-8 md:gap-4">
          {images.map((im, n) => (
            <li key={im.src}>
              <button
                type="button"
                aria-pressed={n === i}
                aria-label={`Case ${n + 1}`}
                onClick={() => {
                  setI(n);
                  setPos(50);
                }}
                className={`relative block h-12 w-16 overflow-hidden rounded-xl ring-offset-2 ring-offset-mist transition sm:h-14 sm:w-20 md:h-16 md:w-24 ${n === i ? "ring-2 ring-teal" : "opacity-60 hover:opacity-100"}`}
              >
                {/* The after strip as the thumbnail, at its own shape and as high as the button: the sides are cut. */}
                <span className="absolute inset-y-0 left-1/2 block -translate-x-1/2" style={{ aspectRatio: `1080 / ${WINDOW}` }}>
                  <Image {...ttrAttr(im)} src={im.src} alt="" width={im.width ?? 1080} height={im.height ?? 1184} sizes="150px" className="absolute left-0 h-auto w-full max-w-none object-cover" style={AFTER} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
