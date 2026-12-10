"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A row of cards that is a grid from 768px and, on phones, a sideways snap row
 * with visible arrows and a progress line, so it is always obvious there is
 * more to see. The list is one set of elements at every width (no duplicate
 * headings in the HTML).
 */
export function SnapRow({ children, label, grid }: { children: ReactNode; label: string; grid: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (el && first) el.scrollBy({ left: dir * (first.getBoundingClientRect().width + 16), behavior: "smooth" });
  };

  return (
    <div>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={label}
        className={`no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 ${grid}`}
      >
        {items.map((child, i) => (
          <li key={i} className="w-[84%] shrink-0 snap-center md:w-auto">
            {child}
          </li>
        ))}
      </ul>
      {items.length > 1 ? (
        <div className="mt-6 flex items-center gap-5 md:hidden">
          <div aria-hidden="true" className="relative h-px flex-1 bg-teal/20">
            <span className="absolute inset-y-[-1px] left-0 bg-teal transition-[width] duration-300" style={{ width: `${Math.max(14, progress * 100)}%` }} />
          </div>
          <button type="button" aria-label="Previous" onClick={() => step(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-teal/30 text-teal">
            <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <button type="button" aria-label="Next" onClick={() => step(1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-teal/30 text-teal">
            <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
