import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import AssociationPanel from "@/components/AssociationPanel";
import { ArrowRight, ExternalArrow } from "@/components/Icons";
import s from "../pages.module.css";
import NewTab from "@/components/NewTab";
import { ASSOCIATION } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Les Amis du Grain des Mots",
  description: `L’association de lecteurs qui soutient la librairie depuis 2008. Adhésion ${ASSOCIATION.year}\u00a0: ${ASSOCIATION.fee}.`,
};

export default function LesAmis() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <AssociationPanel headingId="h-amis" as="h1" />

        <section className={s.section} aria-labelledby="h-ecrire">
          <h2 id="h-ecrire">Écrire pour le blog</h2>
          <p className={s.lead}>
            Les adhérents peuvent proposer leurs textes aux administrateurs du blog, ou devenir contributeurs.
            Un billet fait en général de 1 000 à 3 000 signes.
          </p>
          <p style={{ marginTop: "1.5rem", display: "flex", flexWrap: "wrap", gap: "1rem 2rem" }}>
            <Link href="/blog/" className="link-quiet">
              Lire le blog des Amis
              <ArrowRight />
            </Link>
            <a href="https://lesamisdugraindesmots.fr/contact" className="link-quiet" target="_blank" rel="noopener">
              Écrire aux administrateurs
              <NewTab />
              <ExternalArrow />
            </a>
          </p>
        </section>
      </main>
    </>
  );
}
