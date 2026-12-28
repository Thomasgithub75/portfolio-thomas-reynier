import { useEffect, useRef, useState } from 'react';
import { readOffer } from './readOffer';
import { showToast } from '../Toast/toast';
import './DropOffer.css';

// Déposer une offre n'importe où (idée du 2026-11-29) : le recruteur glisse un PDF, un fichier texte
// ou un texte sélectionné sur la page ; un voile plein écran confirme, puis l'IA compare l'offre au profil.
// onOffer(texte) : A et C ouvrent la recherche en survol, B sa page de question.

function carriesOffer(e) {
  const types = Array.from(e.dataTransfer?.types || []);
  return types.includes('Files') || types.includes('text/plain');
}

export default function DropOffer({ onOffer }) {
  const [over, setOver] = useState(false);
  const [reading, setReading] = useState(false);
  const depth = useRef(0);
  const offerRef = useRef(onOffer);
  useEffect(() => { offerRef.current = onOffer; });

  useEffect(() => {
    const enter = e => {
      if (!carriesOffer(e)) return;
      // Un glisser qui part de la page elle-même (image, lien) n'est pas une offre
      if (e.dataTransfer.effectAllowed === 'copyLink' && !Array.from(e.dataTransfer.types).includes('Files')) return;
      depth.current += 1;
      setOver(true);
    };
    const leave = () => {
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setOver(false);
    };
    const overFn = e => { if (carriesOffer(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } };
    const drop = async e => {
      if (!carriesOffer(e)) return;
      e.preventDefault();
      depth.current = 0;
      setOver(false);
      setReading(true);
      try {
        const text = await readOffer(e.dataTransfer);
        if (text.length < 80) { showToast('Texte trop court pour une offre : collez l’offre complète'); return; }
        offerRef.current?.(text);
      } catch (err) {
        showToast(err.message === 'format' ? 'Format non lu : déposez un PDF ou un texte' : 'Rien à lire dans ce fichier');
      } finally {
        setReading(false);
      }
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragleave', leave);
    window.addEventListener('dragover', overFn);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('dragover', overFn);
      window.removeEventListener('drop', drop);
    };
  }, []);

  if (!over && !reading) return null;
  return (
    <div className="d-drop" aria-hidden="true">
      <div className="d-drop-card" data-ds="DropOffer">
        <span className="d-drop-sq" />
        <p className="d-drop-title">{reading ? 'Lecture de l’offre…' : 'Déposez l’offre pour la comparer'}</p>
        <p className="d-drop-sub">{reading ? 'L’IA met chaque exigence face à une preuve tirée des études de Thomas.' : 'PDF ou texte. Elle n’est pas enregistrée.'}</p>
      </div>
    </div>
  );
}
