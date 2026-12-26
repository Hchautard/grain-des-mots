"use client";

import { useEffect, useRef, useState } from "react";
import Jacket from "./Jacket";
import { JACKET_COLOR_LABELS, JACKET_LAYOUT_LABELS } from "@/lib/jacket";
import { typo } from "@/lib/typo";
import type { Book, JacketColor, JacketLayout } from "@/lib/posts";
import styles from "./CoverTryout.module.css";

type Field = "title" | "author" | "publisher";

/** Les champs du bloc « Livre », avec les noms du formulaire. Vides, les couvertures montrent l'indication. */
const FIELDS: { name: Field; label: string; placeholder: string }[] = [
  { name: "title", label: "Titre", placeholder: "Titre du livre" },
  { name: "author", label: "Auteur ou autrice", placeholder: "Prénom Nom" },
  { name: "publisher", label: "Éditeur", placeholder: "Éditeur" },
];

const COLORS = Object.entries(JACKET_COLOR_LABELS) as [JacketColor, string][];
const LAYOUTS = Object.entries(JACKET_LAYOUT_LABELS) as [JacketLayout, string][];

/**
 * Les vingt couvertures (cinq couleurs, quatre mises en page) dessinées par le même composant que le site :
 * ce qu'on voit ici est ce qui sera sur la table, titre long compris.
 */
export default function CoverTryout() {
  const [values, setValues] = useState<Record<Field, string>>({ title: "", author: "", publisher: "" });

  // Même typographie que le billet publié (src/lib/posts.ts) : la couverture essayée est celle du site.
  const book = (color: JacketColor, layout: JacketLayout): Book => ({
    title: typo(values.title.trim() || FIELDS[0].placeholder),
    author: typo(values.author.trim() || FIELDS[1].placeholder),
    publisher: typo(values.publisher.trim() || FIELDS[2].placeholder),
    jacket: { color, layout },
  });

  return (
    <div className={styles.tryout}>
      <fieldset className={styles.fields}>
        <legend>Le livre</legend>
        {FIELDS.map((field) => (
          <label key={field.name} className={styles.field}>
            <span>{field.label}</span>
            <input
              type="text"
              value={values[field.name]}
              placeholder={field.placeholder}
              autoComplete="off"
              onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
            />
          </label>
        ))}
      </fieldset>

      <div className={styles.layouts}>
        {LAYOUTS.map(([layout, label]) => (
          <section key={layout} className={styles.layout} aria-labelledby={`mise-en-page-${layout}`}>
            <h2 id={`mise-en-page-${layout}`}>{label}</h2>
            <CoverRow label={`${label} : les cinq couleurs`}>
              {COLORS.map(([color, colorLabel]) => (
                <li key={color}>
                  <Jacket book={book(color, layout)} />
                  <p className={styles.color}>{colorLabel}</p>
                </li>
              ))}
            </CoverRow>
          </section>
        ))}
      </div>
    </div>
  );
}

/**
 * Une mise en page, cinq couleurs. Sur téléphone la rangée défile de côté : elle entre alors dans l'ordre
 * de tabulation, pour qu'on la fasse défiler aux flèches du clavier. Quand tout tient, elle n'en est pas.
 */
function CoverRow({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const row = ref.current!;
    const measure = () => setScrolls(row.scrollWidth > row.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={ref} className={styles.covers} tabIndex={scrolls ? 0 : undefined} aria-label={scrolls ? label : undefined}>
      {children}
    </ul>
  );
}
