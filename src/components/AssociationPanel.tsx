import { ASSOCIATION } from "@/lib/shop";
import Membership from "./Membership";
import styles from "./AssociationPanel.module.css";

/** Instant de la construction, pour l'année de l'adhésion dans le HTML statique. */
const BUILT_AT = Date.now();

const ACTIVITIES = [
  "des rencontres avec des auteurs et des éditeurs autour des nouvelles parutions",
  "deux rendez-vous par an\u00a0: «\u00a0Les Livres partent en vacances\u00a0» et la rentrée littéraire en septembre",
  "la participation à la Comédie du Livre",
  "des lectures musicales en médiathèque, au Gazette café, dans les parcs",
  "des ateliers de lecture dans les lycées",
  "un comité de lectrices qui lit toute l’année et affiche ses coups de cœur en librairie",
];

/** Le panneau d'affichage de l'association, posé sur la table. */
export default function AssociationPanel({ headingId, as: H = "h2" }: { headingId: string; as?: "h1" | "h2" }) {
  // Les intertitres suivent le niveau du titre : h2 sous un h1 (page Les Amis), h3 sous un h2 (accueil).
  const Sub = H === "h1" ? "h2" : "h3";
  return (
    <div className={`${styles.panel} stucco on-stucco`}>
      <div className={styles.lead}>
        <H id={headingId} className={styles.heading}>
          Les Amis du Grain des Mots
        </H>
        <blockquote className={styles.quote}>
          <p>
            «&nbsp;Parce que nous aimons les livres, et qu’une librairie indépendante est un lieu unique,
            précieux…&nbsp;»
          </p>
        </blockquote>
        <p className={styles.text}>
          Depuis {ASSOCIATION.since}, une association de lecteurs soutient la librairie. Ils sont{" "}
          {ASSOCIATION.members}, attachés à l’équilibre fragile de la chaîne du livre et à ce lieu
          d’échanges, de convivialité et de conseils.
        </p>
        <Sub className={styles.subhead}>Ce que font les Amis</Sub>
        <ul className={styles.activities}>
          {ACTIVITIES.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>

      <div className={styles.join}>
        <Membership builtAt={BUILT_AT} heading={Sub} />
        <p className={styles.paper}>
          Ou déposez le bulletin d’adhésion à la librairie, avec votre règlement. Le siège de
          l’association est à la librairie.
        </p>
        <p className={styles.closing}>Rejoignez-nous, la lecture n’est pas un plaisir solitaire&#8239;!</p>
      </div>
    </div>
  );
}
