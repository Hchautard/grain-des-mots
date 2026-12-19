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
  // Formulaire HelloAsso « Adhésions 2027 », relevé le 19 décembre 2026 : valable du 15 octobre 2026
  // au 31 décembre 2027 ; tarif normal 20 €, réduit 5 € (étudiants et demandeurs d'emploi).
  fee: "20 €",
  reducedFee: "5 €",
  reducedFor: "étudiants et demandeurs d'emploi",
  year: 2027,
  /** Formulaire d'adhésion de `year`. */
  helloAsso:
    "https://www.helloasso.com/associations/les-amis-du-grain-des-mots/adhesions/adhesions-2027",
  /** Page de l'association sur HelloAsso : elle liste les formulaires ouverts, quelle que soit l'année. */
  helloAssoPage: "https://www.helloasso.com/associations/les-amis-du-grain-des-mots",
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

/** Dimanche de Pâques du calendrier grégorien (algorithme anonyme dit de Meeus, Jones et Butcher). */
export function easterSunday(year: number): { month: number; day: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

const FIXED_HOLIDAYS: Record<string, string> = {
  "1-1": "Jour de l'an",
  "5-1": "Fête du Travail",
  "5-8": "Victoire 1945",
  "7-14": "Fête nationale",
  "8-15": "Assomption",
  "11-1": "Toussaint",
  "11-11": "Armistice",
  "12-25": "Noël",
};

/** Jours après Pâques des fériés mobiles. */
const EASTER_HOLIDAYS: [number, string][] = [
  [1, "Lundi de Pâques"],
  [39, "Ascension"],
  [50, "Lundi de Pentecôte"],
];

/** Nom du jour férié national (Code du travail, art. L3133-1) tombant à cette date, ou null. Mois de 1 à 12. */
export function publicHoliday(year: number, month: number, day: number): string | null {
  const fixed = FIXED_HOLIDAYS[`${month}-${day}`];
  if (fixed) return fixed;
  const easter = easterSunday(year);
  const offset = (Date.UTC(year, month - 1, day) - Date.UTC(year, easter.month - 1, easter.day)) / 86_400_000;
  return EASTER_HOLIDAYS.find(([after]) => after === offset)?.[1] ?? null;
}

export type ShopStateKind = "open" | "closing-soon" | "opens-later" | "closed" | "holiday";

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
export function parisClock(date: Date): { dayIndex: number; minutes: number; year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Paris",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
  return {
    dayIndex: weekday < 0 ? 0 : weekday,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
  };
}

/** Le jour férié, s'il y en a un, à tant de jours de la date donnée (heure de Paris). */
function holidayIn(clock: { year: number; month: number; day: number }, offset: number): string | null {
  const d = new Date(Date.UTC(clock.year, clock.month - 1, clock.day + offset));
  return publicHoliday(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

function nextOpening(fromDay: number): { day: number; offset: number } {
  for (let offset = 1; offset <= 7; offset++) {
    const day = (fromDay + offset) % 7;
    if (WEEK[day].span) return { day, offset };
  }
  return { day: fromDay, offset: 7 };
}

/**
 * Les jours fériés, la librairie n'a pas publié ses horaires : jusqu'à l'heure habituelle de fermeture,
 * le site ne dit ni ouvert ni fermé. Un férié qui tombe un dimanche ne change rien.
 */
export function getShopState(date: Date): ShopState {
  const clock = parisClock(date);
  const { dayIndex, minutes } = clock;
  const today = WEEK[dayIndex].span;

  // Textes courts, à la mesure des états ordinaires : la ligne garde sa hauteur au chargement (ShopStatus.module.css).
  if (today && minutes < today.close && holidayIn(clock, 0)) {
    return { kind: "holiday", label: "Jour férié", detail: "appelez avant de venir", dayIndex };
  }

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
  if (holidayIn(clock, next.offset)) {
    return { kind: "closed", label: "Fermé", detail: `${when} férié, à confirmer`, dayIndex };
  }
  return {
    kind: "closed",
    label: "Fermé",
    detail: `réouvre ${when} à ${formatHour(WEEK[next.day].span!.open)}`,
    dayIndex,
  };
}

/**
 * L'adhésion à afficher à cette date. Tant que l'année des tarifs court, son formulaire. Ensuite, le site
 * ne connaît pas encore les nouveaux tarifs : le titre suit l'année en cours, les tarifs sont donnés pour
 * ceux de `ASSOCIATION.year`, et le lien mène à la page de l'association plutôt qu'au formulaire clos.
 */
export function membershipAt(date: Date): { year: number; current: boolean; href: string } {
  const year = parisClock(date).year;
  return year <= ASSOCIATION.year
    ? { year: ASSOCIATION.year, current: true, href: ASSOCIATION.helloAsso }
    : { year, current: false, href: ASSOCIATION.helloAssoPage };
}

/**
 * E-mail de commande d'un livre, prêt à envoyer à la librairie : le visiteur le relit dans sa messagerie.
 * Rien sur le prix ni la disponibilité, que le site ne connaît pas.
 */
export function orderMailto(book: { title: string; author: string; publisher: string }): string {
  const subject = `Commande : ${book.title}, ${book.author}`;
  const body = [
    "Bonjour,",
    "",
    `Je souhaite commander \u00ab\u00a0${book.title}\u00a0\u00bb, de ${book.author} (${book.publisher}).`,
    "",
    "Nom :",
    "",
    "Merci,",
  ].join("\r\n");
  return `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
