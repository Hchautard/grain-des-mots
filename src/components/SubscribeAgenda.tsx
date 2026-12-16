"use client";

import { useEffect, useState } from "react";
import { CalendarFeed, Chevron, ExternalArrow } from "./Icons";
import NewTab from "./NewTab";
import styles from "./SubscribeAgenda.module.css";

type Props = {
  /** https://…/agenda.ics : l'adresse à coller dans un agenda. */
  url: string;
  /** webcal://…/agenda.ics : ouvre l'abonnement dans l'application d'agenda du système. */
  webcal: string;
  className?: string;
};

type Copy = "idle" | "done" | "failed";

/**
 * S'abonner à l'agenda du site (/agenda.ics) : les rencontres publiées s'ajoutent d'elles-mêmes dans l'agenda
 * du lecteur. Aucun lien ne marche partout, d'où trois chemins : l'adresse d'abonnement de Google Agenda,
 * webcal:// pour les applications qui le reconnaissent (Calendrier d'Apple, Outlook, Thunderbird),
 * et l'adresse à copier pour les autres. Un volet natif (<details>) : fermé, il tient sur une ligne.
 */
export default function SubscribeAgenda({ url, webcal, className }: Props) {
  const [copy, setCopy] = useState<Copy>("idle");
  // « Adresse copiée » sur le bouton, le temps de le lire ; le message en dessous reste.
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(false), 2400);
    return () => clearTimeout(timer);
  }, [flash]);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(url);
      setCopy("done");
      setFlash(true);
    } catch {
      setCopy("failed");
    }
  }

  return (
    <details className={[styles.subscribe, className].filter(Boolean).join(" ")}>
      <summary className={`link-quiet ${styles.summary}`}>
        <CalendarFeed />
        S&apos;abonner à l&apos;agenda
        <Chevron className={styles.chevron} />
      </summary>
      <div className={styles.panel}>
        <p className={styles.hint}>
          Les rencontres annoncées ici s&apos;ajoutent d&apos;elles-mêmes à votre agenda. Pour Google Agenda,
          abonnez-vous depuis un ordinateur : le téléphone suit.
        </p>
        <ul className={styles.ways}>
          <li>
            <a
              className={`${styles.way} bevel`}
              href={`https://www.google.com/calendar/render?cid=${webcal}`}
              target="_blank"
              rel="noopener"
            >
              Google Agenda
              <NewTab />
              <ExternalArrow />
            </a>
          </li>
          <li>
            <a className={`${styles.way} bevel`} href={webcal}>
              Apple ou Outlook
            </a>
          </li>
          <li>
            <button type="button" className={`${styles.way} bevel`} onClick={copyAddress}>
              {flash ? "Adresse copiée" : "Copier l'adresse"}
            </button>
          </li>
        </ul>
        <p className={styles.status} aria-live="polite">
          {copy === "done" && "Adresse copiée. Collez-la dans votre agenda, là où il propose de s'abonner à partir d'une URL."}
          {copy === "failed" && (
            <>
              Copie impossible ici. L&apos;adresse : <span className={styles.address}>{url}</span>
            </>
          )}
        </p>
      </div>
    </details>
  );
}
