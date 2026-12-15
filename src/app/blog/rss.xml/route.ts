import { eventParts } from "@/lib/agenda";
import { getAllPosts, TYPE_LABELS, type Post } from "@/lib/posts";
import { FEED_PATH, FEED_TITLE, SITE_URL } from "@/lib/site";

// Fichier statique produit au build (output: "export") : out/blog/rss.xml.
export const dynamic = "force-static";

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

/** Date de publication (AAAA-MM-JJ) au format RFC 822, à midi UTC pour rester le bon jour partout. */
const rfc822 = (day: string) => new Date(`${day}T12:00:00Z`).toUTCString();

/** Le billet complet : rendez-vous et livre en tête, comme sur la page, puis le texte. */
function content(post: Post): string {
  const parts: string[] = [];
  if (post.event) {
    const ev = eventParts(post.event.start);
    const where = [post.event.place, post.event.address].filter(Boolean).join(", ");
    let line = `<strong>${xml(`${ev.weekday} ${ev.day} ${ev.month} ${ev.year} à ${ev.hour}`)}</strong>, ${xml(where)}.`;
    if (post.event.host) {
      const host = post.event.host.startsWith("Lecture") ? post.event.host : `Animée par ${post.event.host}`;
      line += ` ${xml(host)}.`;
    }
    parts.push(`<p>${line}</p>`);
    if (post.event.practical) parts.push(`<p>${xml(post.event.practical)}</p>`);
  }
  if (post.book) {
    parts.push(`<p><cite>${xml(post.book.title)}</cite>, ${xml(post.book.author)}, ${xml(post.book.publisher)}.</p>`);
  }
  parts.push(post.html);
  if (post.signature) parts.push(`<p>Signé ${xml(post.signature)}.</p>`);
  if (post.source) {
    parts.push(
      `<p><em>Texte réécrit pour ce concept à partir du <a href="${xml(post.source)}">billet original</a> publié sur le blog des Amis du Grain des Mots.</em></p>`,
    );
  }
  return parts.join("\n");
}

function item(post: Post): string {
  const url = `${SITE_URL}/blog/${post.slug}/`;
  const categories = [TYPE_LABELS[post.type].one, ...post.genres];
  return [
    "<item>",
    `<title>${xml(post.title)}</title>`,
    `<link>${url}</link>`,
    `<guid isPermaLink="true">${url}</guid>`,
    // Les billets repris sans date d'origine n'en annoncent pas.
    post.dateKnown ? `<pubDate>${rfc822(post.date)}</pubDate>` : "",
    ...categories.map((c) => `<category>${xml(c)}</category>`),
    `<description>${xml(post.summary)}</description>`,
    `<content:encoded>${cdata(content(post))}</content:encoded>`,
    "</item>",
  ]
    .filter(Boolean)
    .join("\n");
}

export function GET() {
  const posts = getAllPosts();
  const latest = posts.find((p) => p.dateKnown);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${xml(FEED_TITLE)}</title>
<link>${SITE_URL}/blog/</link>
<atom:link href="${SITE_URL}${FEED_PATH}" rel="self" type="application/rss+xml" />
<description>Coups de cœur du comité de lectrices et rencontres au Grain des Mots, librairie indépendante à Montpellier. Concept de refonte non officiel, réalisé comme projet portfolio.</description>
<language>fr-FR</language>
${latest ? `<lastBuildDate>${rfc822(latest.date)}</lastBuildDate>\n` : ""}${posts.map(item).join("\n")}
</channel>
</rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
