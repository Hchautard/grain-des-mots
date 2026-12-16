"use client";

import { useState } from "react";
import Jacket from "./Jacket";
import { JACKET_COLOR_LABELS, JACKET_LAYOUT_LABELS } from "@/lib/jacket";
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

  const book = (color: JacketColor, layout: JacketLayout): Book => ({
    title: values.title.trim() || FIELDS[0].placeholder,
    author: values.author.trim() || FIELDS[1].placeholder,
    publisher: values.publisher.trim() || FIELDS[2].placeholder,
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
            <ul className={styles.covers}>
              {COLORS.map(([color, colorLabel]) => (
                <li key={color}>
                  <Jacket book={book(color, layout)} />
                  <p className={styles.color}>{colorLabel}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
