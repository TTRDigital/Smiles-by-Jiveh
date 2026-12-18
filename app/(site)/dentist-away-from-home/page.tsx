import type { Metadata } from "next";
import { Community, communityMetadata } from "@/components/sections/Community";
import { PageReviews } from "@/components/sections/PageReviews";
import { snowbirds as page } from "@/lib/data/communities";

/* Snowbirds: "Dentist Away from Home" (Wellington, Palm Beach, West Palm Beach). Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = communityMetadata(page);

export default function DentistAwayFromHomePage() {
  return (
    <>
      <Community page={page} />
      <PageReviews />
    </>
  );
}
