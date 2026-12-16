import { test } from "node:test";
import assert from "node:assert/strict";
import { agendaWindow, eventParts, isUpcoming, sortAgenda, type AgendaItem } from "../src/lib/agenda.ts";

const item = (slug: string, start: string): AgendaItem => ({ slug, title: slug, start, place: "Le Grain des Mots" });

/** Mercredi 16 décembre 2026, midi à Paris. */
const NOW = Date.parse("2026-12-16T12:00:00+01:00");

const ITEMS = [
  item("passee-ancienne", "2026-10-01T19:00:00+02:00"),
  item("lointaine", "2027-02-04T19:00:00+01:00"),
  item("passee-recente", "2026-12-10T19:00:00+01:00"),
  item("prochaine", "2026-12-18T19:30:00+01:00"),
];

test("une rencontre est à venir tant qu'elle n'a pas commencé", () => {
  assert.equal(isUpcoming("2026-12-16T19:00:00+01:00", NOW), true);
  assert.equal(isUpcoming("2026-12-16T12:00:00+01:00", NOW), false);
  assert.equal(isUpcoming("2026-12-15T19:00:00+01:00", NOW), false);
});

test("la prochaine rencontre en tête, puis les passées de la plus récente à la plus ancienne", () => {
  const { upcoming, past } = sortAgenda(ITEMS, NOW);
  assert.deepEqual(
    upcoming.map((i) => i.slug),
    ["prochaine", "lointaine"],
  );
  assert.deepEqual(
    past.map((i) => i.slug),
    ["passee-recente", "passee-ancienne"],
  );
});

test("l'accueil garde toutes les rencontres à venir et les dernières passées", () => {
  assert.deepEqual(
    agendaWindow(ITEMS, NOW, 1).map((i) => i.slug),
    ["prochaine", "lointaine", "passee-recente"],
  );
});

test("sans rencontre annoncée, l'agenda ne garde que les passées", () => {
  const later = Date.parse("2027-03-01T12:00:00+01:00");
  const { upcoming, past } = sortAgenda(ITEMS, later);
  assert.equal(upcoming.length, 0);
  assert.equal(past[0].slug, "lointaine");
});

test("dates et heures à l'heure de Paris, en hiver comme en été", () => {
  // 18h30 UTC en décembre : 19h30 à Paris.
  assert.deepEqual(eventParts("2026-12-11T18:30:00Z"), {
    weekday: "vendredi",
    day: "11",
    month: "décembre",
    monthShort: "déc",
    year: "2026",
    hour: "19h30",
  });
  // 17h UTC en juin : 19h à Paris, sans « 00 ».
  const summer = eventParts("2026-06-19T17:00:00Z");
  assert.equal(summer.weekday, "vendredi");
  assert.equal(summer.hour, "19h");
});
