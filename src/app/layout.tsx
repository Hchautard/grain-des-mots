import type { Metadata, Viewport } from "next";
import { chakra, spectral } from "@/lib/fonts";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Le Grain des Mots · librairie indépendante à Montpellier",
    template: "%s · Le Grain des Mots",
  },
  description:
    "Librairie indépendante et généraliste au 2 cours Gambetta, à Montpellier, depuis 2003. Rencontres d'auteurs, coups de cœur des lectrices, association Les Amis du Grain des Mots. Concept de refonte non officiel.",
  robots: { index: false, follow: false },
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
