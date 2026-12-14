// Next 16 (output: "export") range les fichiers de préchargement par segment en sous-dossiers
// (__next.blog/$d$slug/__PAGE__.txt) alors que le client les demande à plat
// (__next.blog.$d$slug.__PAGE__.txt). Ce script ajoute la copie à plat à côté.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
let count = 0;

function filesUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? filesUnder(p) : [p];
  });
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      for (const file of filesUnder(full)) {
        const rel = path.relative(full, file).split(path.sep).join(".");
        fs.copyFileSync(file, path.join(dir, `${entry.name}.${rel}`));
        count++;
      }
    } else {
      walk(full);
    }
  }
}

walk(root);
console.log(`flatten-segments: ${count} fichiers de préchargement copiés à plat`);
