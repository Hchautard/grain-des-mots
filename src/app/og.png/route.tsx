import { ImageResponse } from "next/og";
import { getAllPosts } from "@/lib/posts";
import { fillTable } from "@/lib/table";
import { C, FONTS, OG_SIZE, Pile, Stucco, Table, Unofficial, Wordmark } from "@/og/draw";

// /og.png, l'aperçu du site quand on partage un lien : le chevalet et l'enseigne, les livres du moment sur la table.
// Les pages sans image à elles (rencontres, venir, les Amis, le blog) reprennent celle-ci (src/app/layout.tsx).
// Une route nommée plutôt que opengraph-image.tsx : l'export statique écrirait un fichier sans extension.
export const dynamic = "force-static";

export function GET() {
  const { featured, piles } = fillTable(getAllPosts());
  const right = piles.get("right")?.book;
  const center = piles.get("center")?.book;
  const front = piles.get("front")?.book;

  return new ImageResponse(
    <Table>
      {right && <Pile book={right} width={236} left={1010} top={-46} rotate={-6} layers={3} seed={1} />}
      {center && <Pile book={center} width={214} left={948} top={352} rotate={5} seed={2} />}
      {featured?.book && <Pile book={featured.book} width={250} left={706} top={58} rotate={4} seed={3} />}
      {front && <Pile book={front} width={204} left={668} top={384} rotate={-9} layers={3} seed={4} />}

      <Stucco
        style={{
          position: "absolute",
          left: 64,
          top: 46,
          width: 560,
          height: 500,
          padding: "44px 46px",
          flexDirection: "column",
          transform: "rotate(-0.7deg)",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30 }}>
          <Wordmark size={100} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingBottom: 10 }}>
            <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: "0.05em" }}>LIBRAIRIE</div>
            <div style={{ fontSize: 21, fontWeight: 400, lineHeight: 1.3, color: C.inkSoft, width: 190 }}>
              indépendante et généraliste, à Montpellier depuis 2003.
            </div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: "auto", paddingTop: 18, borderTop: `1.5px solid rgba(21,18,15,0.2)`, fontSize: 27, fontWeight: 500 }}>
          2 cours Gambetta, Montpellier
        </div>
      </Stucco>

      <Unofficial style={{ position: "absolute", left: 70, bottom: 30 }} />
    </Table>,
    { ...OG_SIZE, fonts: FONTS },
  );
}
