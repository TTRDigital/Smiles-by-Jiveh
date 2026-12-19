import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/schema";
import { JsonLd } from "@/components/ui/JsonLd";
import { Display } from "@/components/ui/Display";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { PackageCard, PackageNotes } from "@/components/sections/PackageCard";
import { PageReviews } from "@/components/sections/PageReviews";
import { packageLabels, weddingSmile as pkg, weddingSmilePage as page } from "@/lib/data/packages";

/*
 * The Wedding Smile Package, a page in the Cosmetic Dentistry menu (the practice's review of the new site, Dec 18,
 * 2026). Every word and price is from the practice's "Jiveh Aesthetics Specials" one-pager (lib/data/packages.ts).
 */

export const metadata: Metadata = pageMetadata(page.seo, page.path);

export default async function WeddingSmilePackagePage() {
  const settings = await getSiteSettings();
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Cosmetic Dentistry", path: "/cosmetic-dentistry/" },
          { name: pkg.name, path: page.path },
        ])}
      />

      <section aria-label={pkg.name} className="bg-cream">
        <div className="container-x pb-12 pt-10 text-center md:pb-16 md:pt-16">
          <Pill centered>{packageLabels.eyebrow}</Pill>
          <Display as="h1" text={pkg.name} className="mx-auto mt-6 max-w-[900px] text-[38px] leading-[1.06] md:text-[56px] lg:text-[64px]" />
          <span aria-hidden="true" className="mx-auto mt-8 block h-px w-20 bg-sand" />
          <p className="mx-auto mt-7 max-w-[640px] text-[16px] leading-[1.8] md:text-[18px]">{pkg.tagline}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Button href={settings.headerCta.href} className="w-full sm:w-auto">
              {settings.headerCta.label}
            </Button>
            <Button href={settings.phoneHref} variant="ghost" arrow={false} className="w-full sm:w-auto">
              {settings.phone}
            </Button>
          </div>
        </div>
      </section>

      <section aria-label={packageLabels.heading} className="container-x py-12 md:py-16">
        <div className="mx-auto max-w-[620px]">
          <PackageCard pkg={pkg} as="h2" />
        </div>
        <PackageNotes settings={settings} />
      </section>

      <PageReviews />
    </>
  );
}
