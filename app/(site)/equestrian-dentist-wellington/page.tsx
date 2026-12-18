import type { Metadata } from "next";
import { Community, communityMetadata } from "@/components/sections/Community";
import { PageReviews } from "@/components/sections/PageReviews";
import { equestrian as page } from "@/lib/data/communities";

/* Equestrian community page, English. Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = communityMetadata(page);

export default function EquestrianPage() {
  return (
    <>
      <Community page={page} />
      <PageReviews />
    </>
  );
}
