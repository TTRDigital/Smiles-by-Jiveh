import type { Img } from "../types";

/* Local photos in /public/images, copied from the live site with metadata removed. Edit alt text here. */

export const images = {
  logo: { src: "/images/brand/logo-jiveh-aesthetics.png", alt: "Jiveh Aesthetics", width: 1000, height: 331 },
  // The main logo, with the tagline (Katrin, Dec 28: "The main logo is this:"): the header from tablets up. Phones keep the name-only logo above, where the tagline would be too small to read.
  logoMain: { src: "/images/brand/logo-jiveh-aesthetics-main.png", alt: "Jiveh Aesthetics", width: 1000, height: 431 },
  favicon: { src: "/images/brand/icon-jiveh-aesthetics-192.png", alt: "Jiveh Aesthetics", width: 192, height: 192 },
  // The team photo's file had the old "Smiles By Jiveh" logo printed across its lower part (Dec 23, 2026): both copies below are cut above it.
  // Wide, for the home banner only.
  heroVideoPoster: { src: "/images/home/team-banner.webp", alt: "Dr. Farokh Jiveh and the Jiveh Aesthetics team in the office", width: 2560, height: 888 },
  // The same photo closer in, for the pages, and for link previews and Google (1200 by 630).
  // The link preview for pages without a photo of their own: the Jiveh Aesthetics main logo on black (brand kit, color-on-dark), 1200 by 630
  shareLogo: { src: "/images/brand/share-jiveh-aesthetics.png", alt: "Jiveh Aesthetics: cosmetic, implant and biological dentistry", width: 1200, height: 630 },
  teamFrontDesk: { src: "/images/home/team-front-desk.jpg", alt: "Dr. Farokh Jiveh and the Jiveh Aesthetics team in the office", width: 1200, height: 630 },
  ctaBand: { src: "/images/home/cta-banner.webp", alt: "Smiling patient at a dental checkup, with gloved hands holding dental tools", width: 1935, height: 812 },
  homeConsultation: { src: "/images/home/consultation.webp", alt: "Smiling patient during a consultation at Jiveh Aesthetics", width: 1402, height: 1122 },
  drJiveh: { src: "/images/team/dr-farokh-jiveh.jpg", alt: "Dr. Farokh Jiveh", width: 1121, height: 1403 },
  drJivehTreating: { src: "/images/team/dr-jiveh-treating-patient.jpg", alt: "Dr. Farokh Jiveh wearing loupes while treating a patient", width: 1024, height: 1536 },
  teamCollage: { src: "/images/team/team-collage.jpg", alt: "Collage of Dr. Farokh Jiveh with the Jiveh Aesthetics team and patients", width: 1440, height: 1080 },
  teamGroup: { src: "/images/team/team-group.jpg", alt: "Dr. Farokh Jiveh and the Jiveh Aesthetics team in front of the office logo", width: 2000, height: 1000 },
  hygienistTreating: { src: "/images/team/hygienist-treating-patient.webp", alt: "Jiveh Aesthetics team member treating a patient", width: 1024, height: 1536 },
  serviceCosmetic: { src: "/images/treatments/cosmetic-dentistry.webp", alt: "Smiling woman with a natural-looking smile", width: 1536, height: 1024 },
  serviceVeneers: { src: "/images/treatments/porcelain-veneers.jpg", alt: "Smiling woman with a bright, natural smile", width: 1537, height: 1023 },
  serviceAllOnX: { src: "/images/treatments/all-on-x-patient.jpg", alt: "Smiling woman with a confident smile", width: 561, height: 338 },
  serviceAlignment: { src: "/images/treatments/clear-aligners.jpg", alt: "Smiling man holding a clear aligner", width: 1492, height: 1054 },
  serviceSurgical: { src: "/images/treatments/surgical-implant-rehabilitation.webp", alt: "Smiling woman seated in a bright dental office", width: 1023, height: 1537 },
  // Cut left of a cup and a book with the old name on them (Dec 23, 2026).
  generalHero: { src: "/images/treatments/general-dentistry-visit.webp", alt: "Patient reviewing her smile plan on a tablet with the dentist", width: 1422, height: 916 },
  generalCta: { src: "/images/treatments/general-dentistry-consultation.webp", alt: "Smiling patient talking with the dentist", width: 1692, height: 929 },
  hygieneVisit: { src: "/images/treatments/dental-cleaning.webp", alt: "Smiling patient in the dental chair with a hygienist", width: 1536, height: 1024 },
  bridgesHero: { src: "/images/treatments/dental-bridges.webp", alt: "Smiling man with before and after photos of a dental bridge closing a gap", width: 1536, height: 1024 },
  crownsHero: { src: "/images/treatments/dental-crowns.webp", alt: "Smiling man with before and after photos of a dental crown", width: 1536, height: 1024 },
  // Dr. Jiveh, Dec 8: no whitening-light photo anywhere (he uses KöR, not a light; the photo is deceiving). The practice's own team photo instead.
  whiteningHero: { src: "/images/team/team-group.jpg", alt: "Dr. Farokh Jiveh and the Jiveh Aesthetics team in front of the office logo", width: 2000, height: 1000 },
  cosmeticCta: { src: "/images/treatments/smiling-man.webp", alt: "Smiling man with a confident smile", width: 1660, height: 947 },
  fillingsBeforeAfter: {
    src: "/images/treatments/tooth-colored-filling-before-after.jpg",
    alt: "Molar with an old metal filling before, and a tooth-colored filling after",
    width: 1536,
    height: 1024,
  },
  crownFillingBeforeAfter: {
    src: "/images/treatments/crown-filling-before-after.jpg",
    alt: "Before and after: a broken metal filling replaced with a tooth-colored restoration",
    width: 1541,
    height: 1021,
  },
  implantModel: { src: "/images/treatments/dental-implant-model.webp", alt: "Dental implant model showing the implant post and crown", width: 1536, height: 1024 },
  gumHealth: {
    src: "/images/treatments/gum-health-connection.webp",
    alt: "Illustration of how gum disease is linked to heart disease, diabetes, stroke and other conditions",
    width: 1536,
    height: 1024,
  },
  gumHealthBody: { src: "/images/treatments/gum-health-overall-health.webp", alt: "Why Gum Health Matters to Your Overall Health", width: 1024, height: 1536 },
  salivaTesting: { src: "/images/treatments/saliva-testing.webp", alt: "Advanced Testing for Personalized Periodontal Care", width: 894, height: 499 },
  perioProtect: { src: "/images/treatments/perio-protect.webp", alt: "Precision Periodontal Therapy with Perio Protect®", width: 2000, height: 1334 },
  laserHero: { src: "/images/treatments/fotona-laser.webp", alt: "Patient wearing protective glasses during Fotona laser treatment", width: 1536, height: 1024 },
  sleepApneaHero: { src: "/images/treatments/sleep-apnea.webp", alt: "Man snoring in bed while his partner covers her ears with a pillow", width: 1536, height: 1024 },
  tmjHero: { src: "/images/treatments/tmj-jaw-pain.webp", alt: "Man holding his jaw in pain", width: 1510, height: 1042 },
  oralSurgeryHero: { src: "/images/treatments/oral-surgery.jpg", alt: "Implant model and dental instruments beside a panoramic X-ray", width: 1536, height: 1024 },
  rootCanalHero: { src: "/images/treatments/root-canal.jpg", alt: "Root canal treatment display showing the stages of a root canal", width: 1536, height: 1024 },
  sedationHero: { src: "/images/treatments/sedation-dentistry.jpg", alt: "Sedation dentistry display with a relaxed patient", width: 1536, height: 1024 },
  denturesHero: { src: "/images/treatments/dentures.jpg", alt: "Smiling older man with a full, natural-looking smile", width: 1536, height: 1024 },
  smileMakeoverHero: {
    src: "/images/treatments/smile-makeover-shade-guide.webp",
    alt: "Smiling woman having her tooth shade matched with a shade guide",
    width: 1024,
    height: 1024,
  },
  invisalignHero: { src: "/images/treatments/invisalign.jpg", alt: "Smiling woman holding an Invisalign clear aligner", width: 1333, height: 1180 },
  wornTeethBeforeAfter: { src: "/images/before-after/worn-teeth.jpg", alt: "Before and after: worn teeth restored", width: 1000, height: 1327 },
  baAllOnXWoman: { src: "/images/before-after/all-on-x-woman.jpg", alt: "All-on-X patient smiling, with her teeth before and after treatment", width: 1000, height: 906 },
  baAllOnXMan: { src: "/images/before-after/all-on-x-man.jpg", alt: "All-on-X patient smiling, with his teeth before and after treatment", width: 1000, height: 972 },
  baSmileStack: { src: "/images/before-after/reconstruction-smile.jpg", alt: "Before and after: smile rebuilt with reconstructive dentistry", width: 1000, height: 922 },
  baFullMouthGrid: {
    src: "/images/before-after/full-mouth-reconstruction-man.jpg",
    alt: "Full mouth reconstruction patient before and after, face and teeth",
    width: 1610,
    height: 1001,
  },
  baPortrait: { src: "/images/before-after/smile-makeover-woman.jpg", alt: "Smile makeover patient before and after", width: 2000, height: 1066 },
  baFrontTeeth: { src: "/images/before-after/front-teeth.jpg", alt: "Before and after: broken, discolored front teeth restored", width: 1200, height: 630 },
  baPortraitCurly: { src: "/images/before-after/portrait-woman.jpg", alt: "Patient portrait before and after her smile makeover", width: 1000, height: 1475 },
  // Cut above the old logo that was printed in the bottom left corner (Dec 23, 2026).
  compare1: { src: "/images/before-after/smile-pair-1.webp", alt: "Before and after smile transformation by Jiveh Aesthetics", width: 1080, height: 1184 },
  compare2: { src: "/images/before-after/smile-pair-2.webp", alt: "Before and after porcelain veneers by Jiveh Aesthetics", width: 1080, height: 1184 },
  compare3: { src: "/images/before-after/smile-pair-3.webp", alt: "Before and after smile enhancement by Jiveh Aesthetics", width: 1080, height: 1184 },
  compare4: { src: "/images/before-after/smile-pair-4.webp", alt: "Before and after smile transformation by Jiveh Aesthetics", width: 1080, height: 1184 },
  veneersMobile1: { src: "/images/before-after/veneers-mobile-1.jpg", alt: "Before and after porcelain veneers", width: 900, height: 1096 },
  veneersMobile2: { src: "/images/before-after/veneers-mobile-2.jpg", alt: "Before and after smile transformation", width: 900, height: 1149 },
  veneersMobile3: { src: "/images/before-after/veneers-mobile-3.jpg", alt: "Before and after porcelain veneers", width: 900, height: 1131 },
  veneersMobile4: { src: "/images/before-after/veneers-mobile-4.jpg", alt: "Before and after smile enhancement", width: 900, height: 1151 },
} satisfies Record<string, Img>;

export type ImageKey = keyof typeof images;

/*
 * Self-hosted banner video for the home page. Leave empty to use the YouTube link from the CMS (which YouTube may
 * refuse to play; the banner photo then stays). To use a file: put hero.mp4 (H.264) and, ideally, hero.webm (VP9)
 * in public/videos/ and set the paths here, e.g. { mp4: "/videos/hero.mp4", webm: "/videos/hero.webm" }.
 */
export const heroVideoFiles: { mp4?: string; webm?: string } = {};
