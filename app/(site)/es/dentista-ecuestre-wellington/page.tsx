import type { Metadata } from "next";
import { Community, communityMetadata } from "@/components/sections/Community";
import { PageReviews } from "@/components/sections/PageReviews";
import { equestrianEs as page } from "@/lib/data/communities";

/* Equestrian community page, Spanish. Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = communityMetadata(page);

export default function EquestrianSpanishPage() {
  return (
    <>
      <Community page={page} />
      <PageReviews />
    </>
  );
}
