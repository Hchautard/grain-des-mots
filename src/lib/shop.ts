/**
 * Faits sur la librairie, repris des sites existants (legraindesmots.com,
 * lesamisdugraindesmots.fr). Rien n'est inventé ici : toute modification
 * doit venir de la librairie.
 */

export const SHOP = {
  name: "Le Grain des Mots",
  tagline: "Librairie indépendante et généraliste montpelliéraine depuis 2003",
  street: "2 cours Gambetta",
  postcode: "34000",
  city: "Montpellier",
  tram: "Tram 3 et 5 · arrêt Saint-Denis / Gambetta",
  phone: "04 67 60 82 38",
  phoneHref: "tel:+33467608238",
  email: "contact@legraindesmots.com",
  /** Nœud OpenStreetMap de la librairie (shop=books, 2 cours Gambetta). */
  geo: { lat: 43.6054452, lon: 3.8746311, osmNode: 14128677163 },
  mapUrl: "https://www.openstreetmap.org/node/14128677163",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=2+cours+Gambetta+34000+Montpellier",
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/LibrairieLeGraindesMots/" },
    { label: "Instagram", href: "https://www.instagram.com/legraindesmots34/" },
    { label: "YouTube", href: "https://www.youtube.com/channel/UCXMtkJZ-9AEGqPiZHP-LwFQ/videos" },
  ],
} as const;

export const ASSOCIATION = {
  name: "Les Amis du Grain des Mots",
  since: "l'été 2008",
  members: "une cinquantaine d'adhérents",
  fee: "20 €",
  reducedFee: "5 €",
  reducedFor: "chômeurs et étudiants",
  year: 2026,
  helloAsso:
    "https://www.helloasso.com/associations/les-amis-du-grain-des-mots/adhesions/adhesions-2026",
  oldBlog: "https://lesamisdugraindesmots.fr/",
} as const;

/** Minutes depuis minuit, heure de Paris. null = fermé. */
type Span = { open: number; close: number } | null;

/** Index 0 = lundi … 6 = dimanche. */
export const WEEK: { short: string; long: string; span: Span }[] = [
  { short: "Lun", long: "lundi", span: { open: 14 * 60, close: 19 * 60 } },
  { short: "Mar", long: "mardi", span: { open: 10 * 60, close: 19 * 60 } },
  { short: "Mer", long: "mercredi", span: { open: 10 * 60, close: 19 * 60 } },
  { short: "Jeu", long: "jeudi", span: { open: 10 * 60, close: 19 * 60 } },
  { short: "Ven", long: "vendredi", span: { open: 10 * 60, close: 19 * 60 } },
  { short: "Sam", long: "samedi", span: { open: 10 * 60, close: 19 * 60 } },
  { short: "Dim", long: "dimanche", span: null },
];

export function formatHour(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

export function formatSpan(span: Span): string {
  return span ? `${formatHour(span.open)} – ${formatHour(span.close)}` : "fermé";
}

export type ShopStateKind = "open" | "closing-soon" | "opens-later" | "closed";

export type ShopState = {
  kind: ShopStateKind;
  /** Mot court affiché sur l'étiquette. */
  label: string;
  /** Précision qui suit l'étiquette. */
  detail: string;
  /** 0 = lundi … 6 = dimanche, heure de Paris. */
  dayIndex: number;
};

const CLOSING_SOON_MINUTES = 45;

/** Lit le jour et l'heure à Paris, quel que soit le fuseau du visiteur. */
export function parisClock(date: Date): { dayIndex: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  return {
    dayIndex: weekday < 0 ? 0 : weekday,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function nextOpening(fromDay: number): { day: number; offset: number } {
  for (let offset = 1; offset <= 7; offset++) {
    const day = (fromDay + offset) % 7;
    if (WEEK[day].span) return { day, offset };
  }
  return { day: fromDay, offset: 7 };
}

export function getShopState(date: Date): ShopState {
  const { dayIndex, minutes } = parisClock(date);
  const today = WEEK[dayIndex].span;

  if (today && minutes >= today.open && minutes < today.close) {
    if (today.close - minutes <= CLOSING_SOON_MINUTES) {
      return {
        kind: "closing-soon",
        label: "Ferme bientôt",
        detail: `fermeture à ${formatHour(today.close)}`,
        dayIndex,
      };
    }
    return {
      kind: "open",
      label: "Ouvert",
      detail: `aujourd'hui jusqu'à ${formatHour(today.close)}`,
      dayIndex,
    };
  }

  if (today && minutes < today.open) {
    return {
      kind: "opens-later",
      label: `Ouvre à ${formatHour(today.open)}`,
      detail: `aujourd'hui, ${formatSpan(today)}`,
      dayIndex,
    };
  }

  const next = nextOpening(dayIndex);
  const when = next.offset === 1 ? "demain" : WEEK[next.day].long;
  return {
    kind: "closed",
    label: "Fermé",
    detail: `réouvre ${when} à ${formatHour(WEEK[next.day].span!.open)}`,
    dayIndex,
  };
}
