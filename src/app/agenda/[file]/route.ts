import { getAllPosts, getPost, type Post } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

// Un fichier iCalendar (RFC 5545) par rencontre ou évènement, écrit au build : /agenda/<billet>.ics.
// Le nom du fichier est celui du billet, pour qu'un téléchargement garde un nom parlant.
export const dynamic = "force-static";

type Params = { file: string };

export function generateStaticParams(): Params[] {
  return getAllPosts()
    .filter((p) => p.event)
    .map((p) => ({ file: `${p.slug}.ics` }));
}

/** Échappement des valeurs texte (§3.3.11). */
function text(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Instant UTC au format de base : 20261211T183000Z. */
function utc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Pliage des lignes à 75 octets (§3.1) : la suite commence par une espace. Ne coupe jamais un caractère. */
function fold(line: string): string {
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    const limit = out.length ? 74 : 75;
    if (bytes + size > limit) {
      out.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n ");
}

function calendar(post: Post): string {
  const ev = post.event!;
  const url = `${SITE_URL}/blog/${post.slug}/`;
  // L'animatrice ou l'animateur, sauf si le résumé le nomme déjà.
  const host = ev.host && !post.summary.includes(ev.host) ? ev.host : undefined;
  const description = [
    post.summary,
    host && (host.startsWith("Lecture") ? host : `Animée par ${host}`),
    ev.practical,
    url,
  ]
    .filter(Boolean)
    .join("\n\n");
  // Pas d'heure de fin : les billets n'en donnent pas, et la norme admet un évènement sans fin.
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Le Grain des Mots (concept non officiel)//Rencontres//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${post.slug}@${new URL(SITE_URL).host}`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(new Date(ev.start))}`,
    `SUMMARY:${text(post.title)}`,
    `LOCATION:${text([ev.place, ev.address].filter(Boolean).join(", "))}`,
    `DESCRIPTION:${text(description)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
  const { file } = await params;
  const post = getPost(file.replace(/\.ics$/, ""));
  if (!post?.event) return new Response("Rencontre introuvable", { status: 404 });
  return new Response(calendar(post), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
