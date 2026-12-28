import './Tile2048.css';

// Tuile du jeu 2048, dans son propre fichier : l'accueil et la page introuvable l'affichent sans charger le jeu.

const level = v => Math.min(11, Math.log2(v));
const sizeClass = v => (v >= 10000 ? 'is-xs' : v >= 1000 ? 'is-sm' : v >= 100 ? 'is-md' : '');

export function Tile2048({ value, fresh, merged }) {
  if (!value) return null;
  return (
    <span className={`g2048-tile ${sizeClass(value)}${fresh ? ' is-new' : ''}${merged ? ' is-merged' : ''}`} data-level={level(value)}>
      {value}
    </span>
  );
}

// Rangée décorative ; 0 = case vide
export function TileRow({ values, size }) {
  return (
    <span className={`g2048-mini${size === 'lg' ? ' is-lg' : ''}`} aria-hidden="true">
      {values.map((v, i) => <span key={i}><Tile2048 value={v} /></span>)}
    </span>
  );
}
