import Image from "next/image";
import type { Img } from "@/lib/types";

/**
 * A photo in its white frame at the photo's OWN shape, so nothing is ever cut off (Kia, Dec 9: a group photo must
 * never crop a face). `maxHeight` keeps tall portraits in check by narrowing the frame instead of cropping: the
 * frame is as wide as the column allows, but never wider than maxHeight x the photo's width/height.
 */
export function FramedPhoto({
  img,
  alt,
  sizes,
  maxHeight,
  priority = false,
  radius = "var(--radius-panel)",
  className = "",
}: {
  img: Img;
  alt?: string;
  sizes: string;
  /** Tallest the photo may be, in px. */
  maxHeight?: number;
  priority?: boolean;
  radius?: string;
  className?: string;
}) {
  const ratio = img.width && img.height ? img.width / img.height : 4 / 3;
  return (
    <div
      className={`photo-frame relative mx-auto overflow-hidden ${className}`}
      style={{ aspectRatio: String(ratio), width: maxHeight ? `min(100%, ${Math.round(maxHeight * ratio)}px)` : "100%", borderRadius: radius }}
    >
      <Image
        src={img.src}
        alt={alt ?? img.alt}
        fill
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        className="object-cover"
      />
    </div>
  );
}
