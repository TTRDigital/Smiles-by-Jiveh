import type { CardsBlock } from "@/lib/types";
import { richLength } from "@/lib/rich";
import { Display } from "@/components/ui/Display";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { ReadMore } from "@/components/ui/ReadMore";
import { CardSection } from "@/components/sections/Card";
import { ToneTiles } from "@/components/sections/ToneTiles";

/** Centered heading and text, then the cards as staggered tone tiles, or a short benefit list. */
export function CardsSection({ block }: { block: CardsBlock }) {
  return (
    <CardSection label={block.heading}>
      <div className="mx-auto max-w-[900px] text-center">
        <Display text={block.heading} className="text-[30px] leading-[1.15] md:text-[46px]" statementClassName="md:text-[42px]!" />
        <ReadMore fold={richLength(block.text) > 360} height={165} className="mx-auto mt-6 max-w-[760px] text-left md:text-center">
          <RichText value={block.text} className="text-[15px] leading-[1.8] [&_h4]:font-display [&_h4]:text-2xl md:text-base [&_ul]:text-left" />
        </ReadMore>
        {block.subheading ? <h3 className="mt-6 text-[24px] italic text-teal md:text-[28px]">{block.subheading}</h3> : null}
      </div>
      {block.cards?.length ? (
        block.layout === "list" ? (
          // Benefits as cards: an icon in a soft circle and the line beside it (TTR-4036).
          <ul className="mx-auto mt-6 grid max-w-[1150px] gap-2.5 sm:grid-cols-2 sm:gap-3 md:mt-10 md:gap-4 lg:grid-cols-3">
            {block.cards.map((c) => (
              <li key={c.title} className="flex items-center gap-4 rounded-[var(--radius-card)] bg-paper p-4 text-left text-[15px] leading-snug text-ink ring-1 ring-line md:p-6">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mist text-teal md:h-11 md:w-11">
                  <Icon name={c.icon && c.icon !== "hand-point-right" ? c.icon : "check"} className="h-5 w-5" strokeWidth={1.6} />
                </span>
                {c.title}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 md:mt-10">
            <ToneTiles cards={block.cards} columns={block.columns ?? 3} label={block.heading} />
          </div>
        )
      ) : null}
    </CardSection>
  );
}
