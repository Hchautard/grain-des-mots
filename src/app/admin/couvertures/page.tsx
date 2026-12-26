import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import CoverTryout from "@/components/CoverTryout";
import { ArrowLeft } from "@/components/Icons";
import { BASE_PATH } from "@/lib/site";
import s from "../../pages.module.css";

// Dans l'espace des libraires, à côté de Sveltia CMS (public/admin/) : le champ « Couverture » du formulaire
// renvoie ici. Les couleurs et les mises en page s'y choisissent sur des noms ; cette page montre les dessins.
export const metadata: Metadata = {
  title: "Essayer une couverture",
  description: "Les vingt couvertures que le site sait dessiner, avec le titre, l’auteur et l’éditeur du livre.",
};

export default function Couvertures() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        {/* L'espace des libraires est une page statique hors de Next : un lien simple, préfixé à la main. */}
        <a href={`${BASE_PATH}/admin/`} className={`link-quiet ${s.back}`}>
          <ArrowLeft />
          Espace des libraires
        </a>
        <header className={s.head}>
          <h1>Essayer une couverture</h1>
          <p className={s.lead}>
            Tapez le titre, l’auteur et l’éditeur du livre&nbsp;: voici les vingt couvertures que le site sait
            dessiner. Retenez la couleur et la mise en page, puis choisissez-les dans le formulaire du billet, sous
            «&nbsp;Livre › Couverture&nbsp;».
          </p>
        </header>
        <CoverTryout />
      </main>
    </>
  );
}
