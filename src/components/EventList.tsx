import Link from "next/link";
import { eventParts, type AgendaItem } from "@/lib/agenda";
import Upcoming from "./Upcoming";
import styles from "./EventList.module.css";

type Props = {
  events: AgendaItem[];
  /** L'instant d'Agenda : celui de la construction dans le HTML statique, celui du visiteur ensuite. */
  now: number;
  headingLevel?: "h3" | "h2";
};

/** Le programme : une ligne par rencontre, la date en tête. L'ordre est décidé par Agenda. */
export default function EventList({ events, now, headingLevel: H = "h3" }: Props) {
  return (
    <ol className={styles.list}>
      {events.map((ev) => {
        const d = eventParts(ev.start);
        const elsewhere = ev.place !== "Le Grain des Mots";
        return (
          <li key={ev.slug} className={styles.row}>
            <time className={`${styles.date} tabular`} dateTime={ev.start}>
              <span className={styles.weekday}>{d.weekday}</span>
              <span className={styles.day}>{d.day}</span>
              <span className={styles.month}>
                {d.monthShort} {d.year}
              </span>
            </time>
            <div className={styles.body}>
              <H className={styles.title}>
                <Link href={`/blog/${ev.slug}/`}>{ev.title}</Link>
              </H>
              {ev.book && (
                <p className={styles.book}>
                  <cite>{ev.book.title}</cite> · {ev.book.publisher}
                </p>
              )}
              <p className={styles.meta}>
                {ev.host && <span>{ev.host.startsWith("Lecture") ? ev.host : `Animée par ${ev.host}`}</span>}
                {elsewhere && (
                  <span>
                    {ev.place}
                    {ev.address ? `, ${ev.address}` : ""}
                  </span>
                )}
              </p>
            </div>
            <div className={styles.aside}>
              <span className={`${styles.hour} tabular`}>{d.hour}</span>
              <Upcoming start={ev.start} builtAt={now} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
