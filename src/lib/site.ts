// Adresses du site publié. En CI, actions/configure-pages fournit SITE_URL et le workflow passe BASE_PATH ;
// en local, le flux RSS pointe vers le site en ligne et les liens internes partent de la racine.

/** Adresse publique du site, sans barre finale. */
export const SITE_URL = (process.env.SITE_URL || "https://hchautard.github.io/grain-des-mots").replace(/\/+$/, "");

/** Préfixe des chemins sur GitHub Pages (/grain-des-mots), vide en local ; à ajouter aux liens hors de <Link>. */
export const BASE_PATH = (process.env.BASE_PATH ?? "").replace(/\/+$/, "");

export const FEED_PATH = "/blog/rss.xml";
export const FEED_TITLE = "Le blog des Amis · Le Grain des Mots";
