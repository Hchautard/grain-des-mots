"use client";

import { useEffect, useState } from "react";
import { ASSOCIATION, membershipAt } from "@/lib/shop";
import { ExternalArrow } from "./Icons";
import NewTab from "./NewTab";
import styles from "./AssociationPanel.module.css";

type Props = {
  /** Instant de la construction : l'année du HTML statique, avant que le navigateur ne la relise. */
  builtAt: number;
  heading: "h2" | "h3";
};

/**
 * Titre, tarifs et lien d'adhésion. Le site est statique et peut passer le 1er janvier sans être
 * reconstruit : l'année est relue dans le navigateur, comme les étiquettes « À venir » et « Passée ».
 */
export default function Membership({ builtAt, heading: Sub }: Props) {
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);
  const membership = membershipAt(new Date(now));

  return (
    <>
      <Sub className={styles.joinHead}>Adhérer en {membership.year}</Sub>
      <p className={`${styles.fee} tabular`}>
        {ASSOCIATION.fee}
        <span>
          ou {ASSOCIATION.reducedFee} pour les {ASSOCIATION.reducedFor}
        </span>
        {!membership.current && (
          <span>
            Tarifs {ASSOCIATION.year}, à confirmer pour {membership.year} auprès de la librairie.
          </span>
        )}
      </p>
      <a className="btn bevel" href={membership.href} target="_blank" rel="noopener">
        Adhérer en ligne sur HelloAsso
        <NewTab />
        <ExternalArrow />
      </a>
    </>
  );
}
