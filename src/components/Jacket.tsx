import type { CSSProperties } from "react";
import type { Book } from "@/lib/posts";
import styles from "./Jacket.module.css";

type Props = {
  book: Book;
  className?: string;
  style?: CSSProperties;
  /** Masquée par défaut : elle double un titre déjà lu à côté. À désactiver quand elle est le seul contenu d'un lien. */
  decorative?: boolean;
};

/**
 * Taille du titre (en cqi) là où la mise en page l'enferme : au-dessus de la barre (a), le long du dos (c).
 * Les titres saisis dans l'espace des libraires peuvent être longs ; plus ils le sont, plus le titre rétrécit.
 */
function titleFit({ title, jacket }: Book): number | undefined {
  const n = [...title].length;
  if (jacket.layout === "a") return Math.min(13.5, Math.sqrt(6200 / n));
  if (jacket.layout === "c") return Math.min(17, Math.max(8, 270 / n));
  return undefined;
}

/**
 * Couverture dessinée pour la maquette : composition typographique
 * en aplat, jamais la vraie couverture de l'éditeur.
 */
export default function Jacket({ book, className, style, decorative = true }: Props) {
  const { color, layout } = book.jacket;
  const fit = titleFit(book);
  return (
    <div
      className={[styles.jacket, styles[color], styles[`l${layout}`], className].filter(Boolean).join(" ")}
      style={fit ? ({ ...style, "--fit": fit.toFixed(2) } as CSSProperties) : style}
      aria-hidden={decorative || undefined}
    >
      <div className={styles.face}>
        <span className={styles.author}>{book.author}</span>
        <span className={styles.title}>{book.title}</span>
        {layout === "a" && <span className={styles.bar} />}
        {layout === "d" && <span className={styles.octagon} />}
        <span className={styles.publisher}>{book.publisher}</span>
      </div>
    </div>
  );
}
