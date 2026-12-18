/*
 * Jiveh Aesthetics Membership, word for word from the practice's one-pager
 * "2026_12_Jiveh_Aesthetics_Membership_one-pager.pdf" (Dec 2026).
 */

export type MembershipPlan = {
  name: string;
  tagline: string;
  price: string;
  priceNote: string;
  items: { label: string; fee: string }[];
  total: string;
  save: string;
};

export const membership = {
  eyebrow: "New for 2027 · Jiveh Aesthetics",
  heading: "Jiveh Aesthetics Membership",
  intro: "One annual membership for the care your smile needs all year. No claim forms, no waiting periods, no annual maximums. Just you and our team.",
  plans: [
    {
      name: "Preventive Care Plan",
      tagline: "For healthy gums and consistent, year-round care",
      price: "$645",
      priceNote: "per year, paid annually",
      items: [
        { label: "Exam with Dr. Jiveh", fee: "$150" },
        { label: "X-rays", fee: "$150" },
        { label: "2 healthy-mouth cleanings", fee: "$330" },
        { label: "1 emergency visit", fee: "$185" },
        { label: "Supersonic toothbrush", fee: "$80" },
      ],
      total: "$895",
      save: "$250",
    },
    {
      name: "Gum Health Plan",
      tagline: "For ongoing periodontal care, as recommended by Dr. Jiveh",
      price: "$1,095",
      priceNote: "per year, paid annually",
      items: [
        { label: "Exam with Dr. Jiveh", fee: "$150" },
        { label: "X-rays", fee: "$150" },
        { label: "4 periodontal maintenance cleanings", fee: "$940" },
        { label: "2 fluoride or hydroxyapatite", fee: "$120" },
        { label: "1 emergency visit", fee: "$185" },
        { label: "Supersonic toothbrush", fee: "$80" },
      ],
      total: "$1,625",
      save: "$530",
    },
  ] satisfies MembershipPlan[],
  perksHeading: "Every member also enjoys",
  perks: [
    { value: "10% off", text: "all products purchased at the practice" },
    { value: "5% off", text: "every procedure and treatment, including devices such as PerioProtect, night guards and sports guards" },
  ],
  founding: {
    label: "Founding member offer:",
    text: "the first five patients to join in January 2027 receive a complimentary professional at-home whitening kit.",
  },
  join: "To join, call 561-798-9997 for your exam with Dr. Jiveh.",
  phoneHref: "tel:5617989997",
  practice: "Jiveh Aesthetics, Cosmetic, Implant and Biological Dentistry · Dr. Farokh Jiveh, DDS",
  contact: "11989 Southern Boulevard, Royal Palm Beach, FL 33411 · admin@smilesbyjiveh.com · smilesbyjiveh.com",
  fine: "Not dental insurance: a direct membership agreement with our practice for the services listed. Renews automatically unless cancelled in writing one month before renewal. Non-refundable. Full terms in the membership agreement.",
  seo: {
    title: "Jiveh Aesthetics Membership - Royal Palm Beach, FL",
    description: "One annual membership for the care your smile needs all year. No claim forms, no waiting periods, no annual maximums. Just you and our team.",
  },
};
