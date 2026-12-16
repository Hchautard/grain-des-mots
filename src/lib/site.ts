// Adresses du site publié. En CI, actions/configure-pages fournit SITE_URL et le workflow passe BASE_PATH ;
// en local, le flux RSS pointe vers le site en ligne et les liens internes partent de la racine.

/** Adresse publique du site, sans barre finale. */
export const SITE_URL = (process.env.SITE_URL || "https://hchautard.github.io/grain-des-mots").replace(/\/+$/, "");

/** Préfixe des chemins sur GitHub Pages (/grain-des-mots), vide en local ; à ajouter aux liens hors de <Link>. */
export const BASE_PATH = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

export const FEED_PATH = "/blog/rss.xml";
export const FEED_TITLE = "Le blog des Amis · Le Grain des Mots";

/** L'agenda auquel on s'abonne (src/app/agenda.ics/route.ts). */
export const AGENDA_PATH = "/agenda.ics";

/** Le même agenda, pour les applications : webcal:// ouvre l'abonnement au lieu d'un téléchargement. */
export const AGENDA_WEBCAL = `${SITE_URL.replace(/^https?:/, "webcal:")}${AGENDA_PATH}`;

/**
 * Champs communs des aperçus de partage. Une page qui définit son propre openGraph remplace celui du layout
 * en entier : elle repart de ceux-ci. Le nom du site dit que ce n'est pas celui de la librairie.
 */
export const OPEN_GRAPH = { siteName: "Le Grain des Mots · concept non officiel", locale: "fr_FR" };

/** Les images d'aperçu (src/app/og.png, src/app/blog/[slug]/og.png), en chemins relatifs à metadataBase. */
export function ogImage(path: string, alt: string) {
  return [{ url: path, width: 1200, height: 630, type: "image/png", alt }];
}
