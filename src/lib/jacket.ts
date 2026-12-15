import type { Book } from "./posts";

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
