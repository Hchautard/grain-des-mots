"use client";

import { useEffect, useState } from "react";
import { isUpcoming } from "@/lib/agenda";
import { CalendarAdd } from "./Icons";

type Props = {
  /** Le fichier .ics de la rencontre (src/app/agenda/[file]/route.ts). */
  href: string;
  start: string;
  /** Instant de la construction : le lien est dans le HTML statique si la rencontre était à venir. */
  builtAt: number;
  className?: string;
};

/**
 * « Ajouter à mon agenda », seulement tant que la rencontre est à venir, à l'heure du visiteur.
 * Un lien simple vers le fichier : le téléphone propose de l'ajouter au calendrier, l'ordinateur le télécharge.
 */
export default function AddToCalendar({ href, start, builtAt, className }: Props) {
  const [upcoming, setUpcoming] = useState(() => isUpcoming(start, builtAt));
  useEffect(() => setUpcoming(isUpcoming(start, Date.now())), [start]);
  if (!upcoming) return null;
  return (
    <dd className={className}>
      <a className="link-quiet" href={href} type="text/calendar">
        <CalendarAdd />
        Ajouter à mon agenda
      </a>
    </dd>
  );
}
