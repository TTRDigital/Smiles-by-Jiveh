import type { HomeContent, Img, Rich, SharedSections, SiteSettings, Testimonial } from "@/lib/types";
import type { Faq, Lang, Related, Section, Words } from "./content";

/** Everything the smiles-v2 design shows for one page or post. */
export type V2Page = {
  lang: Lang;
  t: Words;
  title: string;
  /** Small label above the title: the matching service's name, or the practice's. */
  eyebrow: string;
  photo: Img;
  doctor: Img;
  /** A post's date, written out. */
  date?: string;
  intro: Rich;
  sections: Section[];
  faq: Faq | null;
  beforeAfter: Img[];
  related: Related[];
  home: HomeContent;
  shared: SharedSections;
  settings: SiteSettings;
  /** The practice's Google reviews (English pages), shown above the closing band. */
  reviews?: Testimonial[];
};
