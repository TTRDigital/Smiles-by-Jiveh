/*
 * The two treatment packages from the practice's "Jiveh Aesthetics Specials" one-pager (Katrin, Dec 18, 2026, in
 * Slack). Words and prices as on the one-pager. The one-pager's offer dates are still blank ([START DATE] through
 * [END DATE]), so both packages stay off the site until the practice sends them (lib/data/on-hold.ts).
 */
export type TreatmentPackage = {
  name: string;
  tagline: string;
  price: string;
  included: { title: string; note: string; fee: string }[];
  totalValue: string;
  saving: string;
  extra?: string;
};

export const packages: Record<"tmj" | "wedding", TreatmentPackage> = {
  tmj: {
    name: "TMJ Relief Package",
    tagline: "For jaw pain, clenching and grinding: a step-by-step plan to help your jaw rest and recover",
    price: "$1,900",
    included: [
      { title: "Jaw (TMJ) exam with Dr. Jiveh", note: "A close look at your jaw joints, muscles and bite", fee: "$300" },
      { title: "Deprogrammer", note: "A temporary mouthpiece that lets tight jaw muscles relax, for quick comfort and a clearer diagnosis", fee: "$350" },
      { title: "3 laser therapy sessions", note: "Gentle, drug-free light therapy to ease soreness and muscle tension ($500 each)", fee: "$1,500" },
      { title: "Custom night guard", note: "Made for your bite, to protect teeth and jaw from nighttime grinding", fee: "$850" },
    ],
    totalValue: "$3,000",
    saving: "$1,100",
  },
  wedding: {
    name: "Wedding Smile Package",
    tagline: "A brighter, polished smile for your big day and every photo after it",
    price: "$1,800",
    included: [
      { title: "Exam and cosmetic consultation with Dr. Jiveh", note: "Includes an intraoral scan: a quick 3D digital picture of your teeth, no messy impressions", fee: "$325" },
      { title: "Professional cleaning", note: "Includes a fluoride or hydroxyapatite treatment to strengthen enamel", fee: "$250" },
      { title: "KöR whitening system", note: "Professional whitening for a noticeably brighter smile", fee: "$1,295" },
      { title: "Smile refinement", note: "Gentle enamel shaping that smooths small chips and uneven edges in one quick visit", fee: "$230" },
    ],
    totalValue: "$2,100",
    saving: "$300",
    extra: "Plus 10% off any additional cosmetic treatment you choose, or a deep cleaning if your exam shows you need one.",
  },
};

export const packageGoodToKnow = [
  { title: "Book anytime", text: "Buy your package whenever it suits you, and we will plan your visits together." },
  { title: "One year to use it", text: "All package services must be used within one year of your purchase date." },
];

export const packageFine =
  "Services are provided after an exam and only when Dr. Jiveh finds them right for you. Individual results vary and are not guaranteed. Regular fees shown are minimum fees only. Services must be used within one year of purchase.";
