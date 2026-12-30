import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { FORMER_NAME, LICENSE_LINE } from "@/lib/site";
import { FooterColumn } from "@/components/layout/FooterColumn";
import { images } from "@/lib/data/images";

function Contact({ href, icon, children }: { href?: string; icon: React.ReactNode; children: React.ReactNode }) {
  const inner = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal text-ivory">{icon}</span>
      <span className="text-[14.5px] leading-[1.65] text-ink">{children}</span>
    </>
  );
  return href ? (
    <a href={href} className="flex min-h-11 items-center gap-4 transition-colors hover:[&>span:last-child]:text-teal" data-track={href.startsWith("tel:") ? "click_to_call" : undefined}>
      {inner}
    </a>
  ) : (
    <div className="flex items-center gap-4">{inner}</div>
  );
}

/** Ivory footer: the logo exactly as supplied and the contact details, the three treatment columns, then the copyright bar. */
export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  const address = `${settings.street}, ${settings.city}, ${settings.region} ${settings.postalCode}`;
  return (
    <footer className="relative bg-ivory text-ink">
      <span aria-hidden="true" className="block h-1.5 bg-[linear-gradient(90deg,#c9a574,#bf9a68_45%,#000000)]" />
      <div className="container-x grid gap-12 pb-14 pt-16 md:grid-cols-2 md:pt-20 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-10">
        <div className="lg:pr-10">
          <Link href="/" aria-label="Jiveh Aesthetics home" className="inline-block">
            <Image src={images.logoMain.src} alt={settings.logo.alt || settings.name} width={images.logoMain.width} height={images.logoMain.height} sizes="220px" className="h-[70px] w-auto lg:h-[64px]" />
          </Link>
          <div className="mt-8 grid gap-2">
            <Contact href={settings.phoneHref} icon={<Phone className="h-4 w-4" strokeWidth={1.5} />}>
              {settings.phone}
            </Contact>
            <Contact href={`mailto:${settings.email}`} icon={<Mail className="h-4 w-4" strokeWidth={1.5} />}>
              {settings.email}
            </Contact>
            <Contact href={settings.mapsUrl} icon={<MapPin className="h-4 w-4" strokeWidth={1.5} />}>
              <span className="block max-w-[14rem]">{address}</span>
            </Contact>
          </div>
        </div>
        <div className="grid border-t border-line md:contents">
          {settings.footerColumns.map((col) => (
            <FooterColumn key={col.title} title={col.title} links={col.links} />
          ))}
        </div>
      </div>
      <div className="container-x border-t border-line">
        <div className="flex flex-col items-center gap-2 py-6 text-center text-[13px] text-muted md:flex-row md:justify-between">
          <p>
            {settings.copyright.replace("{year}", String(year))}{" "}
            <span className="whitespace-nowrap">Formerly {FORMER_NAME}.</span>{" "}
            <Link href="/privacy-policy/" className="ml-1 text-ink underline decoration-teal/40 underline-offset-4 hover:text-teal hover:decoration-teal">
              Privacy Policy
            </Link>
            <span className="mt-1 block md:text-left">{LICENSE_LINE}</span>
          </p>
          {settings.credit.href ? (
            <a href={settings.credit.href} target="_blank" rel="noopener" className="hover:text-teal hover:underline">
              {settings.credit.label}
            </a>
          ) : (
            <p>{settings.credit.label}</p>
          )}
        </div>
      </div>
    </footer>
  );
}
