/* Icônes dessinées pour le site : trait de 1.75, angles coupés comme les lettres de l'enseigne. */

type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "square" as const,
  strokeLinejoin: "bevel" as const,
  "aria-hidden": true,
  focusable: false,
};

export function ArrowRight({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />
    </svg>
  );
}

export function ArrowLeft({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M20 12H5M10.5 6.5 5 12l5.5 5.5" />
    </svg>
  );
}

export function ExternalArrow({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M8 6h10v10M17.5 6.5 6 18" />
    </svg>
  );
}

/** Flux RSS : deux arcs et un point carré, pas de rond. */
export function Feed({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14" />
      <path d="M5.5 17.5h1v1h-1z" fill="currentColor" />
    </svg>
  );
}

/** Ajouter à l'agenda : une page de calendrier aux coins du haut coupés, deux anneaux, une croix. */
export function CalendarAdd({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7.5 5.5 6h13L20 7.5V20H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M12 12.75v5M9.5 15.25h5" />
    </svg>
  );
}

/** S'abonner à l'agenda : la même page de calendrier, avec le signe du flux RSS dedans. */
export function CalendarFeed({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7.5 5.5 6h13L20 7.5V20H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M8 13.5a5 5 0 0 1 5 5M8 16a2.5 2.5 0 0 1 2.5 2.5" />
      <path d="M7.75 17.75h1v1h-1z" fill="currentColor" />
    </svg>
  );
}

/** Ouvre ou referme un volet : pointe vers le bas, tourne d'un demi-tour une fois ouvert. */
export function Chevron({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M6.5 9.5 12 15l5.5-5.5" />
    </svg>
  );
}

export function Phone({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M7 3.5h3l1.5 4.5-2 1.5a10 10 0 0 0 5 5l1.5-2 4.5 1.5v3l-2 2.5C11.5 19.5 4.5 12.5 4.5 5.5Z" />
    </svg>
  );
}

export function Mail({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M3.5 6h17v12h-17zM3.5 6.5l8.5 7 8.5-7" />
    </svg>
  );
}

export function Menu({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
