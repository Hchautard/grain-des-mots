import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarFile, icsFold, icsText, icsUtc } from "../src/lib/ical.ts";
import type { Post, PostEvent } from "../src/lib/posts.ts";

const EVENT: PostEvent = {
  start: "2026-12-11T19:30:00+01:00",
  place: "Le Grain des Mots",
  address: "2 cours Gambetta, Montpellier",
};

function post(slug: string, over: Partial<Post> = {}): Post {
  return {
    slug,
    title: `Rencontre ${slug}`,
    date: "2026-12-01",
    dateKnown: true,
    type: "rencontre",
    summary: "Une soirée autour d'un roman.",
    genres: [],
    countries: [],
    html: "",
    event: EVENT,
    ...over,
  };
}

const OPTIONS = { siteUrl: "https://exemple.test/grain-des-mots", stamp: new Date("2026-12-16T10:00:00Z") };

/** Les lignes logiques : les suites de lignes pliées sont recollées (§3.1). */
const unfold = (ics: string) => ics.replace(/\r\n /g, "").split("\r\n");

test("échappe virgules, points-virgules, barres obliques inverses et retours à la ligne", () => {
  assert.equal(icsText("a, b; c\\d\ne"), "a\\, b\\; c\\\\d\\ne");
});

test("écrit les instants en UTC", () => {
  assert.equal(icsUtc(new Date("2026-12-11T19:30:00+01:00")), "20261211T183000Z");
  assert.equal(icsUtc(new Date("2026-06-19T19:00:00+02:00")), "20260619T170000Z");
});

test("plie les lignes à 75 octets sans couper un caractère", () => {
  const line = `DESCRIPTION:${"é".repeat(60)}${"œ".repeat(40)}`;
  const parts = icsFold(line).split("\r\n");
  assert.ok(parts.length > 1);
  parts.forEach((part, i) => {
    assert.ok(new TextEncoder().encode(part).length <= 75, `ligne ${i} trop longue`);
    if (i > 0) assert.ok(part.startsWith(" "), `ligne ${i} sans espace en tête`);
  });
  assert.equal(parts.map((p, i) => (i ? p.slice(1) : p)).join(""), line);
});

test("un fichier par rencontre : CRLF, un VEVENT, l'adresse du billet", () => {
  const ics = calendarFile([post("karim-kattan")], OPTIONS);
  assert.ok(ics.endsWith("\r\n"));
  assert.doesNotMatch(ics, /[^\r]\n/, "fin de ligne sans CR");
  const lines = unfold(ics);
  assert.equal(lines[0], "BEGIN:VCALENDAR");
  assert.equal(lines.filter((l) => l === "BEGIN:VEVENT").length, 1);
  assert.ok(lines.includes("UID:karim-kattan@exemple.test"));
  assert.ok(lines.includes("DTSTART:20261211T183000Z"));
  assert.ok(lines.includes("DTSTAMP:20261216T100000Z"));
  assert.ok(lines.includes("LOCATION:Le Grain des Mots\\, 2 cours Gambetta\\, Montpellier"));
  assert.ok(lines.includes("URL:https://exemple.test/grain-des-mots/blog/karim-kattan/"));
  assert.ok(!lines.some((l) => l.startsWith("X-WR-CALNAME")), "un fichier de rencontre n'est pas un agenda à suivre");
});

test("la description nomme l'animatrice, sauf si le résumé le fait déjà", () => {
  const description = (p: Post) => unfold(calendarFile([p], OPTIONS)).find((l) => l.startsWith("DESCRIPTION:"))!;
  const hosted = post("a", { event: { ...EVENT, host: "Marie Durand" } });
  assert.match(description(hosted), /Animée par Marie Durand/);
  const named = post("b", { summary: "Avec Marie Durand.", event: { ...EVENT, host: "Marie Durand" } });
  assert.doesNotMatch(description(named), /Animée par/);
});

test("l'agenda auquel on s'abonne : toutes les rencontres, dans l'ordre, avec son nom", () => {
  const ics = calendarFile(
    [
      post("plus-tard", { event: { ...EVENT, start: "2027-01-15T19:00:00+01:00" } }),
      post("coup-de-coeur", { type: "coup-de-coeur", event: undefined }),
      post("plus-tot"),
    ],
    {
      ...OPTIONS,
      subscription: {
        name: "Rencontres, concept",
        description: "Concept non officiel.",
        source: "https://exemple.test/grain-des-mots/agenda.ics",
        url: "https://exemple.test/grain-des-mots/rencontres/",
      },
    },
  );
  const lines = unfold(ics);
  assert.deepEqual(
    lines.filter((l) => l.startsWith("UID:")),
    ["UID:plus-tot@exemple.test", "UID:plus-tard@exemple.test"],
  );
  assert.ok(lines.includes("X-WR-CALNAME:Rencontres\\, concept"));
  assert.ok(lines.includes("NAME:Rencontres\\, concept"));
  assert.ok(lines.includes("REFRESH-INTERVAL;VALUE=DURATION:PT12H"));
  assert.ok(lines.includes("SOURCE;VALUE=URI:https://exemple.test/grain-des-mots/agenda.ics"));
  // Les propriétés du calendrier viennent avant le premier évènement.
  assert.ok(lines.indexOf("X-WR-CALNAME:Rencontres\\, concept") < lines.indexOf("BEGIN:VEVENT"));
});
