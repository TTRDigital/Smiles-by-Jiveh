/*
 * Safety notes: when to call 911 or go to an emergency room, and what a patient has to know before a treatment.
 * They live here and not in /cms, because text from Sanity replaces the built-in text of a page: this way a page can't
 * lose its note. Drafted from clinical sources (listed in the pull request that added them), for the practice's approval.
 */

/** `text` as an array is shown as a list. */
export type SafetyNote = { heading: string; items: { title?: string; text: string | string[] }[] };

/** The practice's number as the notes print it; SafetyNoteBox makes it, and 911, a link to call. */
export const SAFETY_PHONE = "(561) 798-9997";

const swelling = `If you have trouble breathing or swallowing, call 911. Go to the nearest emergency room if you have swelling with a fever, if the swelling is spreading toward your eye or neck, or if you can hardly open your mouth. For any other swelling of the face, or tooth pain with a fever, call us right away at ${SAFETY_PHONE}. If nobody answers, go to an emergency room: don’t wait for a call back.`;

const headFirst = "Go to an emergency room or call 911 first, not a dentist. If you take a blood thinner or are 65 or older, go after any fall or knock that hit your head, even if you feel fine.";

const knockedOutTooth = [
  "Never put a baby tooth back in.",
  "Hold the white chewing end, not the root. If it’s dirty, rinse it quickly in milk, or cold water if there’s no milk. Don’t scrub it.",
  "Fully awake, and your head, neck and jaw aren’t hurt? Ease it back into its socket and bite gently on a clean cloth.",
  "Otherwise, keep it wet in a cup, in milk or the injured person’s own spit.",
  `Hurt anywhere else? Take it with you to an emergency room. If not, call us right away at ${SAFETY_PHONE}, or go to an emergency room if nobody answers.`,
  "Can’t find it? Go to an emergency room: you may have breathed it in.",
];

const snoringAndApnea: SafetyNote = {
  heading: "Before any treatment for snoring or sleep apnea",
  items: [
    {
      text: "Snoring can be a sign of sleep apnea, a serious medical condition that a physician or another medical provider has to diagnose. Please see a physician first, before any treatment for either one. Laser treatment does not replace CPAP or any other treatment you’ve been prescribed, so don’t stop using CPAP without asking whoever prescribed it.",
    },
  ],
};

/** By treatment page (its slug), shown right under the banner. */
export const treatmentSafety: Record<string, SafetyNote> = {
  "general-dentistry": {
    heading: "When it can’t wait",
    items: [
      { title: "Swelling or fever", text: swelling },
      { title: "A hard blow to the head, neck or jaw", text: headFirst },
      { title: "A knocked-out adult tooth", text: knockedOutTooth },
    ],
  },
  "root-canal-treatment": { heading: "Swelling, fever or trouble breathing?", items: [{ text: swelling }] },
  "sedation-dentistry": {
    heading: "Before your sedation visit",
    items: [
      {
        text: "You will need an adult to drive you to and from your visit. For at least 24 hours afterward, don’t drive, use machinery, drink alcohol or make legal decisions. Tell us beforehand about all your medicines and health conditions, including sleep apnea, other breathing problems and pregnancy, and follow our instructions on eating and drinking.",
      },
    ],
  },
  "laser-dental-treatment": snoringAndApnea,
  "sleep-apnea-treatment": snoringAndApnea,
};

/** Book An Appointment, above the form. */
export const appointmentSafety: SafetyNote = {
  heading: "Is it urgent? Don’t wait for a reply to this form.",
  items: [
    { text: swelling },
    { text: `After a hard blow to the head, neck or jaw, go to an emergency room or call 911 first. For a knocked-out tooth, keep it in milk and call us right away at ${SAFETY_PHONE}. If nobody answers, take the tooth to an emergency room.` },
  ],
};

/** Equestrian Community: the head comes before the teeth, and the first words have to work for somebody standing next to the rider. */
export const equestrianSafety: SafetyNote = {
  heading: "Hurt in a fall, by a kick or by a mallet?",
  items: [
    {
      title: "Call 911 first, not a dentist, if the person:",
      text: [
        "blacked out, can’t be woken or isn’t breathing normally",
        "is confused, very sleepy or can’t remember what happened",
        "has neck or back pain, weakness, numbness or a seizure",
        "has slurred speech, double vision or one pupil bigger than the other",
        "keeps vomiting, or has a headache that gets worse",
        "is bleeding heavily, or has blood from an ear or clear fluid from the nose or ears",
      ],
    },
    {
      title: "Until help comes",
      text: "Keep them still, unless they’re in danger where they are. Leave the helmet on, unless they need CPR: 911 will talk you through it. If they vomit or choke, roll them onto their side, with help if you can, keeping the head, neck and back in line.",
    },
    {
      title: "Hit your head, but none of these signs?",
      text: "After a hard hit, have someone drive you to an emergency room. If you take a blood thinner or are 65 or older, go after any fall or knock that hit your head, even if you feel fine. If a sign shows up later, even days later, call 911. Don’t ride with a possible concussion until a doctor says you can.",
    },
    {
      title: "Jaw or face: the emergency room",
      text: "Go if your jaw is out of place or won’t close, your teeth don’t meet the way they did, your face is numb or badly swollen, or your mouth is still bleeding after 10 minutes of firm pressure. Hold your jaw still, and don’t push it back.",
    },
    { title: "A knocked-out adult tooth: every minute counts", text: knockedOutTooth },
  ],
};

export const equestrianSafetyEs: SafetyNote = {
  heading: "¿Se lesionó por una caída, una patada o un golpe con el taco de polo?",
  items: [
    {
      title: "Llame primero al 911, no al dentista, si la persona:",
      text: [
        "perdió el conocimiento, no se despierta o no respira con normalidad",
        "está confundida, tiene mucho sueño o no recuerda lo que pasó",
        "tiene dolor de cuello o de espalda, debilidad, entumecimiento o convulsiones",
        "arrastra las palabras al hablar, ve doble o tiene una pupila más grande que la otra",
        "vomita repetidamente o tiene un dolor de cabeza que empeora",
        "sangra mucho, o le sale sangre de un oído o líquido transparente de la nariz o los oídos",
      ],
    },
    {
      title: "Hasta que llegue la ayuda",
      text: "Manténgala quieta, a menos que corra peligro donde está. Déjele el casco puesto, a menos que necesite reanimación (RCP): en el 911 le explicarán cómo hacerla. Si vomita o se atraganta, gírela hasta ponerla de lado, con ayuda si es posible, manteniendo alineados la cabeza, el cuello y la espalda.",
    },
    {
      title: "¿Se golpeó la cabeza, pero no tiene ninguna de estas señales?",
      text: "Después de un golpe fuerte, pida que alguien lo lleve a una sala de emergencias. Si toma un anticoagulante (medicina para evitar coágulos) o tiene 65 años o más, vaya después de cualquier caída o golpe en que se haya golpeado la cabeza, aunque se sienta bien. Si aparece alguna señal más tarde, incluso días después, llame al 911. No monte con una posible conmoción cerebral hasta que un médico le diga que puede hacerlo.",
    },
    {
      title: "Mandíbula o cara: la sala de emergencias",
      text: "Vaya si la mandíbula está fuera de lugar o no puede cerrar la boca, si los dientes ya no encajan como antes, si tiene la cara entumecida o muy hinchada, o si la boca sigue sangrando después de 10 minutos de presión firme. Mantenga la mandíbula quieta y no intente acomodarla.",
    },
    {
      title: "Un diente permanente que se salió por un golpe: cada minuto cuenta",
      text: [
        "Nunca vuelva a colocar un diente de leche.",
        "Sosténgalo por la corona (la parte blanca con la que mastica), no por la raíz. Si está sucio, enjuáguelo rápidamente con leche, o con agua fría si no hay leche. No lo frote.",
        "¿Está completamente despierto y sin lesiones en la cabeza, el cuello o la mandíbula? Vuelva a colocarlo en su hueco con suavidad y muerda ligeramente un paño limpio.",
        "Si no, manténgalo húmedo en un vaso, con leche o con la saliva de la propia persona lesionada.",
        `¿Tiene alguna otra lesión? Llévelo con usted a una sala de emergencias. Si no, llámenos de inmediato al ${SAFETY_PHONE}, o vaya a una sala de emergencias si nadie contesta.`,
        "¿No lo encuentra? Vaya a una sala de emergencias: es posible que lo haya aspirado.",
      ],
    },
  ],
};

/** Dentist Away from Home. */
export const snowbirdSafety: SafetyNote = {
  heading: "When it can’t wait",
  items: [
    { title: "Swelling or fever", text: swelling },
    {
      title: "A hard fall, or a blow to the head",
      text: headFirst,
    },
    { title: "A knocked-out adult tooth", text: knockedOutTooth },
  ],
};
