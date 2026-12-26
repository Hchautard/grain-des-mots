import type { Metadata, Viewport } from "next";
import { chakra, spectral } from "@/lib/fonts";
import SiteFooter from "@/components/SiteFooter";
import { BASE_PATH, FEED_PATH, FEED_TITLE, ogImage, OPEN_GRAPH, SITE_URL } from "@/lib/site";
import "./globals.css";

const SITE_OG_ALT =
  "Le Grain des Mots, librairie indépendante à Montpellier\u00a0: l’enseigne sur un chevalet de stuc, des livres posés sur une table de noyer.";

export const metadata: Metadata = {
  title: {
    default: "Le Grain des Mots · librairie indépendante à Montpellier",
    template: "%s · Le Grain des Mots",
  },
  description:
    "Librairie indépendante et généraliste au 2 cours Gambetta, à Montpellier, depuis 2003. Rencontres d’auteurs, coups de cœur des lectrices, association Les Amis du Grain des Mots. Concept de refonte non officiel.",
  robots: { index: false, follow: false },
  // Adresse absolue des images d'aperçu : les réseaux ne suivent pas les liens relatifs.
  // Les chemins des images s'y ajoutent, préfixe /grain-des-mots compris.
  metadataBase: new URL(`${SITE_URL}/`),
  openGraph: {
    ...OPEN_GRAPH,
    type: "website",
    title: "Le Grain des Mots · librairie indépendante à Montpellier",
    description: "Librairie indépendante et généraliste au 2 cours Gambetta, à Montpellier, depuis 2003.",
    images: ogImage("/og.png", SITE_OG_ALT),
  },
  twitter: { card: "summary_large_image", images: ogImage("/og.png", SITE_OG_ALT) },
  // Écrites au build par src/app/icone.png et src/app/icone-apple.png. Les icônes ne passent pas par
  // metadataBase : le préfixe de GitHub Pages est ajouté ici.
  icons: {
    icon: [{ url: `${BASE_PATH}/icone.png`, type: "image/png", sizes: "64x64" }],
    apple: [{ url: `${BASE_PATH}/icone-apple.png`, sizes: "180x180" }],
  },
  // Les lecteurs de flux trouvent le blog depuis n'importe quelle page.
  alternates: {
    types: { "application/rss+xml": [{ url: `${SITE_URL}${FEED_PATH}`, title: FEED_TITLE }] },
  },
};

export const viewport: Viewport = {
  themeColor: "#2b211b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${chakra.variable} ${spectral.variable}`}>
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
