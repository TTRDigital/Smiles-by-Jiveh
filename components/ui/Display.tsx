import { createElement } from "react";

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);

// Sentence ends, but not after titles such as "Dr." ("Led by Dr. Farokh Jiveh" is one sentence).
const sentences = (text: string) =>
  text
    .trim()
    .split(/(?<!\b(?:Dr|Mr|Mrs|Ms|St|Jr|Sr|vs))(?<=[.!?])\s+/)
    .filter(Boolean);

/** One-sentence headings of four words or fewer read as uppercase statements ("CONTACT US"). */
export const isStatement = (text: string) => sentences(text).length === 1 && words(text).length <= 4;

/**
 * Where a heading's accent starts (character offset into the heading's text): the last sentence when there are
 * several ("Elevated Dentistry. |Personalized Experience."), otherwise the last word or two. The words never
 * change and the heading stays one text node; lib/accent-script.ts colours the accent with the Highlight API.
 */
export function accentFrom(text: string): number | undefined {
  const t = text.trim().replace(/\s+/g, " ");
  if (!t || isStatement(t)) return undefined;
  const parts = sentences(t);
  if (parts.length > 1) return t.length - parts[parts.length - 1].length;
  const w = words(t);
  const tail = w[w.length - 1].replace(/[^\p{L}]/gu, "").length >= 8 ? 1 : 2;
  if (w.length <= tail) return undefined;
  return t.length - w.slice(-tail).join(" ").length;
}

/** A display heading: statement styling for short text, an accent on the last phrase for longer text. */
export function Display({
  as = "h2",
  text,
  className = "",
  statementClassName = "",
  id,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  text: string;
  className?: string;
  /** Extra classes for short (uppercase) headings, usually a smaller size. Mark sizes important (`md:text-[42px]!`) so they win over className's. */
  statementClassName?: string;
  id?: string;
}) {
  const t = text.trim().replace(/\s+/g, " ");
  const statement = isStatement(t);
  return createElement(
    as,
    { id, className: `display ${statement ? `statement ${statementClassName}` : ""} ${className}`, "data-accent-from": accentFrom(t) },
    t,
  );
}
