import { test } from "node:test";
import assert from "node:assert/strict";
import { ASSOCIATION, easterSunday, getShopState, membershipAt, orderMailto, publicHoliday, SHOP } from "../src/lib/shop.ts";

// Décembre 2026 : lundi 14, mardi 15, samedi 19, dimanche 20. Heure d'hiver à Paris (UTC+1).
const at = (iso: string) => getShopState(new Date(iso));

test("mardi matin : ouvert jusqu'à 19h", () => {
  const state = at("2026-12-15T10:30:00+01:00");
  assert.equal(state.kind, "open");
  assert.equal(state.detail, "aujourd'hui jusqu'à 19h");
  assert.equal(state.dayIndex, 1);
});

test("lundi matin : ouvre à 14h", () => {
  const state = at("2026-12-14T11:00:00+01:00");
  assert.equal(state.kind, "opens-later");
  assert.equal(state.label, "Ouvre à 14h");
});

test("trois quarts d'heure avant la fermeture : ferme bientôt", () => {
  assert.equal(at("2026-12-19T18:14:00+01:00").kind, "open");
  const state = at("2026-12-19T18:15:00+01:00");
  assert.equal(state.kind, "closing-soon");
  assert.equal(state.detail, "fermeture à 19h");
});

test("samedi soir : réouvre lundi à 14h, le dimanche est fermé", () => {
  const state = at("2026-12-19T19:00:00+01:00");
  assert.equal(state.kind, "closed");
  assert.equal(state.detail, "réouvre lundi à 14h");
});

test("dimanche : réouvre demain à 14h", () => {
  assert.equal(at("2026-12-20T15:00:00+01:00").detail, "réouvre demain à 14h");
});

test("l'heure de Paris, quel que soit le fuseau du visiteur, à l'heure d'été aussi", () => {
  // Mardi 16 juin 2026 (UTC+2) : 8h30 UTC = 10h30 à Paris ; 7h30 UTC = 9h30.
  assert.equal(at("2026-06-16T08:30:00Z").kind, "open");
  assert.equal(at("2026-06-16T07:30:00Z").label, "Ouvre à 10h");
  // Le même instant vu de New York ne change rien : seul compte l'instant.
  assert.equal(at("2026-06-16T04:30:00-04:00").kind, "open");
});

test("Pâques : dates connues du calendrier grégorien", () => {
  assert.deepEqual(easterSunday(2024), { month: 3, day: 31 });
  assert.deepEqual(easterSunday(2026), { month: 4, day: 5 });
  assert.deepEqual(easterSunday(2027), { month: 3, day: 28 });
  assert.deepEqual(easterSunday(2038), { month: 4, day: 25 });
});

test("les onze jours fériés de 2027, et pas un de plus", () => {
  const found: string[] = [];
  for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 86_400_000) {
    const d = new Date(t);
    const name = publicHoliday(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    if (name) found.push(`${d.toISOString().slice(5, 10)} ${name}`);
  }
  assert.deepEqual(found, [
    "01-01 Jour de l'an",
    "03-29 Lundi de Pâques",
    "05-01 Fête du Travail",
    "05-06 Ascension",
    "05-08 Victoire 1945",
    "05-17 Lundi de Pentecôte",
    "07-14 Fête nationale",
    "08-15 Assomption",
    "11-01 Toussaint",
    "11-11 Armistice",
    "12-25 Noël",
  ]);
});

test("Noël un vendredi : ni ouvert ni fermé, jusqu'à l'heure habituelle de fermeture", () => {
  const morning = at("2026-12-25T11:00:00+01:00");
  assert.equal(morning.kind, "holiday");
  assert.equal(morning.label, "Jour férié");
  assert.equal(morning.detail, "Noël : appelez avant de venir");
  assert.equal(morning.dayIndex, 4);
  assert.equal(at("2026-12-25T08:00:00+01:00").kind, "holiday");
  // Après 19h, la librairie serait fermée de toute façon : on annonce le lendemain, un samedi ordinaire.
  const evening = at("2026-12-25T19:30:00+01:00");
  assert.equal(evening.kind, "closed");
  assert.equal(evening.detail, "réouvre demain à 10h");
});

test("la veille d'un férié : le lendemain n'est pas promis", () => {
  const state = at("2026-12-24T19:30:00+01:00");
  assert.equal(state.kind, "closed");
  assert.equal(state.detail, "demain, jour férié : appelez avant de venir");
  assert.equal(at("2026-12-24T15:00:00+01:00").kind, "open");
});

test("samedi soir avant le lundi de Pâques : le lundi n'est pas promis", () => {
  // Lundi de Pâques 2027 : 29 mars (heure d'été depuis le 28).
  assert.equal(at("2027-03-27T20:00:00+01:00").detail, "lundi, jour férié : appelez avant de venir");
  assert.equal(at("2027-03-29T15:00:00+02:00").kind, "holiday");
});

test("un férié un dimanche : fermé, comme tous les dimanches", () => {
  // 1er novembre 2026 : dimanche.
  const state = at("2026-11-01T15:00:00+01:00");
  assert.equal(state.kind, "closed");
  assert.equal(state.detail, "réouvre demain à 14h");
});

test("adhésion : le formulaire de l'année jusqu'au 31 décembre, heure de Paris", () => {
  const year = ASSOCIATION.year;
  const last = membershipAt(new Date(`${year}-12-31T23:30:00+01:00`));
  assert.deepEqual(last, { year, current: true, href: ASSOCIATION.helloAsso });
  // 23h30 UTC le 31 décembre : déjà le 1er janvier à Paris.
  const next = membershipAt(new Date(`${year}-12-31T23:30:00Z`));
  assert.deepEqual(next, { year: year + 1, current: false, href: ASSOCIATION.helloAssoPage });
});

test("adhésion : le formulaire en ligne est bien celui de l'année des tarifs", () => {
  assert.ok(ASSOCIATION.helloAsso.startsWith(`${ASSOCIATION.helloAssoPage}/`));
  assert.ok(ASSOCIATION.helloAsso.endsWith(`-${ASSOCIATION.year}`));
});

test("commande : l'e-mail nomme le livre, à l'adresse de la librairie", () => {
  const href = orderMailto({ title: "L'éléphant & autres", author: "Patrick Modiano", publisher: "Gallimard" });
  const url = new URL(href);
  assert.equal(url.protocol, "mailto:");
  assert.equal(url.pathname, SHOP.email);
  // Un seul « ? » et un seul « & » séparateur : le titre est encodé, même avec une esperluette.
  assert.equal(href.split("?").length, 2);
  assert.deepEqual([...url.searchParams.keys()], ["subject", "body"]);
  assert.equal(url.searchParams.get("subject"), "Commande : L'éléphant & autres, Patrick Modiano");
  const body = url.searchParams.get("body")!;
  assert.match(body, /Je souhaite commander « L'éléphant & autres », de Patrick Modiano \(Gallimard\)\./);
  assert.ok(body.includes("\r\n"), "fins de ligne CRLF, comme le veut RFC 6068");
  // Espaces en %20 : un « + » s'afficherait tel quel dans certaines messageries.
  assert.ok(!href.includes("+"));
});
