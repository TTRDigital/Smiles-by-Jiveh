import type { Metadata } from "next";
import { swapped } from "@/lib/content";
import { permanentRedirect } from "next/navigation";
import { Community, communityMetadata } from "@/components/sections/Community";
import { equestrian, equestrianEs as page } from "@/lib/data/communities";
import { spanishEquestrianOnHold } from "@/lib/data/on-hold";

/* Equestrian community page, Spanish. Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = spanishEquestrianOnHold ? {} : communityMetadata(page);

export default async function EquestrianSpanishPage() {
  // Someone may already have this address. Temporary, so that no browser remembers it once the page is back.
  if (spanishEquestrianOnHold) permanentRedirect(equestrian.path);
  return <Community page={await swapped("/es/dentista-ecuestre-wellington/", page)} />;
}
