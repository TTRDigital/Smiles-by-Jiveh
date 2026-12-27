import { Fragment } from "react";
import { TriangleAlert } from "lucide-react";
import { SAFETY_PHONE, type SafetyNote } from "@/lib/data/safety";

const CALL = `tel:+1${SAFETY_PHONE.replace(/\D/g, "")}`;

/** The words, with the practice's number and 911 as links to call: the capturing group keeps both in the split. */
const withCalls = (text: string) =>
  text.split(/(\(\d{3}\) \d{3}-\d{4}|911)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part === "911" ? "tel:911" : CALL} data-track={part === "911" ? undefined : "click_to_call"} className="whitespace-nowrap font-semibold text-ink underline underline-offset-4">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );

/** A safety note (lib/data/safety.ts): a plain bordered box, always open. */
export function SafetyNoteBox({ note, className = "" }: { note: SafetyNote; className?: string }) {
  return (
    <section aria-label={note.heading} className={`rounded-[20px] border border-sand-deep/40 border-l-4 border-l-sand-deep bg-paper px-5 py-5 md:px-7 md:py-6 ${className}`}>
      <h2 className="flex items-start gap-3 font-sans text-[17px] font-semibold leading-[1.4] tracking-normal text-ink md:text-[18px]">
        <TriangleAlert className="mt-[2px] h-5 w-5 shrink-0 text-sand-deep" strokeWidth={2} aria-hidden="true" />
        {note.heading}
      </h2>
      <div className="mt-3 space-y-4 text-[15px] leading-[1.7] md:text-[16px]">
        {note.items.map(({ title, text }) => (
          <div key={title ?? String(text)}>
            {title ? <h3 className="font-sans text-[15px] font-semibold leading-[1.5] tracking-normal text-ink md:text-[16px]">{withCalls(title)}</h3> : null}
            {Array.isArray(text) ? (
              <ul className="mt-1 list-disc space-y-1 pl-5 leading-[1.55] marker:text-sand-deep">
                {text.map((line) => (
                  <li key={line}>{withCalls(line)}</li>
                ))}
              </ul>
            ) : (
              <p>{withCalls(text)}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
