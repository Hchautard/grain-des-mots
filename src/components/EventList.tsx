import Link from "next/link";
import { eventParts, type Post } from "@/lib/posts";
import Upcoming from "./Upcoming";
import styles from "./EventList.module.css";

type Props = { events: Post[]; headingLevel?: "h3" | "h2" };

/** Le programme : une ligne par rencontre, la date en tête. */
export default function EventList({ events, headingLevel: H = "h3" }: Props) {
  return (
    <ol className={styles.list}>
      {events.map((post) => {
        const ev = post.event!;
        const d = eventParts(ev.start);
        const elsewhere = ev.place !== "Le Grain des Mots";
        return (
          <li key={post.slug} className={styles.row}>
            <time className={`${styles.date} tabular`} dateTime={ev.start}>
              <span className={styles.weekday}>{d.weekday}</span>
              <span className={styles.day}>{d.day}</span>
              <span className={styles.month}>
                {d.monthShort} {d.year}
              </span>
            </time>
            <div className={styles.body}>
              <H className={styles.title}>
                <Link href={`/blog/${post.slug}/`}>{post.title}</Link>
              </H>
              {post.book && (
                <p className={styles.book}>
                  <cite>{post.book.title}</cite> · {post.book.publisher}
                </p>
              )}
              <p className={styles.meta}>
                {ev.host && <span>{ev.host.startsWith("Lecture") ? ev.host : `Animée par ${ev.host}`}</span>}
                {elsewhere && (
                  <span>
                    {ev.place}, {ev.address}
                  </span>
                )}
              </p>
            </div>
            <div className={styles.aside}>
              <span className={`${styles.hour} tabular`}>{d.hour}</span>
              <Upcoming start={ev.start} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
