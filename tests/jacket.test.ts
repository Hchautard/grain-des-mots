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
  assert.equal(fit("x".repeat(200), "c"), 8);
});

test("les mises en page b et d gardent leur taille de titre", () => {
  assert.equal(fit("Un titre", "b"), undefined);
  assert.equal(fit("Un titre", "d"), undefined);
});
