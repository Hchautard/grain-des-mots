import { test } from "node:test";
import assert from "node:assert/strict";
import { typo } from "../src/lib/typo.ts";

const FINE = "\u202f";
const NBSP = "\u00a0";

test("espace fine insécable devant ; ! ?", () => {
  assert.equal(typo("Un livre à commander ?"), `Un livre à commander${FINE}?`);
  assert.equal(typo("solitaire !"), `solitaire${FINE}!`);
  assert.equal(typo("des rencontres ; des lectures"), `des rencontres${FINE}; des lectures`);
});

test("espace insécable devant : et dans les guillemets", () => {
  assert.equal(typo("Appelez ou écrivez : la librairie"), `Appelez ou écrivez${NBSP}: la librairie`);
  assert.equal(typo("autour de « Je change de nom », animée"), `autour de «${NBSP}Je change de nom${NBSP}», animée`);
  assert.equal(typo("«Tremblement»"), `«${NBSP}Tremblement${NBSP}»`);
});

test("rien n'est ajouté là où il n'y avait pas d'espace", () => {
  assert.equal(typo("vendredi 11 décembre, 19:30"), "vendredi 11 décembre, 19:30");
  assert.equal(typo("https://exemple.fr/?q=1"), "https://exemple.fr/?q=1");
  assert.equal(typo("Intégrales #86"), "Intégrales #86");
});

test("apostrophe typographique entre deux lettres et devant un mot en italique", () => {
  assert.equal(typo("aujourd'hui jusqu'à 19h"), "aujourd’hui jusqu’à 19h");
  assert.equal(typo("L'éléphant"), "L’éléphant");
  assert.equal(typo("lire l'"), "lire l’");
});

test("appliquée deux fois, elle ne change plus rien", () => {
  const s = "« Peaux vives » : est-ce l'heure ? Oui !";
  assert.equal(typo(typo(s)), typo(s));
});
