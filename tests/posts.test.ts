import { test } from "node:test";
import assert from "node:assert/strict";
import { getAllPosts, readPost, slugify } from "../src/lib/posts.ts";

/** Un billet tel qu'il est écrit sur le disque. */
const md = (frontMatter: string) => `---\n${frontMatter.trim()}\n---\nLe texte du billet.\n`;

const BASE = `
title: "Un titre"
date: "2026-12-01"
summary: "Une phrase."
`;

const BOOK = `
book:
  title: Le livre
  author: L'autrice
  publisher: L'éditeur
  jacket: { color: mint, layout: b }
`;

const EVENT = `
event:
  start: "2026-12-11T19:30:00+01:00"
  place: Le Grain des Mots
`;

test("un coup de cœur complet est publié, à l'adresse de son fichier", () => {
  const { post, problems } = readPost("un-titre.md", md(`${BASE}type: coup-de-coeur${BOOK}`));
  assert.deepEqual(problems, []);
  assert.equal(post?.slug, "un-titre");
  assert.deepEqual(post?.book?.jacket, { color: "mint", layout: "b" });
  assert.match(post!.html, /<p>Le texte du billet\.<\/p>/);
});

test("un coup de cœur sans livre est refusé, avec le nom du bloc à remplir", () => {
  const { post, problems } = readPost("x.md", md(`${BASE}type: coup-de-coeur`));
  assert.equal(post, undefined);
  assert.deepEqual(problems, ["le bloc « Livre » est obligatoire pour un coup de cœur"]);
});

test("une rencontre a besoin d'une date et d'un lieu", () => {
  assert.deepEqual(readPost("x.md", md(`${BASE}type: rencontre`)).problems, [
    "le bloc « Date et lieu » est obligatoire pour la rubrique Rencontre",
  ]);
  const noPlace = md(`${BASE}type: rencontre\nevent:\n  start: "2026-12-11T19:30:00+01:00"`);
  assert.deepEqual(readPost("x.md", noPlace).problems, ["« Date et lieu › Lieu » manquant"]);
  assert.deepEqual(readPost("x.md", md(`${BASE}type: rencontre${EVENT}`)).problems, []);
});

test("une couverture de couleur inconnue est refusée", () => {
  const raw = md(`${BASE}type: coup-de-coeur${BOOK.replace("mint", "rouge")}`);
  assert.deepEqual(readPost("x.md", raw).problems, ["« Livre › Couverture › Couleur » manquante ou inconnue"]);
});

test("un bloc facultatif laissé vide par l'espace des libraires compte comme absent", () => {
  const emptyBook = `
book:
  title: ""
  author:
  jacket: { color: "", layout: "" }
`;
  const { post, problems } = readPost("x.md", md(`${BASE}type: rencontre${EVENT}${emptyBook}`));
  assert.deepEqual(problems, []);
  assert.equal(post?.book, undefined);
});

test("les dates écrites sans guillemets par l'espace des libraires sont ramenées à l'heure de Paris", () => {
  const cms = (start: string) =>
    readPost(
      "x.md",
      md(`
title: Un titre
date: 2026-12-01
summary: Une phrase.
type: rencontre
event:
  start: ${start}
  place: Le Grain des Mots
`),
    ).post!;
  const winter = cms("2026-12-11T18:30:00.000Z");
  assert.equal(winter.date, "2026-12-01");
  assert.equal(winter.event?.start, "2026-12-11T19:30:00+01:00");
  assert.equal(cms("2026-06-19T17:00:00.000Z").event?.start, "2026-06-19T19:00:00+02:00");
});

test("les adresses des genres, pays et éditeurs", () => {
  assert.equal(slugify("Éditions de l'Olivier"), "editions-de-l-olivier");
  assert.equal(slugify("Côte d’Ivoire"), "cote-d-ivoire");
  assert.equal(slugify("  Roman graphique  "), "roman-graphique");
  // Les ligatures n'ont pas d'accent à retirer : sans traduction, « Œuvres » perdrait sa première lettre.
  assert.equal(slugify("Œuvres complètes"), "oeuvres-completes");
  assert.equal(slugify("Ærø"), "aero");
});

test("tous les billets du dépôt sont publiables, chacun à sa propre adresse", () => {
  const posts = getAllPosts();
  assert.ok(posts.length > 0);
  assert.equal(new Set(posts.map((p) => p.slug)).size, posts.length);
  const dates = posts.map((p) => p.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), "du plus récent au plus ancien");
});
