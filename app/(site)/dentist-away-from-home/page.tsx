import type { Metadata } from "next";
import { swapped } from "@/lib/content";
import { Community, communityMetadata } from "@/components/sections/Community";
import { snowbirds as page } from "@/lib/data/communities";

/* Snowbirds: "Dentist Away from Home" (Wellington, Palm Beach, West Palm Beach). Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = communityMetadata(page);

export default async function DentistAwayFromHomePage() {
  return <Community page={await swapped("/dentist-away-from-home/", page)} />;
}
