// Le programme des rencontres. Ce module sert aussi dans le navigateur : il n'importe que des types de posts.ts,
// qui lit les fichiers sur le disque.
import type { Post } from "./posts";

/** Une rencontre ou un évènement, réduit à ce qu'affiche une ligne du programme. */
export type AgendaItem = {
  slug: string;
  title: string;
  /** ISO 8601 avec décalage horaire de Paris. */
  start: string;
  place: string;
  address?: string;
  host?: string;
  book?: { title: string; publisher: string };
};

export function toAgendaItem(post: Post): AgendaItem {
  const ev = post.event!;
  return {
    slug: post.slug,
    title: post.title,
    start: ev.start,
    place: ev.place,
    ...(ev.address && { address: ev.address }),
    ...(ev.host && { host: ev.host }),
    ...(post.book && { book: { title: post.book.title, publisher: post.book.publisher } }),
  };
}

/** À venir quand elle commence après l'instant donné : la même règle que l'étiquette « À venir ». */
export function isUpcoming(start: string, now: number): boolean {
  return new Date(start).getTime() > now;
}

/**
 * Les rencontres à venir d'abord, la plus proche en tête ; puis les passées, la plus récente en tête.
 * L'instant est celui du visiteur dans le navigateur, celui de la construction dans le HTML statique.
 */
export function sortAgenda(items: AgendaItem[], now: number): { upcoming: AgendaItem[]; past: AgendaItem[] } {
  const time = (item: AgendaItem) => new Date(item.start).getTime();
  return {
    upcoming: items.filter((i) => isUpcoming(i.start, now)).sort((a, b) => time(a) - time(b)),
    past: items.filter((i) => !isUpcoming(i.start, now)).sort((a, b) => time(b) - time(a)),
  };
}

/**
 * Pour l'accueil : toutes les rencontres encore à venir à la construction, et les `pastCount` dernières passées.
 * Une rencontre passée ne redevient jamais à venir : le navigateur a donc de quoi refaire la liste juste.
 */
export function agendaWindow(items: AgendaItem[], now: number, pastCount: number): AgendaItem[] {
  const { upcoming, past } = sortAgenda(items, now);
  return [...upcoming, ...past.slice(0, pastCount)];
}

export function eventParts(iso: string) {
  const d = new Date(iso);
  const part = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...opts }).format(d);
  const hour = part({ hour: "numeric", minute: "2-digit", hourCycle: "h23" }).replace(":", "h").replace("h00", "h");
  return {
    weekday: part({ weekday: "long" }),
    day: part({ day: "numeric" }),
    month: part({ month: "long" }),
    monthShort: part({ month: "short" }).replace(".", ""),
    year: part({ year: "numeric" }),
    hour,
  };
}
