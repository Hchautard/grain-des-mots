# le grain des mots

Concept de refonte **non officiel** du site de la librairie Le Grain des Mots (2 cours Gambetta, Montpellier) et du blog de l'association Les Amis du Grain des Mots, réalisé comme projet portfolio. Ce site n'est pas affilié à la librairie ni à l'association.

**En ligne : https://hchautard.github.io/grain-des-mots/**

Les deux sites actuels ([legraindesmots.com](https://legraindesmots.com/) et [lesamisdugraindesmots.fr](https://lesamisdugraindesmots.fr/)) sont réunis en un seul : la librairie, les rencontres, le blog des coups de cœur, l'association et les infos pratiques.

## L'idée

L'accueil est **la table des nouveautés vue d'en haut**. Les livres sont posés en piles, couvertures en aplats francs, avec les petits papiers du comité de lectrices. Le livre du moment flotte à droite et s'ouvre (three.js). À gauche, un chevalet couleur enduit porte l'enseigne de la façade : « le grain des mots » en minuscules noires sur quatre lignes. Il indique en direct si la librairie est ouverte, à l'heure de Paris.

- **Livre 3D** : `src/components/book/createBookScene.ts`. Toutes les textures sont dessinées en code : toile, gardes à octogones, ex-libris, page de titre, horaires au verso. L'ouverture est jouée une seule fois : le livre s'élève, le plat s'ouvre, la page de garde tourne. Avec `prefers-reduced-motion`, le livre est affiché ouvert, sans animation. Sans WebGL, un dessin fixe le remplace.
- **État en direct** : `src/lib/shop.ts` + `src/components/ShopStatus.tsx`. Quatre états : ouvert, ferme bientôt, ouvre à 14h, fermé. La semaine est affichée en sept cases identiques.
- **Plan du quartier** (`/venir`) : `src/components/ShopMap.tsx`. Leaflet sur les tuiles OpenStreetMap, avec un seul repère : la librairie, dont les coordonnées sont celles de son nœud OSM (`SHOP.geo` dans `src/lib/shop.ts`). La molette ne zoome qu'après un clic sur le plan ; au doigt, la page défile et le plan se déplace à deux doigts.
- **Typographie** : Chakra Petch, grotesque aux angles coupés, proche de l'enseigne peinte. Spectral (Production Type, Paris) pour la lecture.

## Lancer le projet

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # export statique dans out/
npx serve out      # servir l'export
```

`npm run build` enchaîne `scripts/flatten-segments.mjs`. Next 16 exporte ses fichiers de préchargement en sous-dossiers alors que le navigateur les demande à plat ; le script ajoute les copies à plat pour qu'un hébergement statique (Netlify, GitHub Pages…) les serve.

### Déploiement

Chaque push sur `main` déclenche `.github/workflows/deploy.yml`, qui vérifie les types, construit l'export et le publie sur GitHub Pages. Comme le site y est servi sous `/grain-des-mots/`, la CI passe `BASE_PATH=/grain-des-mots` à `next.config.ts`. En local, rien à régler. Pour reproduire le build de la CI sous Git Bash : `MSYS_NO_PATHCONV=1 BASE_PATH=/grain-des-mots npm run build`.

Les pages portent `noindex` : le concept ne doit pas apparaître dans les moteurs de recherche à la place du vrai site de la librairie.

`node scripts/capture.mjs` prend les captures de vérification (Playwright) dans `.impeccable/review/`. Le site doit être servi sur `http://127.0.0.1:4173`.

## Écrire un billet

Un fichier Markdown par billet dans `content/blog/`. Le nom du fichier donne l'adresse (`/blog/<nom>/`).

```yaml
---
title: "Karim Kattan au Grain des Mots"
date: "2026-10-13"            # date de publication
type: rencontre               # coup-de-coeur | rencontre | evenement
summary: "Une phrase pour les listes."
excerpt: "Court extrait du billet original"   # facultatif
signature: "C.D"              # coups de cœur
source: "https://lesamisdugraindesmots.fr/…"
event:                        # rencontres et évènements
  start: "2026-10-19T19:00:00+02:00"
  place: "Le Grain des Mots"
  address: "2 cours Gambetta, Montpellier"
  host: "Nom de la personne qui anime"
book:                         # facultatif
  title: "Septentrionale"
  author: "Karim Kattan"
  publisher: "Elyzad"
  jacket: { color: vermilion, layout: c }   # vermilion | saffron | ultramarine | mint | stucco ; a | b | c | d
genres: [Roman]
countries: [Palestine]
---
```

Les genres, pays et éditeurs créent automatiquement leurs pages (`/blog/par/genre/roman/`, `/blog/par/editeur/gallimard/`…).

## Contenu et droits

- Horaires, adresse, téléphone, adhésion et billets viennent des sites publics de la librairie et de l'association (relevés le 14 décembre 2026). Le dimanche n'y figure pas : il est affiché fermé, à confirmer.
- Les textes des billets sont réécrits pour la démonstration. Chaque billet renvoie à l'original.
- Les couvertures sont redessinées : ce ne sont pas celles des éditeurs.
- Le relevé de la façade est dessiné d'après une photographie. La photographie n'est pas publiée.

Contexte produit : `PRODUCT.md`. Contrat de direction visuelle : `.impeccable/surfaces/`.
