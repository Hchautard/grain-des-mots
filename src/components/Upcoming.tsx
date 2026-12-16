"use client";

import { useEffect, useState } from "react";
import { isUpcoming } from "@/lib/agenda";
import styles from "./EventList.module.css";

type Props = {
  start: string;
  /** Instant de la construction : l'étiquette est dans le HTML statique, la ligne ne bouge pas au chargement. */
  builtAt: number;
  tone?: "wood" | "stucco";
};

/**
 * « À venir » ou « Passée ». Écrite au build, puis refaite à l'heure du visiteur : le site est statique et
 * peut rester des semaines sans être reconstruit. Seule une rencontre passée depuis la construction change.
 */
export default function Upcoming({ start, builtAt, tone = "wood" }: Props) {
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);
  const upcoming = isUpcoming(start, now);
  return (
    <span
      className={`${styles.when} ${upcoming ? styles.upcoming : styles.past} ${
        tone === "stucco" ? styles.onStucco : ""
      } bevel`}
    >
      {upcoming ? "À venir" : "Passée"}
    </span>
  );
}
