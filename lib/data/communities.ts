import type { Img, Seo } from "@/lib/types";
import { images } from "@/lib/data/images";

/*
 * Community pages the practice asked for (Katrin, Dec 15, 2026): an Equestrian community page in English and
 * Spanish, and a Snowbirds "Dentist Away from Home" page (Wellington, Palm Beach, West Palm Beach).
 * Draft copy for the practice's approval. It uses only what the practice told us ("we treat many Equestrians and
 * Polo Riders from the Wellington community and deliver dental care, emergency care, periodontal care, and cosmetic
 * care") and facts already on the site (since 1997, Dr. Farokh Jiveh, longer appointments, complimentary
 * consultations, financing, bilingual support, address and hours). No new offers or claims.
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
  care: { heading: string; note?: string; items: { title: string; text: string; href: string; link: string }[] };
  why: { heading: string; points: string[] };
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

const enWhy = {
  heading: "Why Jiveh Aesthetics",
  points: [
    "Led by Dr. Farokh Jiveh, serving Wellington, Royal Palm Beach, and surrounding communities since 1997.",
    "Longer appointments, so your care is thorough and never rushed.",
    "Complimentary consultations and flexible financing options.",
    "Bilingual support in English, Spanish, and other languages.",
  ],
};

const enVisit = { heading: "Visit us", addressLabel: "Address", phoneLabel: "Phone", hoursLabel: "Hours", hours: enHours };

const enClose = {
  heading: "Your healthiest, most confident smile begins here.",
  text: "Whether you’re interested in cosmetic dentistry, smile rehabilitation, preventive care, or simply finding a dental home that truly listens, we invite you to experience dentistry designed around you.",
  book: "Schedule a Complimentary Consultation",
  call: "Call Our Office",
};

const emergency = { title: "Emergency care", text: "If a tooth is broken, painful, or injured, call our office at (561) 798-9997.", href: callHref, link: "Call (561) 798-9997" };

export const equestrian: CommunityPage = {
  path: "/equestrian-dentist-wellington/",
  lang: "en",
  other: { path: "/es/dentista-ecuestre-wellington/", label: "Leer en español" },
  eyebrow: "Wellington Equestrian Community",
  heading: "Dental Care for Wellington’s Equestrian Community",
  intro: [
    "Many of our patients are equestrians and polo riders from the Wellington community. At Jiveh Aesthetics, Dr. Farokh Jiveh and our team provide their dental care, emergency care, periodontal care, and cosmetic care.",
    "Our office is in Royal Palm Beach, and we have been serving Wellington and the surrounding communities since 1997.",
  ],
  photo: images.drJivehTreating,
  care: {
    heading: "The care we provide",
    items: [
      { title: "Dental care", text: "Check-ups, cleanings, and the everyday care that keeps your smile healthy, focused on preventing disease and preserving your natural teeth.", href: "/general-dentistry/", link: "Learn more" },
      emergency,
      { title: "Periodontal care", text: "A comprehensive, science-based approach to gum health that reduces inflammation and helps protect your overall health.", href: "/gum-therapy/", link: "Learn more" },
      { title: "Cosmetic care", text: "Naturally beautiful smiles through whitening, porcelain veneers, smile design, and more, tailored to the health and function behind your smile.", href: "/cosmetic-dentistry/", link: "Learn more" },
    ],
  },
  why: enWhy,
  visit: enVisit,
  close: enClose,
  breadcrumb: "Equestrian Community",
  seo: {
    title: "Dentist for Wellington’s Equestrian Community - Jiveh Aesthetics",
    description: "Dental care, emergency care, periodontal care, and cosmetic care for equestrians and polo riders from Wellington, with Dr. Farokh Jiveh in Royal Palm Beach, FL.",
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
    "Spending the season in Wellington, Palm Beach, or West Palm Beach? Jiveh Aesthetics can be your dentist away from home.",
    "Dr. Farokh Jiveh and our team have been caring for patients in Wellington, Royal Palm Beach, and surrounding communities since 1997, and we welcome seasonal residents for the care they need while they are here.",
  ],
  photo: images.teamGroup,
  care: {
    heading: "The care we provide",
    items: [
      { title: "Check-ups and cleanings", text: "Dental cleanings and periodontal care, treated as an essential part of your long-term wellness, not simply routine maintenance.", href: "/dental-cleanings/", link: "Learn more" },
      emergency,
      { title: "Periodontal care", text: "A comprehensive, science-based approach to gum health that reduces inflammation and helps protect your overall health.", href: "/gum-therapy/", link: "Learn more" },
      { title: "Cosmetic care", text: "Naturally beautiful smiles through whitening, porcelain veneers, smile design, and more, tailored to the health and function behind your smile.", href: "/cosmetic-dentistry/", link: "Learn more" },
    ],
  },
  why: enWhy,
  visit: enVisit,
  close: enClose,
  breadcrumb: "Dentist Away from Home",
  seo: {
    title: "Your Dentist Away from Home in Wellington, FL - Jiveh Aesthetics",
    description: "Seasonal residents in Wellington, Palm Beach, and West Palm Beach: dental care, emergency care, gum care, and cosmetic care with Dr. Farokh Jiveh in Royal Palm Beach, FL.",
  },
};
