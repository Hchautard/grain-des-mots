import { calendarFile } from "@/lib/ical";
import { getAllPosts } from "@/lib/posts";
import { AGENDA_PATH, SITE_URL } from "@/lib/site";

// L'agenda des rencontres et évènements, écrit au build : /agenda.ics. Une application d'agenda abonnée le
// relit d'elle-même : une rencontre publiée depuis l'espace des libraires y apparaît sans rien faire de plus.
// Les rencontres passées restent : l'agenda garde l'historique, comme la page des rencontres.
export const dynamic = "force-static";

export function GET() {
  const body = calendarFile(getAllPosts(), {
    siteUrl: SITE_URL,
    stamp: new Date(),
    subscription: {
      // Le nom dit, dans la liste des agendas du lecteur, que ce n'est pas celui de la librairie.
      name: "Rencontres · Le Grain des Mots (concept)",
      description:
        "Rencontres et évènements de la librairie Le Grain des Mots, à Montpellier. Concept de refonte non officiel, projet portfolio\u00a0: cet agenda n’est pas tenu par la librairie.",
      source: `${SITE_URL}${AGENDA_PATH}`,
      url: `${SITE_URL}/rencontres/`,
    },
  });
  return new Response(body, { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
