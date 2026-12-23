/*
 * Jiveh Aesthetics Membership, word for word from the practice's
 * "Jiveh Aesthetics Membership — Website Copy" (Katrin, Dec 16, 2026, shared in Slack):
 * a membership section on the home page and a detailed membership page.
 * Words to avoid in anything added around it: insurance (except to contrast), coverage,
 * covered, policy, premium, deductible, "deal", "cheap", "special".
 */

export type MembershipPlan = {
  id: string;
  name: string;
  /** Home card: "$645 a year · a $895 value". */
  priceLine: string;
  /** Page: "$645 a year" and "(a $895 value)". */
  price: string;
  value: string;
  /** Home card line under the price. */
  tagline: string;
  /** Home card bullets. */
  highlights: string[];
  button: string;
  /** Page: who the plan is for. */
  description: string;
  /** Page: "Included each membership year". */
  included: string[];
};

const phone = "561-798-9997";

export const membership = {
  phone,
  phoneHref: "tel:5617989997",
  email: "admin@smilesbyjiveh.com",
  /** "Every page carries this line." */
  notInsurance: "The Jiveh Aesthetics Membership is not dental insurance. It is a direct membership agreement with our practice for the services listed.",

  home: {
    eyebrow: "New for 2027",
    heading: "Introducing the Jiveh Aesthetics Membership",
    subheading:
      "One thoughtful annual membership for the care your smile needs all year. No insurance company in between. No claim forms, no waiting periods, no annual maximums. Just you, our team, and dentistry that is never rushed.",
    launch: { label: "Founding member offer:", text: "the first five patients to join in January receive a complimentary professional at-home whitening kit." },
    mainButton: `Call to Join: ${phone}`,
    /** The website copy said "Compare the plans"; the practice dropped that section (Dec 18) and kept this one. */
    secondary: "Choose your membership",
    fine: "The Jiveh Aesthetics Membership is not dental insurance. It is a direct membership agreement with our practice for the services listed. Membership terms apply.",
  },

  plans: [
    {
      id: "preventive-care-plan",
      name: "Preventive Care Plan",
      priceLine: "$645 a year · a $895 value",
      price: "$645 a year",
      value: "a $895 value",
      tagline: "For healthy smiles that deserve to stay that way.",
      highlights: ["Exam and X-rays", "Two healthy-mouth cleanings", "One emergency visit", "Complimentary supersonic toothbrush", "10% off products and 5% off treatment"],
      button: "Explore the Preventive Care Plan",
      description:
        "For patients with healthy gums who want to keep their smile bright, clean and cared for all year. The Preventive Care Plan is our everyday membership for consistent, year-round care.",
      included: [
        "Exam with Dr. Jiveh",
        "X-rays",
        "Two healthy-mouth cleanings",
        "One emergency visit",
        "Complimentary supersonic toothbrush",
        "10% off products",
        "5% off all procedures, treatment and treatment devices, such as PerioProtect, night guards and sports guards",
      ],
    },
    {
      id: "gum-health-plan",
      name: "Gum Health Plan",
      priceLine: "$1,095 a year · a $1,625 value",
      price: "$1,095 a year",
      value: "a $1,625 value",
      tagline: "Dedicated care for gum health, because full-body health begins in the mouth.",
      highlights: [
        "Exam and X-rays",
        "Four periodontal maintenance cleanings",
        "Two fluoride or hydroxyapatite applications",
        "One emergency visit",
        "Complimentary supersonic toothbrush",
        "10% off products and 5% off treatment",
      ],
      button: "Explore the Gum Health Plan",
      description:
        "For patients whose gums need closer, ongoing attention. Gum health is connected to your overall health, and periodontal maintenance is one of the most important things you can do to protect both. The Gum Health Plan brings that care together in one membership.",
      included: [
        "Exam with Dr. Jiveh",
        "X-rays",
        "Four periodontal maintenance cleanings",
        "Two fluoride or hydroxyapatite applications to strengthen and protect enamel",
        "One emergency visit",
        "Complimentary supersonic toothbrush",
        "10% off products",
        "5% off all procedures, treatment and treatment devices, such as PerioProtect, night guards and sports guards",
      ],
    },
  ] satisfies MembershipPlan[],

  page: {
    heading: "The Jiveh Aesthetics Membership",
    subheading: "Exceptional dentistry, thoughtfully included. One annual membership, a full year of care, and a direct relationship with the team who knows your smile best.",
    button: `Call to Join: ${phone}`,
    intro: [
      "At Jiveh Aesthetics, Cosmetic, Implant and Biological Dentistry, we have always practiced dentistry on our patients’ terms rather than an insurance company’s. Dr. Farokh Jiveh sees one patient at a time, takes the time to listen, and plans care around your health and your goals, not around what a policy will approve.",
      "The Jiveh Aesthetics Membership brings that philosophy into a simple annual plan. Your preventive care for the year is included, your emergencies are looked after, and you enjoy member savings on products and treatment, all for one transparent fee.",
    ],
    middleman: {
      heading: "Dentistry without the middleman",
      text: "Many patients come to us after years of working around dental insurance. The membership is a different approach. It is not insurance. It is a direct agreement between you and our practice, so the things people find frustrating about insurance simply don’t apply:",
      points: [
        "No deductibles or co-pays on included care",
        "No annual maximums",
        "No waiting periods: your benefits begin the day you join",
        "No claim forms, pre-authorizations or denials",
        "No one but you and Dr. Jiveh deciding what care is right for you",
      ],
    },
    chooseHeading: "Choose your membership",
    includedLabel: "Included each membership year:",
    compare: {
      heading: "Compare the plans",
      rows: [
        ["Annual membership", "$645", "$1,095"],
        ["Value of included care", "$895", "$1,625"],
        ["Exam with Dr. Jiveh", "Included", "Included"],
        ["X-rays", "Included", "Included"],
        ["Cleanings", "2 healthy-mouth cleanings", "4 periodontal maintenance cleanings"],
        ["Fluoride or hydroxyapatite", "Not included", "2 applications"],
        ["Emergency visit", "1", "1"],
        ["Supersonic toothbrush", "Complimentary", "Complimentary"],
        ["Products", "10% off", "10% off"],
        ["Treatment and treatment devices", "5% off", "5% off"],
        ["Best for", "Healthy gums, preventive care", "Ongoing gum care and periodontal maintenance"],
      ] as [string, string, string][],
    },
    worth: {
      heading: "What your membership is worth",
      text: "At our regular fees, the care included in each plan adds up as follows.",
      columns: ["Included care", "Regular fee", "Preventive Care Plan", "Gum Health Plan"],
      rows: [
        ["Exam with Dr. Jiveh", "$150", "Included", "Included"],
        ["X-rays", "$150", "Included", "Included"],
        ["Healthy-mouth cleanings", "$165 each", "2 ($330)", "—"],
        ["Periodontal maintenance cleanings", "$235 each", "—", "4 ($940)"],
        ["Fluoride or hydroxyapatite treatments", "$60 each", "—", "2 ($120)"],
        ["Emergency visit", "$185", "1", "1"],
        ["Supersonic toothbrush", "$80", "Included", "Included"],
      ] as [string, string, string, string][],
      totals: [
        ["Total value", "", "$895", "$1,625"],
        ["Your membership", "", "$645 a year", "$1,095 a year"],
        ["You save", "", "$250", "$530"],
      ] as [string, string, string, string][],
    },
    which: {
      heading: "Which plan is right for me?",
      text: "You don’t have to decide alone. Every membership begins with an exam with Dr. Jiveh. If your gums are healthy, he will recommend the Preventive Care Plan. If your exam shows a need for periodontal maintenance, the Gum Health Plan gives you the care you need. Either way, we will never suggest more than you need.",
    },
    founding: {
      heading: "Founding member offer",
      text: "To celebrate the launch, the first five patients to join in January 2027 will receive a complimentary professional at-home whitening kit, so you can begin the year with an even brighter smile.",
    },
    join: {
      heading: "How to join",
      steps: [
        { lead: "Call us", text: `at ${phone} to schedule your exam with Dr. Jiveh.` },
        { lead: "Meet Dr. Jiveh.", text: "Your exam determines whether the Preventive Care Plan or the Gum Health Plan is right for you." },
        { lead: "Sign and pay.", text: "Review and sign your membership agreement and complete your annual payment at the office." },
        { lead: "Enjoy your year of care.", text: "Your benefits begin right away, and your supersonic toothbrush is yours to take home." },
      ],
    },
    faqHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Is this dental insurance?",
        answer:
          "No. The Jiveh Aesthetics Membership is a direct membership agreement with our practice. You pay one annual fee, and the services listed are included for the membership year. It is designed for patients who prefer a simple, direct relationship with their dentist.",
      },
      {
        question: "I’m already a patient. Can I join?",
        answer: "Absolutely. The membership was created with our current patients in mind. It is a wonderful way to plan your care for the year and enjoy member savings along the way.",
      },
      {
        question: "I’m new to Jiveh. Is this a good way to start?",
        answer: "Yes. The membership is the best way to begin with us. Your first visit includes your exam and X-rays, so you start with a complete picture of your oral health.",
      },
      { question: "When do my benefits start?", answer: "The day your agreement is signed and your membership is active. There are no waiting periods." },
      {
        question: "What does the 5% off treatment include?",
        answer:
          "Member savings apply to all treatment provided at our office, from fillings and crowns to cosmetic, implant and restorative care, plus treatment devices such as PerioProtect, night guards and sports guards, with no exceptions. Our team will always show your member price before treatment begins.",
      },
      {
        question: "What if I need more than one emergency visit?",
        answer: "Additional emergency visits are available at our regular fees, and your member savings still apply to any treatment.",
      },
      { question: "How do I pay?", answer: "The membership is paid once a year, at enrollment: $645 for the Preventive Care Plan or $1,095 for the Gum Health Plan." },
      {
        question: "Does my membership renew?",
        answer:
          "Yes. Memberships renew automatically each year so your care continues without interruption. To cancel, simply let us know in writing at least one month before your renewal date. Membership fees are non-refundable.",
      },
      { question: "Who can join?", answer: "Memberships are for adults 18 and older." },
      {
        question: "Can I share my membership with family?",
        answer: "Each membership is personal to one patient. Family members 18 and older are welcome to join with a membership of their own.",
      },
    ],
    fineHeading: "Fine print",
    fine: "The Jiveh Aesthetics Membership is not dental insurance. It is a direct membership agreement with Jiveh Aesthetics, Cosmetic, Implant and Biological Dentistry, valid only at our office, for the services listed. Members must be 18 or older. Your plan is determined by Dr. Jiveh at an initial exam. Memberships are paid annually and renew automatically unless cancelled in writing at least one month before renewal. Fees are non-refundable and non-transferable. Unused services do not carry over. Member savings cannot be combined with other offers. The founding member offer is limited to the first five patients enrolled in January 2027. Full terms are provided in the membership agreement.",
    footer: {
      lead: "Questions? We would love to hear from you.",
      address: "11989 Southern Boulevard, Royal Palm Beach, FL 33411.",
    },
  },

  seo: {
    title: "The Jiveh Aesthetics Membership - Royal Palm Beach, FL",
    description: "Exceptional dentistry, thoughtfully included. One annual membership, a full year of care, and a direct relationship with the team who knows your smile best.",
  },
};
