import Link from "next/link";
import Wordmark from "./Wordmark";
import { ASSOCIATION, SHOP } from "@/lib/shop";
import { BASE_PATH, FEED_PATH } from "@/lib/site";
import { NAV } from "./SiteHeader";
import styles from "./SiteFooter.module.css";
import NewTab from "./NewTab";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.sign}>
          <Wordmark variant="stack" className={styles.mark} />
          <p className={styles.tagline}>{SHOP.tagline}.</p>
        </div>

        <address className={styles.block}>
          <span className={styles.label}>Adresse</span>
          {SHOP.street}
          <br />
          {SHOP.postcode} {SHOP.city}
          <br />
          {SHOP.tram}
        </address>

        <div className={styles.block}>
          <span className={styles.label}>Commander un livre</span>
          <a href={SHOP.phoneHref} className="tabular">
            {SHOP.phone}
          </a>
          <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a>
        </div>

        <nav className={styles.block} aria-label="Plan du site">
          <span className={styles.label}>Le site</span>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.block}>
          <span className={styles.label}>Ailleurs</span>
          {SHOP.socials.map((s) => (
            <a key={s.href} href={s.href} rel="noopener" target="_blank">
              {s.label}
              <NewTab />
            </a>
          ))}
          <a href={ASSOCIATION.oldBlog} rel="noopener" target="_blank">
            L&apos;ancien blog des Amis
            <NewTab />
          </a>
          <a href={`${BASE_PATH}${FEED_PATH}`} type="application/rss+xml">
            Le blog en flux RSS
          </a>
        </div>
      </div>

      <div className={`wrap ${styles.concept}`}>
        <p>
          Concept de refonte non officiel, réalisé comme projet portfolio. Ce site n&apos;est pas affilié à la
          librairie Le Grain des Mots ni à l&apos;association Les Amis du Grain des Mots. Les informations
          pratiques et les billets proviennent de leurs sites publics ; les couvertures sont redessinées et les
          textes d&apos;articles réécrits pour la démonstration.
        </p>
      </div>
    </footer>
  );
}
