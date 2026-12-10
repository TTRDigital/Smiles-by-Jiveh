import Image from "next/image";
import type { CSSProperties } from "react";
import type { Img } from "@/lib/types";
import { photoKey } from "@/lib/safe-content";
import people from "@/lib/data/people-photos.json";

const keepBoxes = people.people as Record<string, number[] | null>;

/**
 * A photo in its white frame, as large as the column allows but never taller than a cap, and never with a face cut
 * off (Kia, Dec 9: TTR-4016 "never crop a face", TTR-4036 "not this large").
 *
 * - The frame has the photo's own shape until it reaches the cap (70% of the screen on phones, `cap` from 1024px).
 * - Above the cap the photo is cropped, but only outside its keep box (lib/data/people-photos.json: every face with
 *   hair and chin, set by eye): object-position y0 / (1 - box height) keeps the box in view at every frame height the
 *   cap allows, and if even the box is taller than the cap at full width, the frame narrows instead.
 * - Photos without a box (collages, composites, before and afters) are never cropped: they only narrow.
 */
export function FramedPhoto({
  img,
  alt,
  sizes,
  cap = "70svh",
  priority = false,
  radius = "var(--radius-panel)",
  minRatio,
  frameRatio,
  mobileRatio,
  bare = false,
  className = "",
}: {
  img: Img;
  alt?: string;
  sizes: string;
  /** The tallest the frame may be from 1024px wide, as CSS (e.g. "clamp(420px, 60vh, 680px)"). Phones: 70svh. */
  cap?: string;
  priority?: boolean;
  radius?: string;
  /** A frame at least this wide for its height (e.g. 16 / 7 for a group photo in a banner): crops above and below the keep box. */
  minRatio?: number;
  /** A set frame shape from 1024px (width / height), e.g. 1.15 beside a headline. Clamped so the keep box always fits. */
  frameRatio?: number;
  /** A set frame shape below 1024px, e.g. 4 / 3 on phones. Clamped the same way. */
  mobileRatio?: number;
  /** No white border and shadow: the photo itself, rounded (a hero on a colour band). */
  bare?: boolean;
  className?: string;
}) {
  const own = img.width && img.height ? img.width / img.height : 4 / 3;
  const box = keepBoxes[photoKey(img.src)] ?? [0, 0, 1, 1];
  const [x0, y0, x1, y1] = box;
  const fw = Math.max(0.01, x1 - x0);
  const fh = Math.max(0.01, y1 - y0);
  // A wider frame shows own/ratio of the photo's height: never less than the keep box needs.
  // (minRatio applies to wide photos only, a group in a banner: 1.9:1 and wider. A 4% margin keeps the box clear of the frame edge.)
  const ratio = minRatio && own >= 1.9 && minRatio > own ? Math.max(own, Math.min(minRatio, own / Math.min(1, fh + 0.04))) : own;
  const pos = (start: number, size: number) => (size >= 0.999 ? 50 : (start / (1 - size)) * 100);
  // A set shape crops the sides (narrower than the photo) or top and bottom (wider): never into the keep box, 4% margin.
  const fit = (r?: number) => (r ? Math.min(Math.max(r, own * Math.min(1, fw + 0.04)), own / Math.min(1, fh + 0.04)) : undefined);
  const rLg = fit(frameRatio);
  const rSm = fit(mobileRatio);
  return (
    <div
      className={`framed ${bare ? "" : "photo-frame"} relative mx-auto overflow-hidden ${className}`}
      style={
        {
          "--r": String(ratio),
          ...(rLg ? { "--r-lg": String(rLg) } : {}),
          ...(rSm ? { "--r-sm": String(rSm) } : {}),
          "--ro": String(own),
          "--fh": String(fh),
          "--cap-lg": cap,
          borderRadius: radius,
        } as CSSProperties
      }
    >
      <Image
        src={img.src}
        alt={alt ?? img.alt}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        className="object-cover"
        style={{ objectPosition: `${pos(x0, fw).toFixed(1)}% ${pos(y0, fh).toFixed(1)}%` }}
      />
    </div>
  );
}
