import Link from "next/link";
import Wordmark from "./Wordmark";
import { Menu } from "./Icons";
import styles from "./SiteHeader.module.css";

export const NAV = [
  { href: "/blog/par/type/coups-de-coeur/", label: "Coups de cœur" },
  { href: "/rencontres/", label: "Rencontres" },
  { href: "/blog/", label: "Le blog" },
  { href: "/les-amis/", label: "Les Amis" },
  { href: "/venir/", label: "Venir" },
];

/** Sur l'accueil, l'enseigne est sur le chevalet : l'en-tête ne garde que la navigation. */
export default function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className={[styles.header, home ? styles.home : ""].join(" ")}>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      {!home && (
        <Link href="/" className={`${styles.plaque} bevel`} aria-label="Le Grain des Mots, accueil">
          <Wordmark variant="stack" />
        </Link>
      )}
      <nav aria-label="Navigation principale" className={styles.nav}>
        <ul className={styles.list}>
          {NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
        <details className={styles.menu}>
          <summary className="bevel">
            <Menu className={styles.menuIcon} />
            Menu
          </summary>
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </header>
  );
}
