import Link from "next/link";
import Jacket from "./Jacket";
import { eventParts } from "@/lib/agenda";
import { formatDate, TYPE_LABELS, type Post } from "@/lib/posts";
import styles from "./PostList.module.css";

/** La liste du blog : la couverture quand il y a un livre, la date sinon. */
export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ol className={styles.list}>
      {posts.map((post) => {
        const ev = post.event ? eventParts(post.event.start) : null;
        return (
          <li key={post.slug} className={styles.item}>
            <div className={styles.thumb} aria-hidden="true">
              {post.book ? (
                <Jacket book={post.book} />
              ) : ev ? (
                <span className={`${styles.dateTile} bevel tabular`}>
                  <span className={styles.tileDay}>{ev.day}</span>
                  <span>{ev.monthShort}</span>
                </span>
              ) : null}
            </div>
            <div className={styles.body}>
              <h2 className={styles.title}>
                <Link href={`/blog/${post.slug}/`}>{post.title}</Link>
              </h2>
              <p className={styles.meta}>
                <span className={styles.type}>{TYPE_LABELS[post.type].one}</span>
                {ev ? (
                  <span>
                    {ev.weekday} {ev.day} {ev.month} {ev.year}, {ev.hour}
                  </span>
                ) : (
                  <span>{formatDate(post.date)}</span>
                )}
                {post.book && post.type === "coup-de-coeur" && (
                  <span>
                    {post.book.author} · {post.book.publisher}
                  </span>
                )}
                {post.signature && <span>signé {post.signature}</span>}
              </p>
              <p className={styles.summary}>{post.summary}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
