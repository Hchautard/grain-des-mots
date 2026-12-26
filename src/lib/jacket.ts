import type { Book, JacketColor, JacketLayout } from "./posts";

/**
 * Les couleurs et les mises en page, dans l'ordre et avec les noms du formulaire de l'espace des libraires
 * (public/admin/config.yml ; tests/jacket.test.ts vérifie qu'ils restent les mêmes). Pour la page
 * « Essayer une couverture » (src/app/admin/couvertures/), qui doit parler comme le formulaire.
 */
export const JACKET_COLOR_LABELS: Record<JacketColor, string> = {
  vermilion: "Vermillon",
  saffron: "Safran",
  ultramarine: "Outremer",
  mint: "Menthe",
  stucco: "Enduit",
};

export const JACKET_LAYOUT_LABELS: Record<JacketLayout, string> = {
  a: "Titre en tête, barre d’encre",
  b: "Titre centré dans un cadre",
  c: "Titre le long du dos",
  d: "Grand nom d’auteur et octogone",
};

/**
 * Chasse d'une lettre de l'enseigne (Chakra Petch 500, approche -0.02em), en em, arrondie au-dessus : relevée dans
 * le navigateur, par familles de lettres de chasse voisine. Les accents ne changent pas la chasse.
 */
function advance(ch: string): number {
  if ("œæŒÆ".includes(ch)) return 1.01;
  const c = ch.normalize("NFD")[0];
  if ("mMW".includes(c)) return 0.85;
  if (c === "w") return 0.7;
  if ("iljI'’.,:;!|\u202f".includes(c)) return 0.25;
  if ("frt-\u00a0 ".includes(c)) return 0.4;
  if (/[A-Z]/.test(c)) return 0.67;
  if (/[a-z]/.test(c)) return 0.57;
  return 0.68;
}

/**
 * Largeur (en em) du plus long morceau de titre que le navigateur ne peut pas couper : les mots, collés par leurs
 * espaces insécables, et coupables seulement après un trait d'union.
 */
function longestWord(title: string): number {
  const pieces = title.split(/[ \t\n]+/).flatMap((w) => w.split(/(?<=-)/));
  return Math.max(0, ...pieces.map((w) => [...w].reduce((sum, ch) => sum + advance(ch), 0)));
}

/** Place du titre sur la ligne (en cqi) et taille par défaut, par mise en page ; c : la longueur du dos. */
const ROOM: Record<JacketLayout, { room: number; size: number }> = {
  a: { room: 78, size: 13.5 }, // face de 80cqi entre ses marges (11 et 9cqi)
  b: { room: 66, size: 12 }, // le cadre : 80cqi moins 2 × 6cqi de retrait
  c: { room: 124, size: 17 }, // 84 % de la hauteur de la face (150cqi)
  d: { room: 78, size: 8.5 },
};

/**
 * Taille du titre (en cqi). Là où la mise en page l'enferme, au-dessus de la barre (a) ou le long du dos (c), un
 * titre long rétrécit. Partout, son plus long mot tient sur la ligne : la couverture ne coupe jamais un mot par un
 * trait d'union (Firefox, Safari et Chrome sur Android le feraient, « La der-nière des Wilberforce »).
 * Sans changement à faire, b et d gardent la taille de leur feuille de style (undefined).
 * Sert à la couverture du site (src/components/Jacket.tsx) et à celle des images d'aperçu (src/og/draw.tsx).
 */
export function titleFit({ title, jacket }: Book): number | undefined {
  const n = [...title].length;
  const { room, size } = ROOM[jacket.layout];
  const word = room / longestWord(title);
  if (jacket.layout === "a") return Math.min(size, Math.sqrt(6200 / n), word);
  if (jacket.layout === "c") return Math.min(Math.min(size, Math.max(8, 270 / n)), word);
  return word < size ? word : undefined;
}
