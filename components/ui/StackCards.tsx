"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";

/**
 * Stacking cards: each card sticks a little below the header and the next one
 * slides up over it, so the cards pile on top of one another as you scroll.
 * Cards that are covered shrink and dim slightly.
 *
 * It never traps scrolling: it is plain `position: sticky` inside the list, so
 * the stack releases as soon as the list ends. On short screens (under 600px
 * tall, e.g. a phone held sideways) the cards are a normal list. Visitors who
 * prefer reduced motion get the stack without the shrink.
 */
export function StackCards({ children, label, className = "" }: { children: ReactNode; label: string; className?: string }) {
  const list = useRef<HTMLOListElement>(null);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = list.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...el.querySelectorAll<HTMLElement>(":scope > li")];
    let raf = 0;
    const update = () => {
      raf = 0;
      for (let i = 0; i < cards.length - 1; i++) {
        const a = cards[i].getBoundingClientRect();
        const b = cards[i + 1].getBoundingClientRect();
        // How far the next card has slid over this one: 0 (not yet) to 1 (fully covering).
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height)));
        cards[i].style.setProperty("--p", p.toFixed(3));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <ol ref={list} aria-label={label} className={`stack ${className}`}>
      {items.map((child, i) => (
        <li key={i} className="stack-card" style={{ "--i": i } as React.CSSProperties}>
          <div className="stack-inner">{child}</div>
        </li>
      ))}
    </ol>
  );
}
