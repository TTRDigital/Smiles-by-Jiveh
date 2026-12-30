import { isDraftMode } from "@/lib/sanity/fetch";
import { DeferredScript } from "@/components/layout/DeferredScript";

/*
 * TTR OS's "Suggest a change" bar. It loads on Vercel previews and, on any Vercel deployment (the live site
 * included), while draft mode is on: draft mode is turned on only by a signed /api/preview link, which is how
 * clients open their TTR OS review pages. Normal visitors never get it, and the SiteGround static export never
 * has it. It does nothing unless the page was opened from the client's private review link (the link adds a
 * review token after #). The client highlights words on the draft and leaves notes for TTR; nothing on this
 * site changes. vercel.json's CSP already allows ttr-portal.vercel.app.
 */
export async function ReviewBar() {
  const show = process.env.VERCEL_ENV === "preview" || (!!process.env.VERCEL && (await isDraftMode()));
  // Loaded after hydration: the bar changes the page, and doing that before React hydrates is a mismatch (React #418).
  return show ? <DeferredScript src="https://ttr-portal.vercel.app/api/site/notes/bar" /> : null;
}
