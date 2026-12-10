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
 *
 * `phoneOnly`: the stack only on phones (under 768px wide, TTR-4036); from 768px
 * the list and cards are left to the caller's own layout (`className`,
 * `itemClassName`, `innerClassName`), exactly as without the stack.
 * A card taller than the screen sticks only once its bottom is in view, so all
 * of it can be read before the next card covers it.
 */
export function StackCards({
  children,
  label,
  className = "",
  itemClassName = "",
  innerClassName = "",
  phoneOnly = false,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  itemClassName?: string;
  innerClassName?: string;
  phoneOnly?: boolean;
}) {
  const list = useRef<HTMLOListElement>(null);
  const items = Children.toArray(children);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const cards = [...el.querySelectorAll<HTMLElement>(":scope > li")];
    const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const active = phoneOnly ? window.matchMedia("(max-width: 767.98px)") : null;
    let raf = 0;
    const update = () => {
      raf = 0;
      if (active && !active.matches) return;
      for (let i = 0; i < cards.length - 1 && motion; i++) {
        const a = cards[i].getBoundingClientRect();
        const b = cards[i + 1].getBoundingClientRect();
        // How far the next card has slid over this one: 0 (not yet) to 1 (fully covering).
        const p = Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height)));
        cards[i].style.setProperty("--p", p.toFixed(3));
      }
    };
    // A card taller than the room under its sticky line sticks higher (a negative top), once its bottom is in view.
    const fit = () => {
      const top = parseFloat(getComputedStyle(el).getPropertyValue("--stack-top")) || 88;
      cards.forEach((c, i) => {
        const room = window.innerHeight - 16 - (top + i * 14);
        const h = c.offsetHeight;
        if (h > room) c.style.setProperty("--top", `${window.innerHeight - 16 - h}px`);
        else c.style.removeProperty("--top");
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      fit();
      onScroll();
    };
    const ro = new ResizeObserver(onResize);
    cards.forEach((c) => ro.observe(c));
    fit();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, [phoneOnly]);

  const [ol, li, inner] = phoneOnly ? ["stack-sm", "stack-sm-card", "stack-sm-inner"] : ["stack", "stack-card", "stack-inner"];
  return (
    <ol ref={list} aria-label={label} className={`${ol} ${className}`}>
      {items.map((child, i) => (
        <li key={i} className={`${li} ${itemClassName}`} style={{ "--i": i } as React.CSSProperties}>
          <div className={`${inner} ${innerClassName}`}>{child}</div>
        </li>
      ))}
    </ol>
  );
}
