import type { Img } from "../types";

/*
 * KöR whitening: the photos (Teeth Whitening and the KöR Whitening page) and the words of that page's "is it right for you" section.
 * The rest of the page is the "kor-whitening" entry in lib/data/treatments.ts. It is off for now (lib/data/on-hold.ts).
 */

/** Sent by Dr. Jiveh (Dec 18). Each file is one case: the before on its left half, the after on its right half. */
export const korPhotos: (Img & { width: number; height: number })[] = [
  { src: "/images/kor/kor-1.jpg", alt: "Before and after KöR professional teeth whitening, with a shade guide beside the teeth", width: 688, height: 196 },
  { src: "/images/kor/kor-2.jpg", alt: "Before and after KöR professional teeth whitening on a smile", width: 688, height: 196 },
  { src: "/images/kor/kor-3.jpg", alt: "Before and after KöR professional teeth whitening, with a shade guide beside the teeth", width: 688, height: 196 },
];

/** In the banner photo's place while the photos are off (onHold.korPagePhotos). */
export const korGlance = {
  heading: "KöR at a Glance",
  facts: [
    { label: "Where", text: "Mostly at home, while you sleep" },
    { label: "How long", text: "About two weeks for most plans" },
    { label: "Your trays", text: "Shaped to your teeth" },
    { label: "Your dentist", text: "Dr. Farokh Jiveh" },
  ],
};

export const korFit = {
  heading: "Is KöR Right for You?",
  suits: {
    heading: "KöR may suit you if",
    items: [
      "You’ve whitened before and want a dentist to plan it this time",
      "Coffee, tea, wine or smoking has stained your teeth over the years",
      "You’d like to do most of the whitening at home, while you sleep",
    ],
  },
  ask: {
    heading: "Talk to us first if",
    items: [
      "You have crowns, veneers or fillings that show. They won’t whiten, so we’d plan the color match with you first.",
      "Your teeth are sensitive. Tell us, and we’ll plan around it.",
      "Your stains come from a medicine such as tetracycline. They can take longer to treat, so Dr. Jiveh needs to see them first.",
    ],
  },
  booking: "Send us the short form and we’ll get back to you by the next business day to arrange a time. Or call us.",
  /** As on the Insurance page. */
  fees: "Jiveh Aesthetics is a private, fee-for-service practice and out of network with insurance.",
  other: { text: "Looking for something simpler? See", link: "all our whitening options" },
};
