import type { Metadata } from "next";
import { swapped } from "@/lib/content";
import { Community, communityMetadata } from "@/components/sections/Community";
import { equestrian as page } from "@/lib/data/communities";

/* Equestrian community page, English. Draft copy, sent to the practice for approval (lib/data/communities.ts). */
export const metadata: Metadata = communityMetadata(page);

export default async function EquestrianPage() {
  return <Community page={await swapped("/equestrian-dentist-wellington/", page)} />;
}
