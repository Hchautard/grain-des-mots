import { Chakra_Petch, Spectral } from "next/font/google";

/** Grotesque monoline aux angles coupés, proche de l'enseigne peinte sur la façade. */
export const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sign",
  display: "swap",
});

/** Texte de lecture : Spectral, de Production Type (Paris). */
export const spectral = Spectral({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-read",
  display: "swap",
});
