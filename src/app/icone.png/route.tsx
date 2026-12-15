import { ImageResponse } from "next/og";
import { C, FONTS } from "@/og/draw";

// /icone.png, l'icône d'onglet : le « g » de l'enseigne, à l'encre sur une plaque de stuc aux coins coupés.
// À 16 pixels, les quatre lignes de l'enseigne ne se liraient pas ; le « g » de Chakra Petch, si.
const size = { width: 64, height: 64 };
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
        background: C.stucco,
        clipPath: "polygon(12px 0, 52px 0, 64px 12px, 64px 52px, 52px 64px, 12px 64px, 0 52px, 0 12px)",
        fontFamily: "Chakra Petch",
        fontWeight: 500,
        fontSize: 80,
        lineHeight: 1,
        color: C.ink,
      }}
    >
      <span style={{ marginTop: -26 }}>g</span>
    </div>,
    { ...size, fonts: FONTS },
  );
}
