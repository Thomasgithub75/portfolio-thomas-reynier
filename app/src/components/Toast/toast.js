import './Toast.css';

// Petit message en verre en bas de l'écran (« Adresse copiée »), lu aussi par les lecteurs d'écran.
// Une seule zone, créée au premier appel ; chaque nouveau message remplace le précédent.
let zone;
let timer;

export function showToast(text) {
  if (typeof document === 'undefined') return;
  if (!zone) {
    zone = document.createElement('div');
    zone.className = 'd-toast';
    zone.dataset.ds = 'Toast';
    zone.setAttribute('role', 'status');
    zone.setAttribute('aria-live', 'polite');
    document.body.appendChild(zone);
  }
  zone.textContent = text;
  zone.classList.remove('is-on');
  void zone.offsetWidth; // relance l'animation si le message précédent est encore affiché
  zone.classList.add('is-on');
  clearTimeout(timer);
  timer = setTimeout(() => zone.classList.remove('is-on'), 2200);
}

export async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
    return true;
  } catch {
    showToast('Copie impossible : ' + text);
    return false;
  }
}
