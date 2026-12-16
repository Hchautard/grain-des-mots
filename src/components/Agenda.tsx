"use client";

import { useEffect, useState } from "react";
import { sortAgenda, type AgendaItem } from "@/lib/agenda";
import EventList from "./EventList";
import styles from "./EventList.module.css";

type Props = {
  events: AgendaItem[];
  /** Instant de la construction : l'ordre du HTML statique, avant que le navigateur ne le refasse. */
  builtAt: number;
  /** Nombre de lignes affichées ; toutes par défaut. */
  limit?: number;
  headingLevel?: "h3" | "h2";
  /** Ajouté au message quand aucune rencontre n'est annoncée, pour dire ce que montre la liste. */
  pastNote?: string;
};

/**
 * Le programme dans l'ordre où on le lit : la prochaine rencontre en tête, puis les dernières passées.
 * L'ordre est refait à l'heure du visiteur, comme les étiquettes « À venir » et « Passée » :
 * le site est statique et peut rester des semaines sans être reconstruit.
 */
export default function Agenda({ events, builtAt, limit, headingLevel, pastNote }: Props) {
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);

  const { upcoming, past } = sortAgenda(events, now);
  const shown = [...upcoming, ...past].slice(0, limit);

  return (
    <>
      {upcoming.length === 0 && (
        <p className={styles.none}>
          <span>Aucune rencontre n&apos;est annoncée pour l&apos;instant.</span>
          {pastNote && past.length > 0 && <span className={styles.noneMore}>{pastNote}</span>}
        </p>
      )}
      <EventList events={shown} now={now} headingLevel={headingLevel} />
    </>
  );
}
