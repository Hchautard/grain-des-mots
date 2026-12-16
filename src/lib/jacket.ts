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
  a: "Titre en tête, barre d'encre",
  b: "Titre centré dans un cadre",
  c: "Titre le long du dos",
  d: "Grand nom d'auteur et octogone",
};

/**
 * Taille du titre (en cqi) là où la mise en page l'enferme : au-dessus de la barre (a), le long du dos (c).
 * Les titres saisis dans l'espace des libraires peuvent être longs ; plus ils le sont, plus le titre rétrécit.
 * Sert à la couverture du site (src/components/Jacket.tsx) et à celle des images d'aperçu (src/og/draw.tsx).
 */
export function titleFit({ title, jacket }: Book): number | undefined {
  const n = [...title].length;
  if (jacket.layout === "a") return Math.min(13.5, Math.sqrt(6200 / n));
  if (jacket.layout === "c") return Math.min(17, Math.max(8, 270 / n));
  return undefined;
}
