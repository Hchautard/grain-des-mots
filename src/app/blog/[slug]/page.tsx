import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Jacket from "@/components/Jacket";
import Slip from "@/components/Slip";
import Upcoming from "@/components/Upcoming";
import AddToCalendar from "@/components/AddToCalendar";
import { ArrowLeft, ArrowRight, ExternalArrow, Mail } from "@/components/Icons";
import { eventParts } from "@/lib/agenda";
import { formatDate, getAllPosts, getPost, tagHref, tagsOf, TYPE_LABELS } from "@/lib/posts";
import { BASE_PATH, ogImage, OPEN_GRAPH } from "@/lib/site";
import { orderMailto, SHOP } from "@/lib/shop";
import s from "./article.module.css";
import NewTab from "@/components/NewTab";

type Params = { slug: string };

/** L'instant de la construction : l'étiquette « À venir » et le lien vers l'agenda sont écrits à cette heure. */
const BUILT_AT = Date.now();

export function generateStaticParams(): Params[] {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  // L'image du billet (og.png/route.tsx) : la couverture dessinée, ou la date d'une rencontre sans livre.
  const images = ogImage(
    `/blog/${post.slug}/og.png`,
    post.book
      ? `Couverture dessinée de «\u00a0${post.book.title}\u00a0» (${post.book.author}) et titre du billet, sur la table de la librairie.`
      : `Titre du billet et date de la rencontre, sur la table de la librairie.`,
  );
  return {
    title: post.title,
    description: post.summary,
    openGraph: { ...OPEN_GRAPH, type: "article", title: post.title, description: post.summary, images },
    twitter: { card: "summary_large_image", images },
  };
}

export default async function Article({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const all = getAllPosts();
  const index = all.findIndex((p) => p.slug === slug);
  const newer = all[index - 1];
  const older = all[index + 1];
  const ev = post.event ? eventParts(post.event.start) : null;

  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <Link href="/blog/" className={`link-quiet ${s.back}`}>
          <ArrowLeft />
          Le blog des Amis
        </Link>

        <article className={s.layout}>
          <aside className={s.object} aria-hidden={post.book ? undefined : true}>
            {post.book ? (
              <>
                <Jacket book={post.book} className={s.jacket} />
                {post.signature && (
                  <Slip className={s.slip}>
                    <p>Coup de cœur du comité de lectrices</p>
                    <p className={s.slipSig}>signé {post.signature}</p>
                  </Slip>
                )}
              </>
            ) : ev ? (
              <div className={`${s.dateBlock} bevel tabular`}>
                <span className={s.dbWeekday}>{ev.weekday}</span>
                <span className={s.dbDay}>{ev.day}</span>
                <span>
                  {ev.month} {ev.year}
                </span>
              </div>
            ) : null}
          </aside>

          <div className={`${s.sheet} stucco on-stucco`}>
            <header className={s.header}>
              <h1 className={s.title}>{post.title}</h1>
              <p className={s.meta}>
                <span className={s.type}>{TYPE_LABELS[post.type].one}</span>
                {post.dateKnown && <span>publié le {formatDate(post.date)}</span>}
                {post.signature && <span>signé {post.signature}</span>}
              </p>
            </header>

            {(post.event || post.book) && (
              <dl className={s.facts}>
                {post.event && ev && (
                  <>
                    <div>
                      <dt>Quand</dt>
                      <dd className={`${s.when} tabular`}>
                        <span>
                          {ev.weekday} {ev.day} {ev.month} {ev.year}, {ev.hour}
                        </span>
                        <Upcoming start={post.event.start} builtAt={BUILT_AT} tone="stucco" />
                      </dd>
                      <AddToCalendar
                        className={s.factLink}
                        href={`${BASE_PATH}/agenda/${post.slug}.ics`}
                        start={post.event.start}
                        builtAt={BUILT_AT}
                      />
                    </div>
                    <div>
                      <dt>Où</dt>
                      <dd>
                        {post.event.place}
                        {post.event.address ? `, ${post.event.address}` : ""}
                      </dd>
                    </div>
                    {post.event.host && (
                      <div>
                        <dt>{post.event.host.startsWith("Lecture") ? "Qui" : "Animée par"}</dt>
                        <dd>{post.event.host}</dd>
                      </div>
                    )}
                    {post.event.practical && (
                      <div>
                        <dt>Pratique</dt>
                        <dd>{post.event.practical}</dd>
                      </div>
                    )}
                  </>
                )}
                {post.book && (
                  <div>
                    <dt>Le livre</dt>
                    <dd>
                      <cite>{post.book.title}</cite>, {post.book.author}, {post.book.publisher}
                    </dd>
                    {/* Comme en boutique : la librairie fait venir le livre. L'e-mail est écrit, le visiteur l'envoie. */}
                    <dd className={`${s.factLink} ${s.order}`}>
                      <a className="link-quiet" href={orderMailto(post.book)}>
                        <Mail />
                        Le commander par e-mail
                      </a>
                      <span>
                        ou au{" "}
                        <a href={SHOP.phoneHref} className="tabular">
                          {SHOP.phone}
                        </a>
                      </span>
                    </dd>
                  </div>
                )}
              </dl>
            )}

            <div className={s.body} dangerouslySetInnerHTML={{ __html: post.html }} />

            {post.excerpt && (
              <figure className={s.excerpt}>
                <blockquote>
                  <p>«&nbsp;{post.excerpt}&nbsp;»</p>
                </blockquote>
                <figcaption>{post.source ? "Extrait du billet original" : "Extrait du billet"}</figcaption>
              </figure>
            )}

            {/* Seuls les billets repris de l'ancien blog ont une source ; ceux écrits depuis l'espace des libraires n'en ont pas. */}
            {post.source && (
              <footer className={s.source}>
                <p>
                  Texte réécrit pour ce concept à partir du billet original publié sur le blog des Amis du Grain
                  des Mots.
                </p>
                <a className="link-quiet" href={post.source} target="_blank" rel="noopener">
                  Lire le billet original
                  <NewTab />
                  <ExternalArrow />
                </a>
              </footer>
            )}

            <ul className={s.tags} aria-label="Classé dans">
              {tagsOf(post).map((tag) => (
                <li key={`${tag.group}-${tag.value}`}>
                  <Link href={tagHref(tag)} className="bevel">
                    {tag.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <nav className={s.pager} aria-label="Billets voisins">
          {older ? (
            <Link href={`/blog/${older.slug}/`} className={s.pagerLink}>
              <span className={s.pagerDir}>
                <ArrowLeft /> Plus ancien
              </span>
              <span className={s.pagerTitle}>{older.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {newer && (
            <Link href={`/blog/${newer.slug}/`} className={`${s.pagerLink} ${s.pagerNext}`}>
              <span className={s.pagerDir}>
                Plus récent <ArrowRight />
              </span>
              <span className={s.pagerTitle}>{newer.title}</span>
            </Link>
          )}
        </nav>
      </main>
    </>
  );
}
