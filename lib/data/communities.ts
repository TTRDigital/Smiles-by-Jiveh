import type { Img, Seo } from "@/lib/types";
import { images } from "@/lib/data/images";

/*
 * Community pages the practice asked for (Katrin, Dec 15, 2026): an Equestrian community page in English and
 * Spanish, and a Snowbirds "Dentist Away from Home" page (Wellington, Palm Beach, West Palm Beach).
 * The two English pages are in the practice's own words (Katrin, Dec 18, 2026, in the review chat), word for word,
 * split into paragraphs at sentence ends; then our address and hours, and the site's closing band.
 * The Spanish page is still our earlier draft, built only from what the practice told us and facts already on the
 * site; it is not a translation of the practice's new English text.
 */

export type CommunityLang = "en" | "es";

export type CommunityPage = {
  path: string;
  lang: CommunityLang;
  /** The same page in the other language, when there is one. */
  other?: { path: string; label: string };
  eyebrow: string;
  heading: string;
  intro: string[];
  photo: Img;
  /** Our draft sections; a page in the practice's own words leaves them out. */
  care?: { heading: string; note?: string; items: { title: string; text: string; href: string; link: string }[] };
  why?: { heading: string; points: string[] };
  visit: { heading: string; addressLabel: string; phoneLabel: string; hoursLabel: string; hours: { label: string; value: string }[] };
  close: { heading: string; text: string; book: string; call: string };
  breadcrumb: string;
  seo: Seo;
};

const callHref = "tel:5617989997";

const enHours = [
  { label: "Monday – Thursday", value: "9:00 AM – 5:00 PM (By Appointment Only)" },
  { label: "Friday", value: "Some Morning Hours (By Special Request Only)" },
];

const enVisit = { heading: "Visit us", addressLabel: "Address", phoneLabel: "Phone", hoursLabel: "Hours", hours: enHours };

const enClose = {
  heading: "Your healthiest, most confident smile begins here.",
  text: "Whether you’re interested in cosmetic dentistry, smile rehabilitation, preventive care, or simply finding a dental home that truly listens, we invite you to experience dentistry designed around you.",
  book: "Schedule a Complimentary Consultation",
  call: "Call Our Office",
};

export const equestrian: CommunityPage = {
  path: "/equestrian-dentist-wellington/",
  lang: "en",
  other: { path: "/es/dentista-ecuestre-wellington/", label: "Leer en español" },
  eyebrow: "Wellington Equestrian Community",
  heading: "Dental Care for Wellington’s Equestrian Community",
  intro: [
    "For more than 25 years, Jiveh Aesthetics has cared for the riders, polo players, grooms and trainers who make Wellington one of the world’s great equestrian destinations.",
    "Dr. Farokh Jiveh and our team know that life in the saddle comes with its own risks and a demanding schedule. A fall, a kick or a stray mallet can turn into a dental emergency overnight, and in season there’s little time to spare. That’s why we offer prompt emergency care, along with general, periodontal and cosmetic dentistry, just minutes away in Royal Palm Beach.",
    "We also make custom-fitted sports guards, which protect your teeth far better than store-bought guards and are comfortable enough to wear every time you ride. Whether you’re here for the winter circuit or all year, we’ll keep your smile ready for whatever the day brings.",
  ],
  photo: images.drJivehTreating,
  visit: enVisit,
  close: enClose,
  breadcrumb: "Equestrian Community",
  seo: {
    title: "Dentist for Wellington’s Equestrian Community - Jiveh Aesthetics",
    description: "Prompt emergency care, general, periodontal and cosmetic dentistry, and custom-fitted sports guards for Wellington’s riders, polo players, grooms and trainers, with Dr. Farokh Jiveh in Royal Palm Beach, FL.",
  },
};

export const equestrianEs: CommunityPage = {
  path: "/es/dentista-ecuestre-wellington/",
  lang: "es",
  other: { path: "/equestrian-dentist-wellington/", label: "Read in English" },
  eyebrow: "Comunidad ecuestre de Wellington",
  heading: "Atención dental para la comunidad ecuestre de Wellington",
  intro: [
    "Muchos de nuestros pacientes son jinetes y jugadores de polo de la comunidad de Wellington. En Jiveh Aesthetics, el Dr. Farokh Jiveh y nuestro equipo les brindan atención dental, atención de emergencias, atención periodontal y odontología estética.",
    "Nuestra oficina está en Royal Palm Beach, y atendemos a Wellington y a las comunidades cercanas desde 1997.",
  ],
  photo: { ...images.drJivehTreating, alt: "El Dr. Farokh Jiveh atendiendo a un paciente" },
  care: {
    heading: "La atención que ofrecemos",
    note: "Las páginas de cada servicio están en inglés.",
    items: [
      { title: "Atención dental", text: "Chequeos, limpiezas y el cuidado diario que mantiene su sonrisa sana, con el enfoque en prevenir enfermedades y conservar sus dientes naturales.", href: "/general-dentistry/", link: "Ver más" },
      { title: "Atención de emergencias", text: "Si tiene un diente roto, con dolor o lesionado, llame a nuestra oficina al (561) 798-9997.", href: callHref, link: "Llame al (561) 798-9997" },
      { title: "Atención periodontal", text: "Un enfoque integral y basado en la ciencia para la salud de las encías, que reduce la inflamación y ayuda a proteger su salud general.", href: "/gum-therapy/", link: "Ver más" },
      { title: "Odontología estética", text: "Sonrisas de aspecto natural con blanqueamiento, carillas de porcelana, diseño de sonrisa y más, adaptados a la salud y la función de su sonrisa.", href: "/cosmetic-dentistry/", link: "Ver más" },
    ],
  },
  why: {
    heading: "Por qué Jiveh Aesthetics",
    points: [
      "Dirigida por el Dr. Farokh Jiveh, al servicio de Wellington, Royal Palm Beach y las comunidades cercanas desde 1997.",
      "Citas más largas, para que su atención sea completa y sin prisas.",
      "Consultas sin costo y opciones de financiamiento flexibles.",
      "Atención en inglés, español y otros idiomas.",
    ],
  },
  visit: {
    heading: "Visítenos",
    addressLabel: "Dirección",
    phoneLabel: "Teléfono",
    hoursLabel: "Horario",
    hours: [
      { label: "Lunes a jueves", value: "9:00 a. m. – 5:00 p. m. (solo con cita)" },
      { label: "Viernes", value: "Algunas mañanas (solo a pedido especial)" },
    ],
  },
  close: {
    heading: "Su sonrisa empieza aquí.",
    text: "Pida su cita en Jiveh Aesthetics, 11989 Southern Blvd, Royal Palm Beach, FL.",
    book: "Pida su cita",
    call: "Llame a la oficina",
  },
  breadcrumb: "Comunidad ecuestre",
  seo: {
    title: "Dentista para la comunidad ecuestre de Wellington - Jiveh Aesthetics",
    description: "Atención dental, de emergencias, periodontal y estética para jinetes y jugadores de polo de Wellington, con el Dr. Farokh Jiveh en Royal Palm Beach, FL.",
  },
};

export const snowbirds: CommunityPage = {
  path: "/dentist-away-from-home/",
  lang: "en",
  eyebrow: "Wellington · Palm Beach · West Palm Beach",
  heading: "Your Dentist Away from Home",
  intro: [
    "Spending the season in Wellington, Palm Beach or West Palm Beach? Jiveh Aesthetics can be your dentist away from home.",
    "Dr. Farokh Jiveh and our team have cared for patients in Wellington, Royal Palm Beach and the surrounding communities since 1997, and every winter we welcome back many seasonal residents and snowbirds who’ve made us part of their Florida routine.",
    "Several months is a long time to go without dental care, so we make it easy to stay on schedule while you’re here. We offer cleanings and checkups, periodontal care to keep your gums healthy, and cosmetic treatments for anyone who wants to look their best for the season. We’re happy to coordinate with your dentist back home.",
    "If something comes up unexpectedly, like a broken tooth, a lost crown or sudden pain, we offer prompt emergency care, so you won’t have to wait until you get home or search for an unfamiliar office.",
    "Whether you’re here for a few weeks or the whole winter, you’ll be treated like a regular patient, because to us, you are.",
  ],
  photo: images.teamGroup,
  visit: enVisit,
  close: enClose,
  breadcrumb: "Dentist Away from Home",
  seo: {
    title: "Your Dentist Away from Home in Wellington, FL - Jiveh Aesthetics",
    description: "Spending the season in Wellington, Palm Beach or West Palm Beach? Cleanings and checkups, periodontal care, cosmetic treatments and prompt emergency care with Dr. Farokh Jiveh in Royal Palm Beach, FL.",
  },
};
