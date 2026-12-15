/** Signale aux lecteurs d'écran qu'un lien s'ouvre dans un nouvel onglet ; la flèche visible le dit déjà aux yeux. */
export default function NewTab() {
  return <span className="visually-hidden"> (nouvel onglet)</span>;
}

/** Même mention, pour le HTML injecté hors de React (attribution du plan Leaflet). */
export const NEW_TAB_HTML = '<span class="visually-hidden"> (nouvel onglet)</span>';
