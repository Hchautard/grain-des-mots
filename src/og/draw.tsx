// Les images d'aperçu (Open Graph) et les icônes, dessinées au build par ImageResponse (Satori + Resvg).
// Satori ne connaît ni les variables CSS, ni les container queries, ni l'écriture verticale :
// les couleurs sont reprises de DESIGN.md et les couvertures recomposées en pixels.
import fs from "node:fs";
import path from "node:path";
import type { CSSProperties, ReactNode } from "react";
import { titleFit } from "@/lib/jacket";
import type { Book, JacketColor } from "@/lib/posts";
import { underColors } from "@/lib/table";

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  vermilion: "#e4572e",
  saffron: "#f3b61f",
  ultramarine: "#2e4bc6",
  mint: "#8fd3b6",
  wood: "#2b211b",
  stucco: "#efe6cf",
  ink: "#15120f",
  inkSoft: "#4b4237",
  onWoodSoft: "#c9bea8",
} as const;

const SHADOW_LOW = "1px 2px 2px rgba(8,5,3,0.32), 4px 8px 16px rgba(8,5,3,0.26)";
const SHADOW_HIGH = "2px 4px 6px rgba(8,5,3,0.3), 10px 22px 44px rgba(8,5,3,0.42)";

// Chakra Petch (SIL OFL, voir fonts/OFL.txt) : ImageResponse n'accepte que TTF, OTF ou WOFF.
const FONT_DIR = path.join(process.cwd(), "src/og/fonts");
export const FONTS = [
  { name: "Chakra Petch", data: fs.readFileSync(path.join(FONT_DIR, "ChakraPetch-Regular.ttf")), weight: 400 as const },
  { name: "Chakra Petch", data: fs.readFileSync(path.join(FONT_DIR, "ChakraPetch-Medium.ttf")), weight: 500 as const },
];

// Le fil du noyer, le même bruit que src/app/plateau.svg.
const GRAIN = `data:image/svg+xml;base64,${fs
  .readFileSync(path.join(process.cwd(), "src/app/plateau.svg"))
  .toString("base64")}`;

/** Le plateau de noyer, pleine page. */
export function Table({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: "100%",
        height: "100%",
        background: C.wood,
        fontFamily: "Chakra Petch",
        color: C.stucco,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori dessine des <img>, pas next/image. */}
      <img src={GRAIN} width={1200} height={800} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
      {children}
    </div>
  );
}

/** L'octogone de la marque, en SVG : Satori ne coupe pas les coins d'un bloc. */
function Octagon({ size, color, style }: { size: number; color: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <polygon points="29,0 71,0 100,29 100,71 71,100 29,100 0,71 0,29" fill={color} />
    </svg>
  );
}

const JACKET_COLORS: Record<JacketColor, { bg: string; fg: string; accent: string }> = {
  vermilion: { bg: C.vermilion, fg: C.ink, accent: C.stucco },
  saffron: { bg: C.saffron, fg: C.ink, accent: C.vermilion },
  ultramarine: { bg: C.ultramarine, fg: C.stucco, accent: C.saffron },
  mint: { bg: C.mint, fg: C.ink, accent: C.ultramarine },
  stucco: { bg: C.stucco, fg: C.ink, accent: C.vermilion },
};

/**
 * La couverture dessinée (src/components/Jacket.tsx) recomposée en pixels pour une largeur donnée :
 * 1cqi vaut un centième de la largeur, comme dans Jacket.module.css.
 * Deux pièges de Satori : un fragment React casse la colonne, et transformOrigin n'est pas suivi.
 * Les éléments posés en absolu sont donc des enfants directs de la couverture, sans marge intérieure,
 * et le texte du dos tourne autour de son centre.
 */
export function Jacket({ book, width }: { book: Book; width: number }) {
  const q = width / 100;
  const height = width * 1.5;
  const { bg, fg, accent } = JACKET_COLORS[book.jacket.color];
  const layout = book.jacket.layout;
  const fit = titleFit(book);

  const author: CSSProperties = { fontSize: 6.4 * q, fontWeight: 500, lineHeight: 1.1, letterSpacing: "0.01em" };
  const title: CSSProperties = {
    fontSize: 13.5 * q,
    fontWeight: 500,
    lineHeight: 0.95,
    letterSpacing: "-0.02em",
    textWrap: "balance",
  };
  const publisher: CSSProperties = {
    marginTop: "auto",
    fontSize: 5 * q,
    fontWeight: 400,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  };
  const abs = (style: CSSProperties): CSSProperties => ({ position: "absolute", display: "flex", ...style });

  // `deco` : posé sur la couverture ; `flow` : la colonne, dans les marges de la face (9 9 8 11cqi).
  let deco: ReactNode[] = [];
  let flow: ReactNode[] = [];
  if (layout === "a") {
    deco = [<div key="bar" style={abs({ left: 11 * q, right: 9 * q, top: height * 0.64, height: 2.4 * q, background: fg })} />];
    flow = [
      <div key="author" style={author}>{book.author}</div>,
      <div key="title" style={{ ...title, marginTop: 5 * q, fontSize: (fit ?? 13.5) * q }}>{book.title}</div>,
      <div key="publisher" style={publisher}>{book.publisher}</div>,
    ];
  } else if (layout === "b") {
    // Le cadre aux angles coupés (inset 8 8 8 10cqi, coins de 7cqi), en SVG.
    const [l, t, r, b, cut] = [10 * q, 8 * q, width - 8 * q, height - 8 * q, 7 * q];
    const centred = (style: CSSProperties): CSSProperties => abs({ left: 14 * q, right: 12 * q, justifyContent: "center", textAlign: "center", ...style });
    deco = [
      <svg key="frame" width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }}>
        <path
          d={`M${l + cut} ${t}H${r - cut}L${r} ${t + cut}V${b - cut}L${r - cut} ${b}H${l + cut}L${l} ${b - cut}V${t + cut}Z`}
          fill="none"
          stroke={fg}
          strokeWidth={0.9 * q}
        />
      </svg>,
      <div key="author" style={centred({ ...author, top: 15 * q })}>{book.author}</div>,
      <div key="publisher" style={centred({ ...publisher, marginTop: 0, bottom: 14 * q })}>{book.publisher}</div>,
    ];
    flow = [
      <div key="title" style={{ ...title, fontSize: (fit ?? 12) * q, margin: "auto 0", padding: `0 ${6 * q}px`, justifyContent: "center", textAlign: "center" }}>
        {book.title}
      </div>,
    ];
  } else if (layout === "c") {
    // Le titre couché le long du dos, lu de bas en haut, à 9cqi du dos et 6 % du bas, sur 84 % de la hauteur.
    // Avant le quart de tour, la boîte est couchée : sa longueur est la hauteur du dos, son épaisseur la place des colonnes.
    const length = height * 0.84;
    const depth = width * 0.62;
    const cx = width * 0.09 + depth / 2;
    const cy = height * 0.94 - length / 2;
    deco = [
      <div
        key="title"
        style={abs({
          ...title,
          left: cx - length / 2,
          top: cy - depth / 2,
          width: length,
          height: depth,
          fontSize: (fit ?? 17) * q,
          lineHeight: 0.9,
          alignItems: "flex-start",
          transform: "rotate(-90deg)",
        })}
      >
        {book.title}
      </div>,
    ];
    flow = [
      <div key="author" style={{ ...author, alignSelf: "flex-end", maxWidth: "60%", textAlign: "right", justifyContent: "flex-end" }}>
        {book.author}
      </div>,
      <div key="publisher" style={{ ...publisher, alignSelf: "flex-end", maxWidth: "60%", textAlign: "right", justifyContent: "flex-end" }}>
        {book.publisher}
      </div>,
    ];
  } else {
    deco = [<Octagon key="octagon" size={46 * q} color={accent} style={{ position: "absolute", left: width / 2 - 23 * q, top: height * 0.52 - 23 * q }} />];
    flow = [
      <div key="author" style={{ ...author, fontSize: 11 * q, lineHeight: 0.95, letterSpacing: "-0.015em" }}>{book.author}</div>,
      <div key="title" style={{ ...title, marginTop: "auto", fontSize: (fit ?? 8.5) * q, lineHeight: 1 }}>{book.title}</div>,
      <div key="publisher" style={{ ...publisher, marginTop: 3 * q }}>{book.publisher}</div>,
    ];
  }

  return (
    <div style={{ position: "relative", display: "flex", width, height, background: bg, color: fg, overflow: "hidden" }}>
      {/* Le mors : une ombre fine le long du dos. */}
      <div
        style={abs({
          left: 0,
          top: 0,
          bottom: 0,
          width: 5.5 * q,
          backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.16), rgba(0,0,0,0.04) 55%, transparent)",
        })}
      />
      {deco}
      <div
        style={abs({
          left: 11 * q,
          top: 9 * q,
          right: 9 * q,
          bottom: 8 * q,
          flexDirection: "column",
        })}
      >
        {flow}
      </div>
    </div>
  );
}

/** Une pile : la couverture et, dessous, les bords des livres décalés. */
export function Pile({
  book,
  width,
  left,
  top,
  rotate,
  layers = 2,
  seed = 0,
}: {
  book: Book;
  width: number;
  left: number;
  top: number;
  rotate: number;
  layers?: number;
  seed?: number;
}) {
  const height = width * 1.5;
  return (
    <div style={{ position: "absolute", left, top, width, height, display: "flex", transform: `rotate(${rotate}deg)` }}>
      {underColors(book.jacket.color, layers, seed)
        .map((color, i) => (
          <div
            key={color}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width,
              height,
              background: C[color],
              boxShadow: SHADOW_LOW,
              transform: `translate(${(i + 1) * 7}px, ${(i + 1) * 9}px) rotate(${(i + 1) * -1.6}deg)`,
            }}
          />
        ))
        .reverse()}
      <div style={{ position: "relative", display: "flex", boxShadow: SHADOW_LOW }}>
        <Jacket book={book} width={width} />
      </div>
    </div>
  );
}

/** Le panneau de stuc, comme le chevalet : ombre haute. Coins carrés : un clip-path couperait aussi l'ombre. */
export function Stucco({ style, children }: { style: CSSProperties; children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        background: C.stucco,
        color: C.ink,
        boxShadow: SHADOW_HIGH,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** L'enseigne : « le grain des mots » en minuscules, sur quatre lignes. */
export function Wordmark({ size, color = C.ink }: { size: number; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", fontSize: size, fontWeight: 500, lineHeight: 0.92, letterSpacing: "-0.015em", color }}>
      <span>le</span>
      <span>grain</span>
      <span>des</span>
      <span>mots</span>
    </div>
  );
}

/** La mention obligatoire : le site n'est pas celui de la librairie. */
export function Unofficial({ style }: { style?: CSSProperties }) {
  return (
    <div style={{ display: "flex", fontSize: 19, fontWeight: 400, color: C.onWoodSoft, letterSpacing: "0.01em", ...style }}>
      Concept de refonte non officiel · projet portfolio
    </div>
  );
}
