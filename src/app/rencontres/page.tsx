import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import Agenda from "@/components/Agenda";
import SubscribeAgenda from "@/components/SubscribeAgenda";
import { ArrowRight } from "@/components/Icons";
import { toAgendaItem } from "@/lib/agenda";
import { getAllPosts } from "@/lib/posts";
import { SHOP } from "@/lib/shop";
import { AGENDA_PATH, AGENDA_WEBCAL, SITE_URL } from "@/lib/site";
import s from "../pages.module.css";

export const metadata: Metadata = {
  title: "Rencontres",
  description: "Rencontres d'auteurs et lectures au Grain des Mots, 2 cours Gambetta, Montpellier.",
};

const PAST_GUESTS = [
  "Alessandro Pignocchi",
  "Laurent Gaudé",
  "Valentine Goby",
  "Eugène Ebodé",
  "Joël Baqué",
  "Estelle-Sarah Bulle",
];

/** L'instant de la construction : le site est statique, le navigateur refait l'agenda à son heure. */
const BUILT_AT = Date.now();

export default function Rencontres() {
  const events = getAllPosts()
    .filter((p) => p.event)
    .map(toAgendaItem);

  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <header className={s.head}>
          <h1>Rencontres</h1>
          <p className={s.lead}>
            Des auteurs et des éditeurs viennent parler de leurs livres à la librairie, au 2 cours Gambetta, le
            plus souvent en soirée. Les Amis du Grain des Mots organisent aussi des lectures en ville.
          </p>
          <div>
            <a
              className="btn btn--stucco bevel"
              href={`mailto:${SHOP.email}?subject=${encodeURIComponent("Être informé des rencontres")}`}
            >
              Être prévenu des prochaines rencontres
              <ArrowRight />
            </a>
          </div>
          <SubscribeAgenda url={`${SITE_URL}${AGENDA_PATH}`} webcal={AGENDA_WEBCAL} />
        </header>

        <Agenda events={events} builtAt={BUILT_AT} headingLevel="h2" />

        <section className={s.section} aria-labelledby="h-invites">
          <h2 id="h-invites">Ils sont déjà venus</h2>
          <ul className={s.guests}>
            {PAST_GUESTS.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className={s.note}>Et bien d&apos;autres, passés et à venir.</p>
        </section>

        <section className={s.section} aria-labelledby="h-annee">
          <h2 id="h-annee">Chaque année</h2>
          <p className={s.lead}>
            « Les Livres partent en vacances » avant l&apos;été, la rentrée littéraire en septembre, la Comédie
            du Livre, et les Intégrales, lectures de midi à la Baignoire, 7 rue Brueys.
          </p>
        </section>
      </main>
    </>
  );
}
