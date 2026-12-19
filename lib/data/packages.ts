/*
 * The practice's treatment packages, word for word from its "Jiveh Aesthetics Specials" one-pager (sent with the
 * practice's review of the new site, Dec 18, 2026). Prices, items and fine print are the one-pager's own.
 * Left out: the fine print's "Package pricing offered [START DATE] through [END DATE]", whose dates the one-pager
 * leaves blank; the rest of that sentence ("services must be used within one year of purchase") is kept.
 * The offer dates are to come from the practice and belong in packageFinePrint before these prices go live: Florida's
 * dental advertising rules ask an advertised reduced fee to state the dates it is offered.
 */

export type PackageItem = { name: string; detail: string; fee: string };

export type TreatmentPackage = {
  id: string;
  name: string;
  tagline: string;
  price: string;
  items: PackageItem[];
  total: string;
  /** An extra offer under the total, its first words in bold. */
  extra?: { lead: string; text: string };
  save: string;
};

export const packageLabels = {
  eyebrow: "Treatment packages · Jiveh Aesthetics",
  heading: "Jiveh Aesthetics Specials",
  price: "package price",
  included: "Included",
  fee: "Regular fee",
  total: "Total value",
  save: "You save",
  goodToKnow: "Good to know",
  book: "To book, call",
};

export const tmjRelief: TreatmentPackage = {
  id: "tmj-relief-package",
  name: "TMJ Relief Package",
  tagline: "For jaw pain, clenching and grinding: a step-by-step plan to help your jaw rest and recover",
  price: "$1,900",
  items: [
    { name: "Jaw (TMJ) exam with Dr. Jiveh", detail: "A close look at your jaw joints, muscles and bite", fee: "$300" },
    { name: "Deprogrammer", detail: "A temporary mouthpiece that lets tight jaw muscles relax, for quick comfort and a clearer diagnosis", fee: "$350" },
    { name: "3 laser therapy sessions", detail: "Gentle, drug-free light therapy to ease soreness and muscle tension ($500 each)", fee: "$1,500" },
    { name: "Custom night guard", detail: "Made for your bite, to protect teeth and jaw from nighttime grinding", fee: "$850" },
  ],
  total: "$3,000",
  save: "$1,100",
};

export const weddingSmile: TreatmentPackage = {
  id: "wedding-smile-package",
  name: "Wedding Smile Package",
  tagline: "A brighter, polished smile for your big day and every photo after it",
  price: "$1,800",
  items: [
    {
      name: "Exam and cosmetic consultation with Dr. Jiveh",
      detail: "Includes an intraoral scan: a quick 3D digital picture of your teeth, no messy impressions",
      fee: "$325",
    },
    { name: "Professional cleaning", detail: "Includes a fluoride or hydroxyapatite treatment to strengthen enamel", fee: "$250" },
    { name: "KöR whitening system", detail: "Professional whitening for a noticeably brighter smile", fee: "$1,295" },
    { name: "Smile refinement", detail: "Gentle enamel shaping that smooths small chips and uneven edges in one quick visit", fee: "$230" },
  ],
  total: "$2,100",
  extra: { lead: "Plus 10% off", text: "any additional cosmetic treatment you choose, or a deep cleaning if your exam shows you need one." },
  save: "$300",
};

export const goodToKnow = [
  { heading: "Book anytime", text: "Buy your package whenever it suits you, and we will plan your visits together." },
  { heading: "One year to use it", text: "All package services must be used within one year of your purchase date." },
];

export const packageFinePrint =
  "Services are provided after an exam and only when Dr. Jiveh finds them right for you. Individual results vary and are not guaranteed. Regular fees shown are minimum fees only. Services must be used within one year of purchase.";

/** The Wedding Smile Package page, at /wedding-smile-package/ (in the Cosmetic Dentistry menu, the practice's review, Dec 18). */
export const weddingSmilePage = {
  path: "/wedding-smile-package/",
  seo: {
    title: "Wedding Smile Package - Jiveh Aesthetics",
    description: "Wedding Smile Package: a brighter, polished smile for your big day and every photo after it. Exam and cosmetic consultation, professional cleaning, KöR whitening and smile refinement.",
  },
};

/** Teeth Whitening: the line under the KöR block that points to the package KöR is part of (the practice's review, Dec 18). */
export const korPackageLine = { text: "The KöR whitening system is included in our", link: weddingSmile.name, href: weddingSmilePage.path };
