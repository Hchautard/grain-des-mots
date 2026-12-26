import type { CSSProperties } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Wordmark from "@/components/Wordmark";
import ShopStatus from "@/components/ShopStatus";
import BookStage from "@/components/book/BookStage";
import Jacket from "@/components/Jacket";
import Slip from "@/components/Slip";
import Agenda from "@/components/Agenda";
import SubscribeAgenda from "@/components/SubscribeAgenda";
import AssociationPanel from "@/components/AssociationPanel";
import VisitPanel from "@/components/VisitPanel";
import { ArrowRight, Phone } from "@/components/Icons";
import { agendaWindow, toAgendaItem } from "@/lib/agenda";
import { getAllPosts, TYPE_LABELS, type Post } from "@/lib/posts";
import { fillTable, TABLE_SLOTS, underColors, type TableSlot } from "@/lib/table";
import { SHOP } from "@/lib/shop";
import { AGENDA_PATH, AGENDA_WEBCAL, SITE_URL } from "@/lib/site";
import s from "./home.module.css";

/** L'instant de la construction : le site est statique, le navigateur refait l'agenda à son heure. */
const BUILT_AT = Date.now();

/** Un emplacement de la table : sa place dessinée et le nombre de livres sous la couverture. */
type Slot = { className: string; layers: number };

/** Les emplacements dessinés ; quels billets les remplissent est décidé par fillTable (src/lib/table.ts). */
const SLOTS: Record<TableSlot, Slot> = {
  topRight: { className: s.pileTopRight, layers: 2 },
  right: { className: s.pileRight, layers: 3 },
  center: { className: s.pileCenter, layers: 2 },
  bottomLeft: { className: s.pileBottomLeft, layers: 2 },
  front: { className: s.pileFront, layers: 3 },
};

function Pile({ post, slot, seed }: { post: Post; slot: Slot; seed: number }) {
  const book = post.book!;
  return (
    <Link href={`/blog/${post.slug}/`} className={`${s.pile} ${slot.className}`}>
      {/* Le nom du lien reprend le texte visible de la couverture (WCAG 2.5.3), précédé du type de billet. */}
      <span className="visually-hidden">{TYPE_LABELS[post.type].one}&nbsp;: </span>
      {underColors(book.jacket.color, slot.layers, seed).map((color, i) => (
        <span key={color} className={s.under} style={{ "--c": `var(--${color})`, "--i": i + 1 } as CSSProperties} />
      ))}
      <Jacket book={book} className={s.pileJacket} decorative={false} />
    </Link>
  );
}

export default function Home() {
  const posts = getAllPosts();
  const coups = posts.filter((p) => p.type === "coup-de-coeur").slice(0, 3);
  const { featured, piles, slip: slipPost } = fillTable(posts);
  const events = agendaWindow(posts.filter((p) => p.event).map(toAgendaItem), BUILT_AT, 5);

  return (
    <>
      {/* L'en-tête reste hors de la section pour être reconnu comme en-tête du site ;
          il est posé en absolu sur la table. Le contenu principal commence à l'enseigne. */}
      <SiteHeader home />

      <main id="contenu">
        <section className={s.hero} aria-labelledby="enseigne">
          <div className={s.table}>
            {TABLE_SLOTS.map((name, i) => {
              const post = piles.get(name);
              return post ? <Pile key={name} post={post} slot={SLOTS[name]} seed={i} /> : null;
            })}
            {slipPost && (
              <Slip className={s.heroSlip}>
                <p>«&nbsp;{slipPost.excerpt}&nbsp;»</p>
                <p className={s.slipSig}>{slipPost.signature}, comité de lectrices</p>
              </Slip>
            )}
          </div>
  
          {featured?.book && (
            <BookStage
              className={s.book}
              book={{
                title: featured.book.title,
                author: featured.book.author,
                publisher: featured.book.publisher,
                signature: featured.signature,
              }}
            />
          )}
  
          <div className={s.heroInner}>
            <div className={`${s.easel} stucco on-stucco bevel`}>
              <div className={s.signRow}>
                <h1 id="enseigne" className={s.mark}>
                  <Wordmark />
                  <span className="visually-hidden">, librairie à Montpellier</span>
                </h1>
                <p className={s.trade}>
                  <span className={s.caps}>Librairie</span>
                  <span>
                    indépendante et généraliste,<span className={s.tradeLong}> à Montpellier</span> depuis 2003.
                  </span>
                </p>
              </div>
  
              <ShopStatus variant="easel" />
  
              <div className={s.where}>
                <p className={s.street}>
                  {SHOP.street}, {SHOP.city}
                </p>
                <p className={s.tram}>{SHOP.tram}</p>
              </div>
  
              <div className={s.actions}>
                <a className="btn bevel" href="#venir">
                  Venir à la librairie
                  <ArrowRight />
                </a>
                <a className={s.phone} href={SHOP.phoneHref}>
                  <Phone />
                  <span className={s.phoneText}>
                    <span className={s.phoneLabel}>Commander un livre</span>
                    <span className="tabular">{SHOP.phone}</span>
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="h-coups">
          <div className="wrap">
            <div className="section-head">
              <h2 id="h-coups">Les coups de cœur du comité de lectrices</h2>
              <p>
                Toute l’année, le comité de lectrices des Amis du Grain des Mots lit, choisit, et affiche ses
                coups de cœur en librairie.
              </p>
            </div>

            <div className={s.coups}>
              <div className={s.coupsTable}>
                {coups.map((post, i) => (
                  <div key={post.slug} className={`${s.coupObject} ${s[`co${i}`]}`}>
                    <Link href={`/blog/${post.slug}/`} className={s.coupBook} tabIndex={-1} aria-hidden="true">
                      {i === 0 &&
                        ["#2e4bc6", "#e4572e"].map((color, j) => (
                          <span key={color} className={s.under} style={{ "--c": color, "--i": j + 1 } as CSSProperties} />
                        ))}
                      <Jacket book={post.book!} className={s.coupJacket} />
                    </Link>
                    {post.excerpt && (
                      <Slip className={s.coupSlip}>
                        <p>«&nbsp;{post.excerpt}&nbsp;»</p>
                        <p className={s.slipSig}>{post.signature}</p>
                      </Slip>
                    )}
                  </div>
                ))}
              </div>

              <ol className={s.legend}>
                {coups.map((post) => (
                  <li key={post.slug} className={s.legendItem}>
                    <h3>
                      <Link href={`/blog/${post.slug}/`}>{post.book!.title}</Link>
                    </h3>
                    <p className={s.coupBy}>
                      {post.book!.author} · {post.book!.publisher}
                    </p>
                    <p className={s.coupSummary}>{post.summary}</p>
                    {post.signature && <p className={s.coupSig}>Coup de cœur signé {post.signature}</p>}
                  </li>
                ))}
              </ol>
            </div>

            <Link href="/blog/par/type/coups-de-coeur/" className={`link-quiet ${s.more}`}>
              Tous les coups de cœur
              <ArrowRight />
            </Link>
          </div>
        </section>

        <section className="section" aria-labelledby="h-rencontres">
          <div className={`wrap ${s.rencontres}`}>
            <div className={s.rencontresHead}>
              <h2 id="h-rencontres">Rencontres à la librairie</h2>
              <p>
                Des auteurs, des éditeurs, des lectures. Les rencontres ont lieu au 2 cours Gambetta, le plus
                souvent à 19h ou 19h30.
              </p>
              <a
                className="btn btn--stucco bevel"
                href={`mailto:${SHOP.email}?subject=${encodeURIComponent("Être informé des rencontres")}`}
              >
                Être prévenu des prochaines rencontres
                <ArrowRight />
              </a>
              <SubscribeAgenda url={`${SITE_URL}${AGENDA_PATH}`} webcal={AGENDA_WEBCAL} />

              <div className={s.yearly}>
                <h3>Chaque année</h3>
                <ul>
                  <li>«&nbsp;Les Livres partent en vacances&nbsp;», avant l’été</li>
                  <li>La rentrée littéraire, en septembre</li>
                  <li>La Comédie du Livre</li>
                  <li>Les Intégrales, lectures à la Baignoire</li>
                </ul>
              </div>
            </div>

            <div>
              <Agenda events={events} builtAt={BUILT_AT} limit={5} pastNote="Voici les dernières." />
              <Link href="/rencontres/" className={`link-quiet ${s.more}`}>
                Toutes les rencontres
                <ArrowRight />
              </Link>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="h-amis" id="les-amis">
          <div className="wrap">
            <AssociationPanel headingId="h-amis" />
          </div>
        </section>

        <section className="section" aria-labelledby="h-venir" id="venir">
          <div className="wrap">
            <VisitPanel headingId="h-venir" />
          </div>
        </section>
      </main>
    </>
  );
}
