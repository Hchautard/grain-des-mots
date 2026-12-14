import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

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
  source: string;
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
    .replace(/['’]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

let cache: Post[] | null = null;

export function getAllPosts(): Post[] {
  if (cache) return cache;
  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith(".md"));
  const posts = files.map((file) => {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), "utf8");
    const { data, content } = matter(raw);
    return {
      slug: file.replace(/\.md$/, ""),
      title: String(data.title),
      date: String(data.date),
      dateKnown: data.dateKnown !== false,
      type: data.type as PostType,
      summary: String(data.summary),
      excerpt: data.excerpt ? String(data.excerpt) : undefined,
      signature: data.signature ? String(data.signature) : undefined,
      source: String(data.source),
      event: data.event as PostEvent | undefined,
      book: data.book as Book | undefined,
      genres: (data.genres as string[] | undefined) ?? [],
      countries: (data.countries as string[] | undefined) ?? [],
      html: marked.parse(content, { async: false }) as string,
    } satisfies Post;
  });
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
