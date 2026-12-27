import { Fragment } from "react";
import { TriangleAlert } from "lucide-react";
import { SAFETY_PHONE, type SafetyNote } from "@/lib/data/safety";

const CALL = `tel:+1${SAFETY_PHONE.replace(/\D/g, "")}`;

/** A safety note (lib/data/safety.ts): a plain bordered box, always open, with the practice's number and 911 as links to call. */
export function SafetyNoteBox({ note, className = "" }: { note: SafetyNote; className?: string }) {
  return (
    <section aria-label={note.heading} className={`rounded-[20px] border border-sand-deep/40 border-l-4 border-l-sand-deep bg-paper px-5 py-5 md:px-7 md:py-6 ${className}`}>
      <h2 className="flex items-start gap-3 font-sans text-[17px] font-semibold leading-[1.4] tracking-normal text-ink md:text-[18px]">
        <TriangleAlert className="mt-[2px] h-5 w-5 shrink-0 text-sand-deep" strokeWidth={2} aria-hidden="true" />
        {note.heading}
      </h2>
      <div className="mt-3 space-y-4 text-[15px] leading-[1.7] md:text-[16px]">
        {note.items.map((item) => (
          <div key={item.text}>
            {item.title ? <h3 className="font-sans text-[15px] font-semibold leading-[1.5] tracking-normal text-ink md:text-[16px]">{item.title}</h3> : null}
            <p>
              {/* The capturing group keeps the practice's number and 911 in the split, so each becomes a link. */}
              {item.text.split(/(\(\d{3}\) \d{3}-\d{4}|911)/).map((part, i) =>
                i % 2 ? (
                  <a key={i} href={part === "911" ? "tel:911" : CALL} data-track={part === "911" ? undefined : "click_to_call"} className="whitespace-nowrap font-semibold text-ink underline underline-offset-4">
                    {part}
                  </a>
                ) : (
                  <Fragment key={i}>{part}</Fragment>
                ),
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
