// Fichiers iCalendar (RFC 5545) écrits au build : une rencontre (/agenda/<billet>.ics, « Ajouter à mon agenda »)
// ou tout l'agenda (/agenda.ics, auquel on s'abonne). L'adresse du site et l'instant de la construction sont
// passés en paramètres : le module ne lit rien d'autre et se teste seul (tests/ical.test.ts).
import type { Post } from "./posts";

/** Échappement des valeurs texte (§3.3.11). */
export function icsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Instant UTC au format de base : 20261211T183000Z. */
export function icsUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

const encoder = new TextEncoder();

/** Pliage des lignes à 75 octets (§3.1) : la suite commence par une espace. Ne coupe jamais un caractère. */
export function icsFold(line: string): string {
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    const limit = out.length ? 74 : 75;
    if (bytes + size > limit) {
      out.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n ");
}

/** L'agenda auquel on s'abonne : son nom dans l'application d'agenda, et l'adresse où elle le relit. */
export type Subscription = {
  /** Nom affiché dans la liste des agendas (Google, Apple et Outlook lisent X-WR-CALNAME). */
  name: string;
  description: string;
  /** Adresse du fichier lui-même. */
  source: string;
  /** Page du site qui présente l'agenda. */
  url: string;
};

type Options = { siteUrl: string; stamp: Date; subscription?: Subscription };

function vevent(post: Post, { siteUrl, stamp }: Options): string[] {
  const ev = post.event!;
  const url = `${siteUrl}/blog/${post.slug}/`;
  // L'animatrice ou l'animateur, sauf si le résumé le nomme déjà.
  const host = ev.host && !post.summary.includes(ev.host) ? ev.host : undefined;
  const description = [post.summary, host && (host.startsWith("Lecture") ? host : `Animée par ${host}`), ev.practical, url]
    .filter(Boolean)
    .join("\n\n");
  // Pas d'heure de fin : les billets n'en donnent pas, et la norme admet un évènement sans fin.
  // L'identifiant ne dépend que du billet : un agenda abonné met la rencontre à jour au lieu de la doubler.
  return [
    "BEGIN:VEVENT",
    `UID:${post.slug}@${new URL(siteUrl).host}`,
    `DTSTAMP:${icsUtc(stamp)}`,
    `DTSTART:${icsUtc(new Date(ev.start))}`,
    `SUMMARY:${icsText(post.title)}`,
    `LOCATION:${icsText([ev.place, ev.address].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${icsText(description)}`,
    `URL:${url}`,
    "END:VEVENT",
  ];
}

/** Un calendrier avec les rencontres et évènements donnés, du plus ancien au plus récent. */
export function calendarFile(posts: Post[], options: Options): string {
  const events = posts
    .filter((p) => p.event)
    .sort((a, b) => new Date(a.event!.start).getTime() - new Date(b.event!.start).getTime());
  const sub = options.subscription;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Le Grain des Mots (concept non officiel)//Rencontres//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    // Propriétés de RFC 7986 et leurs équivalents X-WR, que lisent Google, Apple et Outlook.
    ...(sub
      ? [
          `NAME:${icsText(sub.name)}`,
          `X-WR-CALNAME:${icsText(sub.name)}`,
          `DESCRIPTION:${icsText(sub.description)}`,
          `X-WR-CALDESC:${icsText(sub.description)}`,
          "X-WR-TIMEZONE:Europe/Paris",
          `SOURCE;VALUE=URI:${sub.source}`,
          `URL:${sub.url}`,
          // Une demi-journée, à titre d'indication : chaque application relit à son rythme (Google, environ une fois par jour).
          "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
          "X-PUBLISHED-TTL:PT12H",
        ]
      : []),
    ...events.flatMap((post) => vevent(post, options)),
    "END:VCALENDAR",
  ];
  return lines.map(icsFold).join("\r\n") + "\r\n";
}
