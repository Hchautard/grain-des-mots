import type { CSSProperties } from "react";
import type { Book } from "@/lib/posts";
import { titleFit } from "@/lib/jacket";
import styles from "./Jacket.module.css";

type Props = {
  book: Book;
  className?: string;
  style?: CSSProperties;
  /** Masquée par défaut : elle double un titre déjà lu à côté. À désactiver quand elle est le seul contenu d'un lien. */
  decorative?: boolean;
};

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
