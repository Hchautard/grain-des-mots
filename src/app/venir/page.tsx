import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import VisitPanel from "@/components/VisitPanel";
import ShopMap from "@/components/ShopMap";
import { SHOP } from "@/lib/shop";
import s from "../pages.module.css";
import NewTab from "@/components/NewTab";

export const metadata: Metadata = {
  title: "Venir à la librairie",
  description: "2 cours Gambetta, Montpellier. Lundi 14h–19h, du mardi au samedi 10h–19h. Tram 3 et 5.",
};

export default function Venir() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className={`wrap ${s.page}`}>
        <VisitPanel headingId="h-venir" as="h1" />

        <section className={s.section} aria-labelledby="h-plan">
          <h2 id="h-plan">Le plan du quartier</h2>
          <ShopMap />
        </section>

        <section className={`${s.section} no-print`} aria-labelledby="h-suivre">
          <h2 id="h-suivre">Suivre la librairie</h2>
          <ul className={s.guests}>
            {SHOP.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noopener">
                  {social.label}
                  <NewTab />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
