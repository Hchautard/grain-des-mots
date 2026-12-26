import Link from "next/link";
import { getAllTags, GROUP_LABELS, tagHref, type TagGroup } from "@/lib/posts";
import styles from "@/app/pages.module.css";

/** Les rubriques du blog, chacune avec son adresse : plus de catégories en double. */
export default function Filters({ current }: { current?: { group: TagGroup; value: string } }) {
  const tags = getAllTags();
  const groups = (Object.keys(GROUP_LABELS) as TagGroup[]).filter((g) => tags.some((t) => t.group === g));
  return (
    <nav className={styles.filters} aria-label="Parcourir le blog">
      <div className={styles.filterGroup}>
        <h2>Tout</h2>
        <ul className={styles.chips}>
          <li>
            <Link href="/blog/" className={`${styles.chip} bevel`} aria-current={current ? undefined : "page"}>
              Tous les billets
            </Link>
          </li>
        </ul>
      </div>
      {groups.map((group) => (
        <div key={group} className={styles.filterGroup}>
          <h2>{GROUP_LABELS[group]}</h2>
          <ul className={styles.chips}>
            {tags
              .filter((t) => t.group === group)
              .map((tag) => {
                const active = current?.group === tag.group && current.value === tag.value;
                return (
                  <li key={tag.value}>
                    {/* Pas de préchargement : sur téléphone, les filtres sont en tête et toutes les étiquettes
                        se préchargeaient à l'ouverture du blog (36 requêtes), pour un clic sur l'une d'elles au plus. */}
                    <Link
                      href={tagHref(tag)}
                      prefetch={false}
                      className={`${styles.chip} bevel`}
                      aria-current={active ? "page" : undefined}
                    >
                      {tag.label}
                      <small className="tabular">{tag.count}</small>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
