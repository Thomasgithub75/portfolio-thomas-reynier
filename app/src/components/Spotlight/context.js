import { SUGGESTIONS } from './suggestions';

// Suggestions de la recherche centrale selon la page ouverte (proposition « A + C », 2026-12-23).
// label : ce que lit le visiteur (« Vous lisez · … ») ; placeholder : texte du champ (facultatif) ; pills : questions posées à l'IA (ask) ou liens (href).
// Les questions nomment le projet : l'IA répond à partir de son profil, sans avoir besoin de lire la page.
export function spotContext(path) {
  if (path.startsWith('/case/weborama')) return {
    label: 'Étude · Weborama',
    placeholder: 'Une question sur ce projet ?',
    pills: [
      { label: 'Résumé en 3 points', ask: "Résume l'étude de cas Weborama en 3 points." },
      { label: 'Ton rôle', ask: 'Quel était le rôle de Thomas chez Weborama ?' },
      { label: "L'apport de l'IA", ask: "Comment Thomas a-t-il utilisé l'IA chez Weborama ?" },
      { label: 'Voir Pepyte', href: '/case/pepyte' },
    ],
  };
  if (path.startsWith('/case/pepyte-signature')) return { label: null, pills: generic() };
  if (path.startsWith('/case/pepyte')) return {
    label: 'Étude · Pepyte',
    placeholder: 'Une question sur ce projet ?',
    pills: [
      { label: 'Résumé en 3 points', ask: "Résume l'étude de cas Pepyte en 3 points." },
      { label: 'Avec les recruteurs', ask: 'Comment Thomas a-t-il impliqué les recruteurs chez Pepyte ?' },
      { label: 'Ton rôle', ask: 'Quel était le rôle de Thomas chez Pepyte ?' },
      { label: 'Voir Weborama', href: '/case/weborama' },
    ],
  };
  if (path.startsWith('/a-propos')) return {
    label: 'À propos',
    pills: [
      { label: 'Ton parcours', ask: 'Quel est le parcours de Thomas ?' },
      { label: 'Ce qui te distingue', ask: "Qu'est-ce qui distingue Thomas des autres Product Designers ?" },
      { label: 'Voir les projets', href: '/#projets' },
    ],
  };
  return { label: null, pills: generic() };
}

// Libellés courts pour tenir sur une ligne ; l'IA reçoit la question complète
const SHORT = ['Ton parcours', 'Ta mission chez Etam', "Ton usage de l'IA"];
function generic() {
  return SUGGESTIONS.map((s, i) => ({ label: SHORT[i] || s, ask: s }));
}
