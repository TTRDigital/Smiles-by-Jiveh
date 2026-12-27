/*
 * Safety notes: when to call 911 or go to an emergency room, and what a patient has to know before a treatment.
 * They live here and not in /cms, because text from Sanity replaces the built-in text of a page: this way a page can't
 * lose its note. Drafted from clinical sources (listed in the pull request that added them), for the practice's approval.
 */

export type SafetyNote = { heading: string; items: { title?: string; text: string }[] };

/** The practice's number as the notes print it; SafetyNoteBox makes it, and 911, a link to call. */
export const SAFETY_PHONE = "(561) 798-9997";

const swelling = `If your face is swollen, or you have tooth pain with a fever, call us right away at ${SAFETY_PHONE}. Go to the nearest emergency room if you have both swelling and a fever, if the swelling is spreading toward your eye or neck, if you can hardly open your mouth, or if nobody answers: don’t wait for a call back. If you have trouble breathing or swallowing, call 911.`;

const knockedOutTooth = `This is for adult teeth only: never put a baby tooth back in. Hold the tooth by the white chewing end, not the root. If it’s dirty, rinse it gently with milk; don’t scrub it. If you’re fully awake and your head, neck and jaw aren’t hurt, put it back in its socket. Otherwise keep it in milk or your own saliva, so that it doesn’t dry out. Then call us right away at ${SAFETY_PHONE}. If nobody answers, or you’re hurt anywhere else, take the tooth to an emergency room.`;

const snoringAndApnea: SafetyNote = {
  heading: "Before any treatment for snoring or sleep apnea",
  items: [
    {
      text: "Snoring can be a sign of sleep apnea, a serious medical condition that only a physician can diagnose. Please see a physician first, before any treatment for either one. Laser treatment does not replace CPAP or any other treatment your physician has prescribed, so don’t stop using CPAP without talking to your physician.",
    },
  ],
};

/** By treatment page (its slug), shown right under the banner. */
export const treatmentSafety: Record<string, SafetyNote> = {
  "general-dentistry": {
    heading: "When it can’t wait",
    items: [
      { title: "Swelling or fever", text: swelling },
      { title: "A hard blow to the head, neck or jaw", text: "Go to an emergency room or call 911 first, not a dentist." },
      { title: "A knocked-out adult tooth", text: knockedOutTooth },
    ],
  },
  "root-canal-treatment": { heading: "Swelling, fever or trouble breathing?", items: [{ text: swelling }] },
  "sedation-dentistry": {
    heading: "Before your sedation visit",
    items: [
      {
        text: "You will need an adult to drive you to and from your visit, and you shouldn’t drive for 24 hours afterward. Tell us beforehand about all your medicines and health conditions, including sleep apnea, other breathing problems and pregnancy, and follow our instructions on eating and drinking.",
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
    { text: `After a hard blow to the head, neck or jaw, go to an emergency room or call 911 first. For a knocked-out tooth, call us right away at ${SAFETY_PHONE}, and if nobody answers, take the tooth to an emergency room.` },
  ],
};

/** Equestrian Community: the head comes before the teeth. */
export const equestrianSafety: SafetyNote = {
  heading: "Hurt in a fall, by a kick or by a mallet?",
  items: [
    {
      title: "Head, neck or breathing: 911 or the emergency room first, not a dentist",
      text: "Call 911, and don’t move the person, for neck or back pain, blacking out, confusion, drowsiness, a seizure, weakness, slurred speech, repeated vomiting, a headache that gets worse, double vision, clear fluid from the nose or ears, or trouble breathing. Leave the helmet on. After any other hard blow to the head, have someone drive you to an emergency room.",
    },
    {
      title: "A lighter bump, and you feel fine?",
      text: "Go to an emergency room anyway if you take a blood thinner or are 65 or older. Everyone else: signs of a concussion can show up later, and if any sign above does, call 911. If you might have a concussion, don’t ride again until a doctor says you can.",
    },
    {
      title: "Jaw or face: the emergency room",
      text: "Go if your jaw is out of place or won’t close, your teeth no longer meet the way they did, your face is numb or badly swollen, or your mouth is still bleeding after 10 minutes of firm pressure. Hold your jaw gently in place on the way, and don’t try to push it back. If the bleeding is heavy or you have trouble breathing, call 911.",
    },
    { title: "A knocked-out adult tooth: every minute counts", text: `${knockedOutTooth} If you can’t find the tooth, tell the emergency room.` },
  ],
};

export const equestrianSafetyEs: SafetyNote = {
  heading: "¿Se lesionó por una caída, una patada o un golpe con el taco de polo?",
  items: [
    {
      title: "Cabeza, cuello o respiración: primero el 911 o la sala de emergencias (urgencias), no el dentista",
      text: "Llame al 911, y no mueva a la persona, si hay dolor de cuello o de espalda, pérdida del conocimiento, confusión, somnolencia, convulsiones, debilidad, dificultad para hablar con claridad, vómitos repetidos, un dolor de cabeza que empeora, visión doble, líquido transparente que sale de la nariz o los oídos, o dificultad para respirar. No le quite el casco. Después de cualquier otro golpe fuerte en la cabeza, pida que alguien lo lleve a una sala de emergencias.",
    },
    {
      title: "¿Fue un golpe más leve y se siente bien?",
      text: "Vaya de todos modos a una sala de emergencias si toma un anticoagulante (medicina para evitar coágulos) o si tiene 65 años o más. En los demás casos, los síntomas de una conmoción cerebral pueden aparecer más tarde: si aparece alguno de los mencionados arriba, llame al 911. Si es posible que tenga una conmoción cerebral, no vuelva a montar hasta que un médico le diga que puede hacerlo.",
    },
    {
      title: "Mandíbula o cara: la sala de emergencias",
      text: "Vaya si la mandíbula está fuera de lugar o no puede cerrar la boca, si los dientes ya no encajan como antes, si tiene la cara entumecida o muy hinchada, o si la boca sigue sangrando después de 10 minutos de presión firme. Sostenga la mandíbula suavemente en su lugar en el camino, y no intente acomodarla. Si sangra mucho o le cuesta respirar, llame al 911.",
    },
    {
      title: "Un diente permanente que se salió por un golpe: cada minuto cuenta",
      text: `Esto es solo para dientes permanentes: nunca vuelva a colocar un diente de leche. Sostenga el diente por la corona (la parte blanca con la que mastica), no por la raíz. Si está sucio, enjuáguelo suavemente con leche; no lo frote. Si está completamente despierto y no tiene lesiones en la cabeza, el cuello o la mandíbula, vuelva a colocarlo en su hueco. Si no, guárdelo en leche o en su propia saliva, para que no se seque. Después llámenos de inmediato al ${SAFETY_PHONE}. Si nadie contesta, o si tiene alguna otra lesión, lleve el diente a una sala de emergencias. Si no encuentra el diente, dígalo en la sala de emergencias.`,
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
      text: "Go to an emergency room or call 911 first, not a dentist. If you hit your head and take a blood thinner or are 65 or older, go even if you feel fine.",
    },
    { title: "A knocked-out adult tooth", text: knockedOutTooth },
  ],
};
