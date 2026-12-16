import { test } from "node:test";
import assert from "node:assert/strict";
import { getShopState } from "../src/lib/shop.ts";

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
