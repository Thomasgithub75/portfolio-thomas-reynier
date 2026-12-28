import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { TileRow } from '../Game2048/Tile2048';
import { formatScore } from '../Game2048/format';
import { trackEvent } from '../../utils/analytics';
import './GameTeaser.css';

// Ligne « Une pause ? » de l'accueil (2026-12-28), entre les témoignages et le contact : le jeu vient après
// le travail, jamais avant. Le record de Thomas est lu en direct, seulement quand la ligne approche de l'écran,
// et sans identifiant de joueur. Sans record (ou classement injoignable), la phrase reste une simple invitation.
export default function GameTeaser() {
  const ref = useRef(null);
  const [record, setRecord] = useState(null);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      fetch('/api/game')
        .then(r => (r.ok ? r.json() : null))
        .then(data => setRecord(data?.owner?.score || null))
        .catch(() => {});
    }, { rootMargin: '600px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className="ax-container game-teaser-wrap" ref={ref}>
      <RouterLink to="/2048" className="game-teaser" data-ds="GameTeaser" onClick={() => trackEvent.gameOpen('home')}>
        <TileRow values={[8, 32, 128, 2048]} />
        <span className="game-teaser-text">
          <b>Une pause ?</b>{' '}
          {record ? `Mon record à 2048 est de ${formatScore(record)} points.` : 'Une partie de 2048, avec le classement des visiteurs.'}
        </span>{' '}
        <span className="game-teaser-cta">{record ? 'Le battre' : 'Jouer'}<ArrowForwardRounded aria-hidden="true" /></span>
      </RouterLink>
    </div>
  );
}
