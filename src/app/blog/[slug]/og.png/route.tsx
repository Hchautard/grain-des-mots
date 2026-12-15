import { ImageResponse } from "next/og";
import { eventParts } from "@/lib/agenda";
import { getAllPosts, getPost, TYPE_LABELS } from "@/lib/posts";
import { C, FONTS, OG_SIZE, Pile, Stucco, Table, Unofficial, Wordmark } from "@/og/draw";

// /blog/<billet>/og.png, l'aperçu d'un billet : la couverture dessinée du livre (ou la date d'une rencontre
// sans livre), le titre, et la date et le lieu pour une rencontre, l'auteur et la signature pour un coup de cœur.
export const dynamic = "force-static";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

/** Plus le titre est long, plus il rétrécit : trois lignes au plus dans la colonne. */
function titleSize(title: string): number {
  const n = [...title].length;
  return n <= 26 ? 74 : n <= 48 ? 62 : n <= 80 ? 52 : 44;
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getPost(slug)!;
  const ev = post.event ? eventParts(post.event.start) : null;

  const details: string[] = [];
  if (post.event && ev) {
    details.push(`${ev.weekday} ${ev.day} ${ev.month} ${ev.year}, ${ev.hour}`);
    details.push([post.event.place, post.event.address].filter(Boolean).join(", "));
  } else if (post.book) {
    details.push(`${post.book.author} · ${post.book.publisher}`);
    if (post.signature) details.push(`Coup de cœur signé ${post.signature}`);
  }

  return new ImageResponse(
    <Table>
      {post.book ? (
        <Pile book={post.book} width={286} left={112} top={92} rotate={-4} seed={[...slug].length % 4} />
      ) : (
        ev && (
          <Stucco
            style={{
              position: "absolute",
              left: 124,
              top: 104,
              width: 262,
              height: 393,
              padding: "34px 30px",
              flexDirection: "column",
              transform: "rotate(-3deg)",
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase", color: C.inkSoft }}>
              {ev.weekday}
            </div>
            <div style={{ fontSize: 170, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", marginTop: 8 }}>{ev.day}</div>
            <div style={{ fontSize: 34, fontWeight: 500, marginTop: "auto" }}>{`${ev.month} ${ev.year}`}</div>
          </Stucco>
        )
      )}

      <div style={{ position: "absolute", left: 500, top: 92, width: 630, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 23, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: C.saffron }}>
          {TYPE_LABELS[post.type].one}
        </div>
        <div
          style={{
            marginTop: 18,
            fontSize: titleSize(post.title),
            fontWeight: 500,
            lineHeight: 1.02,
            letterSpacing: "-0.01em",
            textWrap: "balance",
            lineClamp: 3,
          }}
        >
          {post.title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 26, fontSize: 27, color: C.onWoodSoft }}>
          {details.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>

      <div style={{ position: "absolute", left: 500, bottom: 46, display: "flex", alignItems: "flex-end", gap: 26 }}>
        <Stucco style={{ padding: "11px 16px 12px" }}>
          <Wordmark size={24} />
        </Stucco>
        <Unofficial style={{ paddingBottom: 2 }} />
      </div>
    </Table>,
    { ...OG_SIZE, fonts: FONTS },
  );
}
