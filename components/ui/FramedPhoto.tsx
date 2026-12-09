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
  className = "",
}: {
  img: Img;
  alt?: string;
  sizes: string;
  /** The tallest the frame may be from 1024px wide, as CSS (e.g. "clamp(420px, 60vh, 680px)"). Phones: 70svh. */
  cap?: string;
  priority?: boolean;
  radius?: string;
  className?: string;
}) {
  const ratio = img.width && img.height ? img.width / img.height : 4 / 3;
  const box = keepBoxes[photoKey(img.src)] ?? [0, 0, 1, 1];
  const [x0, y0, x1, y1] = box;
  const fw = Math.max(0.01, x1 - x0);
  const fh = Math.max(0.01, y1 - y0);
  const pos = (start: number, size: number) => (size >= 0.999 ? 50 : (start / (1 - size)) * 100);
  return (
    <div
      className={`framed photo-frame relative mx-auto overflow-hidden ${className}`}
      style={
        {
          "--r": String(ratio),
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
