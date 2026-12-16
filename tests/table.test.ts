import { test } from "node:test";
import assert from "node:assert/strict";
import { fillTable, underColors } from "../src/lib/table.ts";
import type { Book, JacketColor, Post, PostType } from "../src/lib/posts.ts";

const BOOK: Book = { title: "Titre", author: "Autrice", publisher: "Éditeur", jacket: { color: "mint", layout: "a" } };

function post(slug: string, type: PostType, over: Partial<Post> = {}): Post {
  return {
    slug,
    title: slug,
    date: "2026-12-01",
    dateKnown: true,
    type,
    summary: "Résumé.",
    genres: [],
    countries: [],
    html: "",
    ...over,
  };
}

// Du plus récent au plus ancien, comme getAllPosts.
const POSTS = [
  post("rencontre-sans-livre", "rencontre"),
  post("coup-de-coeur-1", "coup-de-coeur", { book: BOOK }),
  post("rencontre-avec-livre", "rencontre", { book: BOOK }),
  post("coup-de-coeur-2", "coup-de-coeur", { book: BOOK }),
  post("coup-de-coeur-signe", "coup-de-coeur", { book: BOOK, excerpt: "Une phrase.", signature: "C.D" }),
  post("coup-de-coeur-3", "coup-de-coeur", { book: BOOK }),
];

test("le livre 3D montre le dernier coup de cœur", () => {
  assert.equal(fillTable(POSTS).featured?.slug, "coup-de-coeur-1");
});

test("le petit mot est posé sur son propre livre : le coup de cœur signé suivant, devant", () => {
  const { piles, slip } = fillTable(POSTS);
  assert.equal(piles.get("front")?.slug, "coup-de-coeur-signe");
  assert.equal(slip?.slug, "coup-de-coeur-signe");
});

test("les autres piles prennent les derniers billets qui présentent un livre", () => {
  const { piles } = fillTable(POSTS);
  assert.equal(piles.get("right")?.slug, "rencontre-avec-livre");
  assert.equal(piles.get("center")?.slug, "coup-de-coeur-2");
  assert.equal(piles.get("topRight")?.slug, "coup-de-coeur-3");
  assert.equal(piles.has("bottomLeft"), false, "pas assez de livres : la pile reste vide");
  const slugs = [...piles.values()].map((p) => p.slug);
  assert.ok(!slugs.includes("rencontre-sans-livre"));
  assert.ok(!slugs.includes("coup-de-coeur-1"), "le livre 3D n'est pas aussi posé sur la table");
});

test("sans coup de cœur signé, la pile de devant prend le livre suivant, sans petit mot", () => {
  const unsigned = POSTS.filter((p) => p.slug !== "coup-de-coeur-signe");
  const { piles, slip } = fillTable(unsigned);
  assert.equal(piles.get("front")?.slug, "rencontre-avec-livre");
  assert.equal(slip, undefined);
});

test("les livres du dessous n'ont jamais la couleur du dessus, ni deux fois la même", () => {
  const colors: JacketColor[] = ["vermilion", "saffron", "ultramarine", "mint", "stucco"];
  for (const own of colors) {
    for (let layers = 1; layers <= 4; layers++) {
      for (let seed = 0; seed < 6; seed++) {
        const under = underColors(own, layers, seed);
        assert.equal(under.length, layers);
        assert.ok(!under.includes(own), `${own} sous ${own}`);
        assert.equal(new Set(under).size, layers, `${under.join(", ")} : couleur répétée`);
      }
    }
  }
});
