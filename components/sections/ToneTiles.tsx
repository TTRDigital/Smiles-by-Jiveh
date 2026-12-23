import type { Card } from "@/lib/types";
import { Icon } from "@/components/ui/Icon";
import { StackCards } from "@/components/ui/StackCards";

/* Soft tones in turn: teal mist, paper, the light teal gradient, warm cream. */
const tones = [
  { tile: "bg-mist", num: "text-teal", icon: "text-teal" },
  { tile: "bg-paper ring-1 ring-line", num: "text-teal", icon: "text-teal" },
  { tile: "bg-[linear-gradient(165deg,#dcc7a4,#c9a574)]", num: "text-heading", icon: "text-heading" },
  { tile: "bg-cream", num: "text-sand-deep", icon: "text-sand-deep" },
];

const cols = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as const;

/**
 * Service and approach cards as larger tiles (TTR-4016): each on its own soft tone panel, the title large over it, a
 * small line icon and number at the top, and on desktop every other tile set lower so the row is staggered rather than
 * a grid of icon circles. On phones the tiles stack over one another as you scroll (the home page's card stack,
 * TTR-4036), each with a soft shadow.
 */
export function ToneTiles({ cards, columns = 3, label }: { cards: Card[]; columns?: 2 | 3 | 4; label?: string }) {
  const n = Math.min(4, Math.max(2, cards.length === 4 ? 4 : columns)) as 2 | 3 | 4;
  // One row only is staggered; with two or more rows (Dental Cleanings: 6 cards) the boxes line up (Katrin, Dec 18).
  const stagger = n > 2 && cards.length <= n;
  return (
    <StackCards
      phoneOnly
      label={label ?? "Cards"}
      className={`md:grid md:grid-cols-2 md:gap-5 lg:gap-6 ${cols[n]} ${stagger ? "lg:pb-8" : ""}`}
      innerClassName="h-full"
    >
      {cards.map((c, i) => {
        const t = tones[i % tones.length];
        return (
          <div
            key={c.title}
            className={`flex h-full min-h-[260px] flex-col rounded-[var(--radius-card)] p-7 shadow-[0_30px_60px_-34px_rgb(36_56_61/0.45)] md:min-h-[340px] md:p-9 md:shadow-none ${t.tile} ${stagger && i % 2 ? "lg:translate-y-8" : ""}`}
          >
            <div className="flex items-center justify-between">
              <span aria-hidden="true" className={`font-display text-[20px] italic before:content-[attr(data-n)] ${t.num}`} data-n={String(i + 1).padStart(2, "0")} />
              {c.icon ? <Icon name={c.icon} className={`h-6 w-6 ${t.icon}`} strokeWidth={1.2} /> : null}
            </div>
            {/* Two or more rows (Dental Cleanings: 6 boxes): every heading starts at the same height, so the boxes and their text line up across a row
                (Katrin, Dec 18: "boxes 2 and 5 are out of alignment, box 6 the text is out of alignment"). One row keeps the words at the bottom. */}
            <h3 className={`${cards.length > n ? "" : "mt-auto "}pt-10 text-[25px] leading-[1.15] md:pt-14 md:text-[30px]`}>{c.title}</h3>
            <span aria-hidden="true" className="mt-5 block h-px w-12 bg-ink/25" />
            {c.text ? <p className="mt-5 text-[14.5px] leading-[1.75] text-ink">{c.text}</p> : null}
            {c.href ? (
              <a
                href={c.href}
                {...(c.href.startsWith("http") ? { target: "_blank", rel: "nofollow noopener" } : {})}
                className="mt-4 text-[14.5px] font-semibold text-teal-deep underline decoration-1 underline-offset-4 hover:text-ink"
              >
                {c.linkLabel || "Learn more →"}
              </a>
            ) : null}
          </div>
        );
      })}
    </StackCards>
  );
}
