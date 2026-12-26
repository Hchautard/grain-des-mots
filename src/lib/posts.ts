import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { typo } from "./typo.ts";

export type PostType = "coup-de-coeur" | "rencontre" | "evenement";
export type JacketColor = "vermilion" | "saffron" | "ultramarine" | "mint" | "stucco";
export type JacketLayout = "a" | "b" | "c" | "d";

export type Book = {
  title: string;
  author: string;
  publisher: string;
  jacket: { color: JacketColor; layout: JacketLayout };
};

export type PostEvent = {
  /** ISO 8601 avec décalage horaire de Paris. */
  start: string;
  place: string;
  address?: string;
  host?: string;
  practical?: string;
};

export type Post = {
  slug: string;
  title: string;
  /** Date de publication du billet original (ISO). */
  date: string;
  /** false quand le billet original ne donne pas sa date de publication. */
  dateKnown: boolean;
  type: PostType;
  summary: string;
  excerpt?: string;
  signature?: string;
  /** Billet repris de l'ancien blog des Amis ; absent pour un billet écrit depuis l'espace des libraires. */
  source?: string;
  event?: PostEvent;
  book?: Book;
  genres: string[];
  countries: string[];
  html: string;
};

export type TagGroup = "type" | "genre" | "pays" | "editeur";

export type Tag = { group: TagGroup; value: string; label: string };

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");

export const TYPE_LABELS: Record<PostType, { one: string; many: string; slug: string }> = {
  "coup-de-coeur": { one: "Coup de cœur", many: "Coups de cœur", slug: "coups-de-coeur" },
  rencontre: { one: "Rencontre", many: "Rencontres", slug: "rencontres" },
  evenement: { one: "Évènement", many: "Évènements", slug: "evenements" },
};

export const GROUP_LABELS: Record<TagGroup, string> = {
  type: "Rubrique",
  genre: "Genre",
  pays: "Pays",
  editeur: "Éditeur",
};

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    // Les ligatures et ø n'ont pas d'accent à retirer : sans traduction, « Œuvres » deviendrait « uvres ».
    // Même règle que les adresses des billets écrites par l'espace des libraires.
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/ø/g, "o")
    .replace(/ß/g, "ss")
    .replace(/['’]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const POST_TYPES = Object.keys(TYPE_LABELS) as PostType[];
const JACKET_COLORS: JacketColor[] = ["vermilion", "saffron", "ultramarine", "mint", "stucco"];
const JACKET_LAYOUTS: JacketLayout[] = ["a", "b", "c", "d"];

// Les billets s'écrivent aussi depuis l'espace des libraires (Sveltia CMS, public/admin/).
// Le CMS écrit les dates sans guillemets, que le YAML lit comme des objets Date, et peut laisser
// des champs facultatifs vides : tout est ramené ici à la forme des billets écrits à la main.

/** Texte non vide, ou undefined. */
function text(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  const s = String(value).trim();
  return s ? s : undefined;
}

/** Texte affiché, avec la typographie française (src/lib/typo.ts). Jamais pour une adresse web ou une date. */
function prose(value: unknown): string | undefined {
  const s = text(value);
  return s && typo(s);
}

/** Le corps du billet : la typographie s'applique au texte courant, jamais au code ni aux adresses des liens. */
const markdown = new Marked({
  walkTokens(token) {
    if (token.type === "text" && !("tokens" in token && token.tokens)) token.text = typo(token.text);
  },
});

/** Date de publication au format AAAA-MM-JJ. */
function dayOf(value: unknown): string | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value.toISOString().slice(0, 10);
  const s = text(value);
  return s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : undefined;
}

const PARIS_CLOCK = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZoneName: "longOffset",
});

/** Instant ISO 8601 avec le décalage horaire de Paris, comme 2026-10-19T19:00:00+02:00. */
function parisInstant(value: unknown): string | undefined {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return undefined;
    const p = Object.fromEntries(PARIS_CLOCK.formatToParts(value).map((x) => [x.type, x.value]));
    const offset = p.timeZoneName.replace("GMT", "") || "+00:00";
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${offset}`;
  }
  const s = text(value);
  return s && !Number.isNaN(Date.parse(s)) ? s : undefined;
}

function proseList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(prose).filter((v): v is string => Boolean(v)) : [];
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

/** Un bloc facultatif dont tous les champs sont vides compte comme absent. */
function filled(value: Record<string, unknown> | undefined): boolean {
  return Boolean(value && Object.values(value).some((v) => (record(v) ? filled(record(v)) : text(v))));
}

/**
 * Lit un billet et liste ce qui manque, avec les noms des champs de l'espace des libraires.
 * Exportée pour les tests (tests/posts.test.ts) : le site passe par getAllPosts.
 */
export function readPost(file: string, raw: string): { post?: Post; problems: string[] } {
  const { data, content } = matter(raw);
  const problems: string[] = [];
  const need = <T,>(value: T | undefined, label: string): T => {
    if (value === undefined) problems.push(label);
    return value as T;
  };

  const title = need(prose(data.title), "« Titre » manquant");
  const date = need(dayOf(data.date), "« Date de publication » manquante ou mal formée (AAAA-MM-JJ)");
  const summary = need(prose(data.summary), "« Résumé » manquant");
  const type = need(
    POST_TYPES.includes(data.type) ? (data.type as PostType) : undefined,
    `« Rubrique » manquante ou inconnue (${POST_TYPES.join(", ")})`,
  );

  let event: PostEvent | undefined;
  const ev = record(data.event);
  if (filled(ev)) {
    event = {
      start: need(parisInstant(ev!.start), "« Date et lieu › Date et heure » manquante"),
      place: need(prose(ev!.place), "« Date et lieu › Lieu » manquant"),
      address: prose(ev!.address),
      host: prose(ev!.host),
      practical: prose(ev!.practical),
    };
  } else if (type === "rencontre" || type === "evenement") {
    problems.push(`le bloc « Date et lieu » est obligatoire pour la rubrique ${TYPE_LABELS[type].one}`);
  }

  let book: Book | undefined;
  const b = record(data.book);
  if (filled(b)) {
    const jacket = record(b!.jacket);
    book = {
      title: need(prose(b!.title), "« Livre › Titre » manquant"),
      author: need(prose(b!.author), "« Livre › Auteur ou autrice » manquant"),
      publisher: need(prose(b!.publisher), "« Livre › Éditeur » manquant"),
      jacket: {
        color: need(
          JACKET_COLORS.includes(jacket?.color as JacketColor) ? (jacket!.color as JacketColor) : undefined,
          "« Livre › Couverture › Couleur » manquante ou inconnue",
        ),
        layout: need(
          JACKET_LAYOUTS.includes(jacket?.layout as JacketLayout) ? (jacket!.layout as JacketLayout) : undefined,
          "« Livre › Couverture › Mise en page » manquante ou inconnue",
        ),
      },
    };
  } else if (type === "coup-de-coeur") {
    problems.push("le bloc « Livre » est obligatoire pour un coup de cœur");
  }

  if (problems.length) return { problems };
  return {
    problems,
    post: {
      slug: file.replace(/\.md$/, ""),
      title,
      date,
      dateKnown: data.dateKnown !== false,
      type,
      summary,
      excerpt: prose(data.excerpt),
      signature: prose(data.signature),
      source: text(data.source),
      event,
      book,
      genres: proseList(data.genres),
      countries: proseList(data.countries),
      html: markdown.parse(content, { async: false }) as string,
    },
  };
}

let cache: Post[] | null = null;

export function getAllPosts(): Post[] {
  if (cache) return cache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"));
  const posts: Post[] = [];
  const errors: string[] = [];
  for (const file of files) {
    const { post, problems } = readPost(file, fs.readFileSync(path.join(CONTENT_DIR, file), "utf8"));
    if (post) posts.push(post);
    else errors.push(`content/blog/${file} :\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  }
  // Un billet incomplet arrête la construction : le site en ligne garde sa version précédente.
  if (errors.length) throw new Error(`Billet(s) à compléter avant publication :\n${errors.join("\n")}`);
  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  cache = posts;
  return posts;
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function tagsOf(post: Post): Tag[] {
  const tags: Tag[] = [
    { group: "type", value: TYPE_LABELS[post.type].slug, label: TYPE_LABELS[post.type].many },
  ];
  for (const g of post.genres) tags.push({ group: "genre", value: slugify(g), label: g });
  for (const c of post.countries) tags.push({ group: "pays", value: slugify(c), label: c });
  if (post.book) {
    tags.push({ group: "editeur", value: slugify(post.book.publisher), label: post.book.publisher });
  }
  return tags;
}

export function getAllTags(): (Tag & { count: number })[] {
  const map = new Map<string, Tag & { count: number }>();
  for (const post of getAllPosts()) {
    for (const tag of tagsOf(post)) {
      const key = `${tag.group}/${tag.value}`;
      const found = map.get(key);
      if (found) found.count++;
      else map.set(key, { ...tag, count: 1 });
    }
  }
  const order: TagGroup[] = ["type", "genre", "pays", "editeur"];
  return [...map.values()].sort(
    (a, b) =>
      order.indexOf(a.group) - order.indexOf(b.group) ||
      b.count - a.count ||
      a.label.localeCompare(b.label, "fr"),
  );
}

export function getPostsByTag(group: TagGroup, value: string): Post[] {
  return getAllPosts().filter((p) => tagsOf(p).some((t) => t.group === group && t.value === value));
}

export function tagHref(tag: Pick<Tag, "group" | "value">): string {
  return `/blog/par/${tag.group}/${tag.value}/`;
}

const DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatDate(iso: string): string {
  return DATE_FMT.format(new Date(iso));
}
