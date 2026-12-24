"use client";

import { useEffect, useState } from "react";
import { WEEK, formatSpan, getShopState, type ShopState } from "@/lib/shop";
import styles from "./ShopStatus.module.css";

type Props = {
  /** "easel" : sur le chevalet de l'accueil ; "board" : version large des pages Venir. */
  variant?: "easel" | "board";
  className?: string;
};

/**
 * L'état de la librairie, calculé à l'heure de Paris chez le visiteur.
 * Le HTML statique affiche la semaine sans jour mis en avant ; l'état
 * apparaît dès que le navigateur connaît l'heure.
 * Pas d'aria-live : l'état se lit dans l'ordre de la page, et l'annoncer
 * au chargement (deux fois sur l'accueil) serait du bruit.
 */
export default function ShopStatus({ variant = "easel", className }: Props) {
  const [state, setState] = useState<ShopState | null>(null);

  useEffect(() => {
    const tick = () => setState(getShopState(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={[styles.status, styles[variant], className].filter(Boolean).join(" ")}>
      <p className={styles.now}>
        {state ? (
          <>
            <span className={[styles.tag, styles[state.kind], "bevel"].join(" ")}>{state.label}</span>
            <span className={styles.detail}>{state.detail}</span>
          </>
        ) : (
          <>
            <span className={[styles.tag, styles.pending, "bevel"].join(" ")}>Horaires</span>
            <span className={styles.detail}>du lundi au samedi</span>
          </>
        )}
      </p>

      <ol className={styles.week} aria-label="Horaires de la semaine">
        {WEEK.map((day, i) => {
          const isToday = state?.dayIndex === i;
          return (
            <li
              key={day.short}
              className={[styles.day, isToday ? styles.today : "", day.span ? "" : styles.off, "bevel"].join(" ")}
              aria-current={isToday ? "date" : undefined}
            >
              <abbr className={styles.dayName} title={day.long}>
                {day.short}
              </abbr>
              <span className={`${styles.hours} tabular`}>
                {day.span ? (
                  <>
                    {day.span.open / 60}
                    <span aria-hidden="true">–</span>
                    <span className="visually-hidden"> à </span>
                    {day.span.close / 60}
                  </>
                ) : (
                  // Trait d'union conditionnel : « fer-mé » sur deux lignes si la case est trop étroite.
                  <>fer&shy;mé</>
                )}
              </span>
              <span className="visually-hidden">{day.span ? `, ${formatSpan(day.span)}` : ""}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
