// La table des nouveautés de l'accueil, remplie par les billets. Sert aussi à l'image d'aperçu du site.
import type { JacketColor, Post } from "./posts";

/** Les piles de la table, d'arrière en avant, l'ordre où elles se recouvrent. */
export const TABLE_SLOTS = ["topRight", "right", "center", "bottomLeft", "front"] as const;
export type TableSlot = (typeof TABLE_SLOTS)[number];

/** Les billets les plus récents prennent d'abord les piles qui restent visibles sur mobile. */
const FILL_ORDER: TableSlot[] = ["right", "center", "topRight", "bottomLeft"];

const UNDER_COLORS: JacketColor[] = ["ultramarine", "vermilion", "saffron", "mint", "stucco"];

/** Les livres du dessous : des couleurs de couverture toutes différentes de celle du dessus, et entre elles. */
export function underColors(own: JacketColor, layers: number, seed: number): JacketColor[] {
  const others = UNDER_COLORS.filter((c) => c !== own);
  return Array.from({ length: layers }, (_, i) => others[(seed + i) % others.length]);
}

/**
 * Le livre 3D montre le dernier coup de cœur ; la pile de devant, le coup de cœur suivant qui a une phrase
 * et une signature, pour que le petit mot soit posé sur son propre livre ; les autres piles, les derniers
 * billets qui présentent un livre. `posts` est trié du plus récent au plus ancien.
 */
export function fillTable(posts: Post[]) {
  const featured = posts.find((p) => p.type === "coup-de-coeur" && p.book);
  const books = posts.filter((p) => p.book && p !== featured);
  const front = books.find((p) => p.type === "coup-de-coeur" && p.excerpt && p.signature) ?? books[0];
  const rest = books.filter((p) => p !== front);
  const piles = new Map<TableSlot, Post>();
  FILL_ORDER.forEach((slot, i) => rest[i] && piles.set(slot, rest[i]));
  if (front) piles.set("front", front);
  return { featured, piles, slip: front?.excerpt && front.signature ? front : undefined };
}
