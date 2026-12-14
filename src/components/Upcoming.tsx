"use client";

import { useEffect, useState } from "react";
import styles from "./EventList.module.css";

/** « À venir » ou « Passée », décidé à l'heure du visiteur, pas à celle de la construction du site. */
export default function Upcoming({ start, tone = "wood" }: { start: string; tone?: "wood" | "stucco" }) {
  const [state, setState] = useState<"upcoming" | "past" | null>(null);
  useEffect(() => {
    setState(new Date(start).getTime() > Date.now() ? "upcoming" : "past");
  }, [start]);
  if (!state) return null;
  return (
    <span
      className={`${styles.when} ${state === "upcoming" ? styles.upcoming : styles.past} ${
        tone === "stucco" ? styles.onStucco : ""
      } bevel`}
    >
      {state === "upcoming" ? "À venir" : "Passée"}
    </span>
  );
}
