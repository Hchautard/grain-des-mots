import ShopStatus from "./ShopStatus";
import FacadeDrawing from "./FacadeDrawing";
import { ExternalArrow, Mail, Phone } from "./Icons";
import { SHOP } from "@/lib/shop";
import styles from "./VisitPanel.module.css";
import NewTab from "./NewTab";

/** Venir à la librairie : l'état du jour, la semaine, l'adresse, la façade à reconnaître. */
export default function VisitPanel({ headingId, as: H = "h2" }: { headingId: string; as?: "h1" | "h2" }) {
  return (
    <div className={styles.grid}>
      <div className={styles.info}>
        <H id={headingId} className={styles.heading}>
          Venir à la librairie
        </H>
        <ShopStatus variant="board" />

        <div className={styles.columns}>
          <address className={styles.address}>
            <span className={styles.street}>{SHOP.street}</span>
            <span>
              {SHOP.postcode} {SHOP.city}
            </span>
            <span className={styles.tram}>{SHOP.tram}</span>
            <span className={styles.hint}>
              Repérez la façade de l&apos;ancien cinéma et l&apos;enseigne peinte en lettres noires.
            </span>
          </address>

          <div className={styles.order}>
            <p className={styles.orderLead}>
              Un livre à commander ? Appelez ou écrivez : la librairie le fait venir pour vous.
            </p>
            <a className={styles.contact} href={SHOP.phoneHref}>
              <Phone />
              <span className="tabular">{SHOP.phone}</span>
            </a>
            <a className={styles.contact} href={`mailto:${SHOP.email}?subject=Commande`}>
              <Mail />
              <span>{SHOP.email}</span>
            </a>
          </div>
        </div>

        <div className={styles.actions}>
          <a className="btn btn--stucco bevel" href={SHOP.directionsUrl} target="_blank" rel="noopener">
            Itinéraire jusqu&apos;à la librairie
            <NewTab />
            <ExternalArrow />
          </a>
          <a className="link-quiet" href={SHOP.mapUrl} target="_blank" rel="noopener">
            Voir sur OpenStreetMap
            <NewTab />
            <ExternalArrow />
          </a>
        </div>
      </div>

      <FacadeDrawing className={styles.facade} />
    </div>
  );
}
