import { calendarFile } from "@/lib/ical";
import { getAllPosts, getPost } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

// Un fichier iCalendar par rencontre ou évènement, écrit au build : /agenda/<billet>.ics (« Ajouter à mon agenda »).
// Le nom du fichier est celui du billet, pour qu'un téléchargement garde un nom parlant.
// L'agenda entier, auquel on s'abonne, est écrit par src/app/agenda.ics/route.ts.
export const dynamic = "force-static";

type Params = { file: string };

export function generateStaticParams(): Params[] {
  return getAllPosts()
    .filter((p) => p.event)
    .map((p) => ({ file: `${p.slug}.ics` }));
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
  const { file } = await params;
  const post = getPost(file.replace(/\.ics$/, ""));
  if (!post?.event) return new Response("Rencontre introuvable", { status: 404 });
  return new Response(calendarFile([post], { siteUrl: SITE_URL, stamp: new Date() }), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
