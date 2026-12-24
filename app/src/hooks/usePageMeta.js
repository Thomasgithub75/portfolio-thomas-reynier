import { useEffect } from 'react';

// Titre d'onglet et description propres à chaque page (audit du 2026-12-24).
// Au départ de la page, on remet ceux de l'accueil (définis dans index.html).
const DEFAULT_TITLE = typeof document !== 'undefined' ? document.title : '';
const descTag = () => (typeof document !== 'undefined' ? document.querySelector('meta[name="description"]') : null);
const DEFAULT_DESC = descTag()?.getAttribute('content') || '';

export default function usePageMeta(title, description) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) descTag()?.setAttribute('content', description);
    return () => {
      document.title = DEFAULT_TITLE;
      descTag()?.setAttribute('content', DEFAULT_DESC);
    };
  }, [title, description]);
}
