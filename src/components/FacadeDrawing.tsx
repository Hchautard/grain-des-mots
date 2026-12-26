import styles from "./FacadeDrawing.module.css";

/**
 * Relevé simplifié de la façade (ancien cinéma Art déco, nouvelle enseigne
 * peinte en lettres noires). Dessiné pour ce concept d'après une photographie,
 * pour aider à reconnaître la librairie dans la rue.
 */
export default function FacadeDrawing({ className }: { className?: string }) {
  return (
    <figure className={[styles.card, className].filter(Boolean).join(" ")}>
      <svg viewBox="0 0 600 420" className={styles.svg} role="img" aria-labelledby="facade-title">
        <title id="facade-title">
          Dessin de la façade&nbsp;: un portail Art déco à gradins encadre la porte, «&nbsp;CINEMA&nbsp;» gravé sur le côté,
          «&nbsp;LIBRAIRIE&nbsp;» peint à gauche de la porte et «&nbsp;le grain des mots&nbsp;» à droite.
        </title>
        <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="bevel">
          {/* sol et soubassement */}
          <path d="M10 392 H590" strokeWidth="2" />
          <path d="M20 362 H140 M320 362 H580" opacity="0.6" />

          {/* frise à chevrons */}
          <path d="M320 150 H580 M320 166 H580" />
          <path
            d="M330 166 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16 l10 -16 l10 16"
            opacity="0.55"
          />
          <path d="M20 150 H120 M20 166 H120" />

          {/* pilastre sculpté */}
          <path d="M522 40 V362 M560 40 V362 M532 60 V342 M550 60 V342" />
          <path d="M532 92 h18 M532 140 h18 M532 188 h18 M532 236 h18 M532 284 h18" opacity="0.55" />

          {/* portail à gradins, angles coupés */}
          <path d="M140 392 V172 L172 140 H288 L320 172 V392" strokeWidth="2" />
          <path d="M160 392 V186 L184 162 H276 L300 186 V392" />
          <path d="M150 140 L178 112 H198 L230 80 L262 112 H282 L310 140" strokeWidth="2" />
          <path d="M168 140 L186 122 H204 L230 96 L256 122 H274 L292 140" opacity="0.6" />

          {/* masque de théâtre */}
          <path d="M218 112 h24 v10 l-6 10 h-12 l-6 -10 z" />
          <path d="M224 118 h4 M232 118 h4 M226 127 q4 3 8 0" />

          {/* bandeau « CINEMA » */}
          <path d="M112 40 V150 M132 40 V150" />
        </g>

        {/* porte et grille */}
        <rect x="186" y="208" width="88" height="184" fill="currentColor" />
        <g stroke="var(--stucco)" strokeWidth="1.2" opacity="0.55">
          <path d="M186 232 H274" />
          <path d="M194 208 V232 M202 208 V232 M210 208 V232 M218 208 V232 M226 208 V232 M234 208 V232 M242 208 V232 M250 208 V232 M258 208 V232 M266 208 V232" />
        </g>

        <g fill="currentColor" fontFamily="var(--sign)" fontWeight="500">
          <text x="122" y="58" fontSize="13" textAnchor="middle" letterSpacing="1">
            <tspan x="122" dy="0">C</tspan>
            <tspan x="122" dy="16">I</tspan>
            <tspan x="122" dy="16">N</tspan>
            <tspan x="122" dy="16">E</tspan>
            <tspan x="122" dy="16">M</tspan>
            <tspan x="122" dy="16">A</tspan>
          </text>
          <text x="34" y="268" fontSize="21" letterSpacing="0.5">
            LIBRAIRIE
          </text>
          <text x="340" y="226" fontSize="38" letterSpacing="-0.5">
            <tspan x="340" dy="0">le</tspan>
            <tspan x="340" dy="34">grain</tspan>
            <tspan x="340" dy="34">des</tspan>
            <tspan x="340" dy="34">mots</tspan>
          </text>
        </g>
      </svg>
      <figcaption className={styles.caption}>
        La façade de l’ancien cinéma, au 2 cours Gambetta. Relevé dessiné pour ce concept.
      </figcaption>
    </figure>
  );
}
