import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "primary" | "sand" | "outline" | "white" | "light" | "ghost";

const styles: Record<Variant, string> = {
  // Deep brand teal with ivory type (4.98:1).
  primary: "bg-teal text-ivory shadow-[0_16px_34px_-16px_rgb(79_109_115/0.75)] hover:bg-teal-hi",
  sand: "bg-sand text-ink hover:bg-sand-hi",
  outline: "border border-teal/35 bg-transparent text-ink hover:border-teal hover:text-teal-deep",
  // Ivory pill on photos and teal, its words in the deep bronze (6.67:1).
  white: "bg-ivory text-sand-deep shadow-[0_16px_34px_-18px_rgb(36_56_61/0.6)] hover:bg-white",
  // Outline buttons on photos and the deep teal.
  light: "border border-ivory/70 bg-transparent text-ivory hover:bg-ivory/10",
  ghost: "border border-teal/25 bg-paper/70 text-ink hover:border-teal hover:text-teal-deep",
};

/** Link words that say nothing alone (Lighthouse "Links do not have descriptive text", the phone SEO score; TTR-5687). */
const GENERIC = /^(learn more|read more|more|click here|here|go|start|continue|details|more info)$/i;
/** For a generic label: hidden words for screen readers and search engines naming where the link goes ("appointment"). Nothing changes on screen. */
function where(label: ReactNode, href: string): string | null {
  if (typeof label !== "string" || !GENERIC.test(label.trim()) || /^(https?:|tel:|mailto:)/.test(href)) return null;
  const seg = href.split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop() || "";
  return seg ? ` about ${seg.replace(/-/g, " ")}` : " about Jiveh Aesthetics";
}

/** Pill buttons: small tracked capitals, small arrow. External and tel: links render as plain anchors. */
export function Button({
  href,
  children,
  variant = "primary",
  arrow = true,
  bold = false,
  className = "",
  track,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  bold?: boolean;
  className?: string;
  track?: string;
}) {
  const cls = `group/btn inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full px-7 py-4 text-center text-[0.75rem] uppercase leading-tight tracking-[0.1em] sm:tracking-[0.16em] transition-[background-color,color,border-color,box-shadow] duration-300 ${
    bold ? "font-extrabold" : "font-bold"
  } ${styles[variant]} ${className}`;
  const hidden = where(children, href);
  const inner = (
    <>
      {children}
      {hidden ? <span className="sr-only">{hidden}</span> : null}
      {arrow ? (
        <ArrowUpRight
          className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
          strokeWidth={2}
          aria-hidden="true"
        />
      ) : null}
    </>
  );
  const trackAs = track ?? (href.startsWith("tel:") ? "click_to_call" : undefined);
  if (/^(https?:|tel:|mailto:)/.test(href)) {
    const external = href.startsWith("http");
    return (
      <a href={href} className={cls} data-track={trackAs} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} data-track={trackAs}>
      {inner}
    </Link>
  );
}

/** Second button of a pair: sand on the home hero, outline elsewhere; phone links never get the arrow on the hero. On the dark band the pair is ivory + light outline. */
export function CtaPair({
  ctas,
  second = "outline",
  bold = false,
  dark = false,
  className = "",
}: {
  ctas: { label: string; href: string }[];
  second?: Variant;
  bold?: boolean;
  dark?: boolean;
  className?: string;
}) {
  if (!ctas.length) return null;
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4 ${className}`}>
      {ctas.map((c, i) => (
        <Button key={c.label + c.href} href={c.href} variant={i === 0 ? (dark ? "white" : "primary") : dark ? "light" : second} bold={bold} arrow={i === 0 || second !== "sand"}>
          {c.label}
        </Button>
      ))}
    </div>
  );
}
