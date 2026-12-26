import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JACKET_COLOR_LABELS, JACKET_LAYOUT_LABELS, titleFit } from "../src/lib/jacket.ts";
import type { JacketLayout } from "../src/lib/posts.ts";

test("« Essayer une couverture » emploie les noms du formulaire de l'espace des libraires", () => {
  const config = fs.readFileSync("public/admin/config.yml", "utf8");
  const options = [...Object.entries(JACKET_COLOR_LABELS), ...Object.entries(JACKET_LAYOUT_LABELS)];
  for (const [value, label] of options) {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(config, new RegExp(`\\{ label: "?${escaped}"?, value: ${value} \\}`), `${label} (${value})`);
  }
});

const fit = (title: string, layout: JacketLayout) =>
  titleFit({ title, author: "", publisher: "", jacket: { color: "mint", layout } });

test("un titre long rétrécit là où la mise en page l'enferme", () => {
  assert.equal(fit("Court", "a"), 13.5);
  assert.ok(fit("Un titre nettement plus long que la moyenne", "a")! < 13.5);
  assert.equal(fit("Court", "c"), 17);
  assert.ok(fit("Un titre nettement plus long", "c")! < 17);
});

test("le titre couché le long du dos ne descend pas sous un plancher lisible", () => {
  assert.equal(fit("mot ".repeat(50).trim(), "c"), 8);
});

test("les mises en page b et d gardent leur taille de titre", () => {
  assert.equal(fit("Un titre", "b"), undefined);
  assert.equal(fit("Un titre", "d"), undefined);
});

test("les couvertures du site gardent leur taille : aucun mot n'y dépasse la ligne", () => {
  assert.equal(fit("La dernière des Wilberforce", "a"), 13.5);
  assert.equal(fit("Retour aux souches", "a"), 13.5);
  assert.equal(fit("L’embryon dévoilé", "b"), undefined);
  assert.equal(fit("Peaux vives", "b"), undefined);
  assert.equal(fit("Tremblement", "c"), 17);
  assert.equal(fit("Septentrionale", "c"), 17);
  assert.equal(fit("Le camp du bien", "d"), undefined);
});

test("un mot plus long que la ligne rétrécit le titre, sans césure, dans toutes les mises en page", () => {
  const long = "Anticonstitutionnellement";
  assert.ok(fit(long, "a")! < 13.5);
  assert.ok(fit(long, "b")! < 12);
  assert.ok(fit(long, "c")! < 17);
  assert.ok(fit(long, "d")! < 8.5);
  // Plus il est long, plus il rétrécit ; la place du mot passe avant le plancher du titre couché.
  assert.ok(fit(long + long, "c")! < fit(long, "c")!);
});

test("les espaces insécables collent les mots, le trait d’union les sépare", () => {
  const nbsp = "\u00a0";
  assert.ok(fit(`«${nbsp}Septentrionale${nbsp}»`, "b")! < fit("Septentrionale", "b")!);
  // Après un trait d’union, la ligne peut se couper : chaque morceau se mesure seul.
  assert.equal(fit("Saint-Jean-de-Védas", "b"), undefined);
});
