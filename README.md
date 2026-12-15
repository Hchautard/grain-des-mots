# le grain des mots

Concept de refonte **non officiel** du site de la librairie Le Grain des Mots (2 cours Gambetta, Montpellier) et du blog de l'association Les Amis du Grain des Mots, réalisé comme projet portfolio. Ce site n'est pas affilié à la librairie ni à l'association.

**En ligne : https://hchautard.github.io/grain-des-mots/**

Les deux sites actuels ([legraindesmots.com](https://legraindesmots.com/) et [lesamisdugraindesmots.fr](https://lesamisdugraindesmots.fr/)) sont réunis en un seul : la librairie, les rencontres, le blog des coups de cœur, l'association et les infos pratiques.

## L'idée

L'accueil est **la table des nouveautés vue d'en haut**. Les livres sont posés en piles, couvertures en aplats francs, avec les petits papiers du comité de lectrices. Le livre du moment flotte à droite et s'ouvre (three.js). À gauche, un chevalet couleur enduit porte l'enseigne de la façade : « le grain des mots » en minuscules noires sur quatre lignes. Il indique en direct si la librairie est ouverte, à l'heure de Paris.

- **Livre 3D** : `src/components/book/createBookScene.ts`. Toutes les textures sont dessinées en code : toile, gardes à octogones, ex-libris, page de titre, horaires au verso. L'ouverture est jouée une seule fois : le livre s'élève, le plat s'ouvre, la page de garde tourne. Avec `prefers-reduced-motion`, le livre est affiché ouvert, sans animation. Sans WebGL, un dessin fixe le remplace.
- **État en direct** : `src/lib/shop.ts` + `src/components/ShopStatus.tsx`. Quatre états : ouvert, ferme bientôt, ouvre à 14h, fermé. La semaine est affichée en sept cases identiques.
- **Plan du quartier** (`/venir`) : `src/components/ShopMap.tsx`. Leaflet sur les tuiles OpenStreetMap, avec un seul repère : la librairie, dont les coordonnées sont celles de son nœud OSM (`SHOP.geo` dans `src/lib/shop.ts`). La molette ne zoome qu'après un clic sur le plan ; au doigt, la page défile et le plan se déplace à deux doigts.
- **Table remplie par les billets** : `src/lib/table.ts`. Le livre 3D montre le dernier coup de cœur ; la pile de devant, le suivant qui a une phrase et une signature (le petit mot est posé dessus) ; les autres piles, les derniers billets qui présentent un livre. Un billet écrit dans l'espace des libraires arrive donc sur la table.
- **Agenda** : `src/components/Agenda.tsx`. La prochaine rencontre en tête, puis les dernières passées ; l'ordre, comme les étiquettes « À venir » et « Passée », est refait à l'heure du visiteur, car le site statique peut rester des semaines sans être reconstruit. Quand rien n'est annoncé, l'agenda le dit. Une rencontre à venir propose « Ajouter à mon agenda » : un fichier iCalendar écrit au build (`/agenda/<billet>.ics`, `src/app/agenda/[file]/route.ts`).
- **Aperçus de partage et icônes** : `src/og/draw.tsx` dessine au build l'image d'aperçu du site (`/og.png`) et celle de chaque billet (`/blog/<billet>/og.png` : la couverture dessinée, le titre, la date ou l'auteur), l'icône d'onglet et celle d'écran d'accueil. Chaque image porte la mention « Concept de refonte non officiel ». Ce sont des routes nommées en `.png` plutôt que `opengraph-image.tsx` : en export statique, Next écrirait des fichiers sans extension et l'icône sans le préfixe `/grain-des-mots`.
- **Espace des libraires** (`/admin/`) : [Sveltia CMS](https://sveltiacms.app/) dans `public/admin/`. Un formulaire en français pour écrire les billets sans toucher au code ; chaque enregistrement devient un commit sur le dépôt, que le déploiement publie. Voir « Écrire un billet ».
- **Flux RSS** : `/blog/rss.xml`, produit au build par `src/app/blog/rss.xml/route.ts` et annoncé dans l'en-tête de chaque page. Chaque billet y est complet : rendez-vous, livre, texte.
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

Chaque push sur `main` déclenche `.github/workflows/deploy.yml`, qui vérifie les types, construit l'export et le publie sur GitHub Pages. Comme le site y est servi sous `/grain-des-mots/`, la CI passe `BASE_PATH=/grain-des-mots` à `next.config.ts`, et `SITE_URL` (l'adresse complète, fournie par `actions/configure-pages`) au flux RSS. En local, rien à régler : le flux pointe vers le site en ligne. Pour reproduire le build de la CI sous Git Bash : `MSYS_NO_PATHCONV=1 BASE_PATH=/grain-des-mots npm run build`.

Les pages portent `noindex` : le concept ne doit pas apparaître dans les moteurs de recherche à la place du vrai site de la librairie.

`node scripts/capture.mjs` prend les captures de vérification (Playwright) dans `.impeccable/review/`. Le site doit être servi sur `http://127.0.0.1:4173`.

## Écrire un billet

Un fichier Markdown par billet dans `content/blog/`. Le nom du fichier donne l'adresse (`/blog/<nom>/`). On peut l'écrire depuis l'espace des libraires ou à la main.

Un coup de cœur a besoin d'un livre, une rencontre ou un évènement d'une date et d'un lieu, une couverture d'une couleur et d'une mise en page connues. L'espace des libraires refuse d'enregistrer un billet incomplet et signale les champs à remplir. Au build, `src/lib/posts.ts` refait la vérification, pour les billets écrits à la main : un billet incomplet arrête la construction avec un message qui nomme le fichier et le champ, et le site en ligne garde sa version précédente.

### Depuis l'espace des libraires

1. Créer un jeton d'accès GitHub à granularité fine (*fine-grained token*), limité au dépôt `grain-des-mots`, avec la permission **Contents : Read and write**. L'écran de connexion propose un lien vers GitHub avec ces permissions déjà cochées.
2. Ouvrir https://hchautard.github.io/grain-des-mots/admin/, choisir « Se connecter avec un jeton d'accès » et coller le jeton. Il reste enregistré dans ce navigateur.
3. Choisir la rubrique (Coups de cœur, Rencontres ou Évènements), puis « Nouveau », remplir le formulaire, « Enregistrer ». Le billet est en ligne une à deux minutes plus tard, le temps du déploiement.

Chaque rubrique a son formulaire, avec ses champs obligatoires ; toutes écrivent dans `content/blog/`. La rubrique d'un billet se choisit à sa création : pour la changer ensuite, modifier `type:` dans le fichier.

**Sur téléphone**, le lien de l'écran de connexion peut arriver sur un formulaire GitHub vide. Le jeton se crée alors à la main, dans le navigateur du téléphone plutôt que dans l'application GitHub :

1. Ouvrir https://github.com/settings/personal-access-tokens/new. Si le formulaire n'apparaît pas, passer le navigateur en « version ordinateur ». Par les menus : photo de profil › Settings › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token.
2. **Token name** : au choix (par exemple `Sveltia CMS téléphone`). **Expiration** : une durée courte suffit.
3. **Repository access** : *Only select repositories*, puis `grain-des-mots`.
4. **Permissions › Repository permissions › Contents** : *Read and write*. *Metadata* (lecture) s'ajoute tout seul.
5. **Generate token**, et copier le jeton tout de suite : GitHub ne l'affiche qu'une fois. Le coller ensuite dans l'espace des libraires (étape 2 ci-dessus).

Chaque navigateur garde son propre jeton : le téléphone et l'ordinateur ont chacun le leur, et l'un se révoque sans toucher à l'autre.

Seuls les comptes qui ont le droit d'écrire sur le dépôt peuvent publier. La connexion par jeton évite d'héberger un serveur : GitHub exige un secret côté serveur pour la connexion OAuth classique. Pour des libraires sans compte GitHub, il faudrait ajouter [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) (un Worker Cloudflare) et son adresse dans `public/admin/config.yml` (`base_url`).

**En local, sans connexion** : `npm run dev`, puis http://localhost:3000/admin/index.html dans Chrome ou Edge, « Travailler avec un dépôt local », et choisir le dossier du projet. Les billets sont écrits directement sur le disque, sans commit.

### À la main

```yaml
---
title: "Karim Kattan au Grain des Mots"
date: "2026-10-13"            # date de publication
type: rencontre               # coup-de-coeur | rencontre | evenement
summary: "Une phrase pour les listes."
excerpt: "Phrase mise en avant"   # facultatif
signature: "C.D"              # coups de cœur
source: "https://lesamisdugraindesmots.fr/…"   # billets repris de l'ancien blog
event:                        # rencontres et évènements
  start: "2026-10-19T19:00:00+02:00"
  place: "Le Grain des Mots"
  address: "2 cours Gambetta, Montpellier"
  host: "Nom de la personne qui anime"
book:                         # coups de cœur ; facultatif ailleurs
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
- Les textes des billets repris sont réécrits pour la démonstration. Chacun renvoie à l'original.
- Les couvertures sont redessinées : ce ne sont pas celles des éditeurs.
- Chakra Petch est incluse en TTF dans `src/og/fonts/` pour dessiner les images d'aperçu, sous licence SIL Open Font License (`src/og/fonts/OFL.txt`).
- Le relevé de la façade est dessiné d'après une photographie. La photographie n'est pas publiée.

Contexte produit : `PRODUCT.md`. Contrat de direction visuelle : `.impeccable/surfaces/`.
