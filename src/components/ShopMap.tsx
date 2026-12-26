"use client";

import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalArrow } from "./Icons";
import { SHOP } from "@/lib/shop";
import styles from "./ShopMap.module.css";
import NewTab, { NEW_TAB_HTML } from "./NewTab";

type Status = "idle" | "ready" | "error";

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION =
  `&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d’OpenStreetMap${NEW_TAB_HTML}</a>`;
const ZOOM = 17;

/**
 * Le plan du quartier : fond OpenStreetMap, un seul repère, la librairie.
 * Leaflet n'est chargé que lorsque le plan approche de l'écran.
 * La molette ne zoome qu'après un clic sur le plan, pour ne pas confisquer le défilement de la page ;
 * au doigt, le plan se déplace à deux doigts.
 */
export default function ShopMap({ className = "" }: { className?: string }) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const el = mapEl.current;
    if (!el) return;
    let cancelled = false;

    const init = async () => {
      let L: typeof Leaflet;
      try {
        L = await import("leaflet");
      } catch {
        if (!cancelled) setStatus("error");
        return;
      }
      if (cancelled) return;

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const coarse = matchMedia("(pointer: coarse)").matches;
      const here: [number, number] = [SHOP.geo.lat, SHOP.geo.lon];

      const map = L.map(el, {
        center: here,
        zoom: ZOOM,
        minZoom: 13,
        maxZoom: 19,
        scrollWheelZoom: false,
        dragging: !coarse,
        zoomAnimation: !reduced,
        fadeAnimation: !reduced,
        markerZoomAnimation: !reduced,
        inertia: !reduced,
        zoomControl: false,
      });
      mapRef.current = map;
      L.control.zoom({ zoomInTitle: "Zoom avant", zoomOutTitle: "Zoom arrière" }).addTo(map);
      map.attributionControl.setPrefix(`<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet${NEW_TAB_HTML}</a>`);

      let loaded = false;
      let failures = 0;
      L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION })
        .on("tileload", () => {
          if (!loaded) {
            loaded = true;
            setStatus("ready");
          }
        })
        .on("tileerror", () => {
          failures += 1;
          if (!loaded && failures >= 4) setStatus("error");
        })
        .addTo(map);

      const icon = L.divIcon({
        className: styles.marker,
        html: `<span class="${styles.pin}"></span><span class="${styles.label}">le grain des mots</span>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker(here, { icon, interactive: false, keyboard: false }).addTo(map);

      // La taille du plan à l'écran : à l'impression, le plan est recalé d'après elle pour garder la librairie
      // au centre de la feuille (voir ShopMap.module.css).
      const keepScreenSize = () => {
        el.style.setProperty("--map-w", `${el.clientWidth}px`);
        el.style.setProperty("--map-h", `${el.clientHeight}px`);
      };
      keepScreenSize();
      map.on("resize", keepScreenSize);

      map.on("click focus", () => map.scrollWheelZoom.enable());
      map.on("mouseout blur", () => map.scrollWheelZoom.disable());
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          init();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  const recenter = () => mapRef.current?.setView([SHOP.geo.lat, SHOP.geo.lon], ZOOM);

  return (
    <figure className={`${styles.figure} on-stucco bevel ${className}`}>
      <div className={styles.frame}>
        <div
          ref={mapEl}
          className={styles.map}
          role="region"
          aria-roledescription="plan"
          aria-label={`Plan interactif : ${SHOP.name}, ${SHOP.street}, ${SHOP.city}. Flèches pour se déplacer, plus et moins pour zoomer.`}
        />
        <div className={styles.fallback} data-status={status} aria-hidden={status === "ready"}>
          {status === "error" && <p>Le plan n&apos;a pas pu se charger.</p>}
          <p className={styles.fallbackStreet}>
            {SHOP.street}, {SHOP.city}
          </p>
          <a className="link-quiet" href={SHOP.mapUrl} target="_blank" rel="noopener" tabIndex={status === "ready" ? -1 : undefined}>
            Voir sur OpenStreetMap
            <NewTab />
            <ExternalArrow />
          </a>
        </div>
      </div>

      <figcaption className={styles.caption}>
        <span>
          <span className={styles.hintFine}>Cliquez sur le plan pour zoomer à la molette.</span>
          <span className={styles.hintTouch}>Deux doigts pour déplacer le plan et zoomer.</span>
        </span>
        <button type="button" className={`link-quiet ${styles.recenter}`} onClick={recenter} disabled={status !== "ready"}>
          Recentrer sur la librairie
        </button>
      </figcaption>
    </figure>
  );
}
