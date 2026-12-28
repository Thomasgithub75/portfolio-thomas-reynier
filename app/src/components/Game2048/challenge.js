import { copyText } from '../Toast/toast';
import { trackEvent } from '../../utils/analytics';
import { formatScore } from './format';

// Défi entre collègues : /2048?defi=<score>. Le score du lien n'est qu'un objectif affiché ;
// il n'entre jamais au classement (seules les parties rejouées par le serveur y entrent).
const MAX_CHALLENGE = 3932100; // score maximal possible à 2048

export function readChallenge() {
  const raw = new URLSearchParams(window.location.search).get('defi') || '';
  const score = /^\d{1,7}$/.test(raw) ? Number(raw) : 0;
  return score > 0 && score <= MAX_CHALLENGE ? score : null;
}

// Téléphone et tablette : la feuille de partage du système ; ordinateur : le lien est copié
export async function shareChallenge(score) {
  const url = `${window.location.origin}/2048?defi=${score}`;
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text: `J’ai fait ${formatScore(score)} points à 2048. Vous faites mieux ?`, url });
      trackEvent.gameShare('native');
      return;
    } catch (err) {
      if (err.name === 'AbortError') return; // le visiteur a refermé la feuille de partage
    }
  }
  if (await copyText(url, 'Lien du défi copié')) trackEvent.gameShare('copy');
}
