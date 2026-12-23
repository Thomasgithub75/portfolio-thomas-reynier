import { SUGGESTIONS } from './suggestions';

// Suggestions de la recherche centrale selon la page ouverte (proposition « A + C », 2026-12-23).
// label : ce que lit le visiteur (« Vous lisez · … ») ; placeholder : texte du champ (facultatif) ; pills : questions posées à l'IA (ask) ou liens (href).
// Les questions nomment le projet : l'IA répond à partir de son profil, sans avoir besoin de lire la page.
export function spotContext(path) {
  if (path.startsWith('/case/weborama')) return {
    label: 'Étude · Weborama',
    placeholder: 'Une question sur ce projet ?',
    pills: [
      { label: 'Résume cette étude en 3 points', ask: "Résume l'étude de cas Weborama en 3 points." },
      { label: 'Quel était ton rôle ?', ask: 'Quel était le rôle de Thomas chez Weborama ?' },
      { label: "Comment l'IA a aidé ?", ask: "Comment Thomas a-t-il utilisé l'IA chez Weborama ?" },
      { label: 'Voir Pepyte', href: '/case/pepyte' },
    ],
  };
  if (path.startsWith('/case/pepyte-signature')) return { label: null, pills: generic() };
  if (path.startsWith('/case/pepyte')) return {
    label: 'Étude · Pepyte',
    placeholder: 'Une question sur ce projet ?',
    pills: [
      { label: 'Résume cette étude en 3 points', ask: "Résume l'étude de cas Pepyte en 3 points." },
      { label: 'Comment as-tu impliqué les recruteurs ?', ask: 'Comment Thomas a-t-il impliqué les recruteurs chez Pepyte ?' },
      { label: 'Quel était ton rôle ?', ask: 'Quel était le rôle de Thomas chez Pepyte ?' },
      { label: 'Voir Weborama', href: '/case/weborama' },
    ],
  };
  if (path.startsWith('/a-propos')) return {
    label: 'À propos',
    pills: [
      { label: 'Quel est ton parcours ?', ask: 'Quel est le parcours de Thomas ?' },
      { label: "Qu'est-ce qui te distingue ?", ask: "Qu'est-ce qui distingue Thomas des autres Product Designers ?" },
      { label: 'Voir les projets', href: '/#projets' },
    ],
  };
  return { label: null, pills: generic() };
}

function generic() {
  return SUGGESTIONS.map(s => ({ label: s, ask: s }));
}
