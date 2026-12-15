import { ImageResponse } from "next/og";
import { C, FONTS, Wordmark } from "@/og/draw";

// /icone-apple.png, l'icône d'écran d'accueil (iOS arrondit lui-même les coins) : l'enseigne entière, à 180 pixels elle se lit.
const size = { width: 180, height: 180 };
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: "22px 24px",
        alignItems: "flex-end",
        background: C.stucco,
        fontFamily: "Chakra Petch",
      }}
    >
      <Wordmark size={37} />
    </div>,
    { ...size, fonts: FONTS },
  );
}
