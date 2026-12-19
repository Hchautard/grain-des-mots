import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { ArrowRight } from "@/components/Icons";
import s from "./pages.module.css";

// Sans titre propre, l'onglet et les lecteurs d'écran annonceraient l'accueil sur une adresse inconnue.
export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <header className={s.head}>
          <h1>Cette page n&apos;est pas sur la table</h1>
          <p className={s.lead}>
            Elle a peut-être changé d&apos;adresse avec la nouvelle version du site. Le blog et les rencontres
            sont toujours là.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: "1rem 2rem" }}>
            <Link href="/" className="link-quiet">
              Revenir à l&apos;accueil <ArrowRight />
            </Link>
            <Link href="/blog/" className="link-quiet">
              Le blog des Amis <ArrowRight />
            </Link>
          </p>
        </header>
      </main>
    </>
  );
}
