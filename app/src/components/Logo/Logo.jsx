// Logo de Thomas (choisi le 2026-11-28) : glyphe et carré rouge dans un carré aux coins de 22 %.
// Clair : glyphe noir sur blanc ; sombre : glyphe blanc sur noir (couleurs dans Logo.css, d'après data-site-theme).
// Redessiné d'après une capture : à remplacer par le fichier source (SVG) s'il existe.
import './Logo.css';

export const GLYPH = 'M60 32.5C56 28.6 52.5 27.9 48.9 27.9C43 27.9 39.5 31.5 37.5 37L27.5 58.6L42.5 63.7C46 65 47.3 66.5 47.3 69V72.3H56.8V67.5C56.8 60 50 55.5 39.5 52.6L44.3 40C45.5 37.5 47 36.5 48.9 36.5C51 36.5 53 37.5 54.6 39.5Z';

export default function Logo({ size = 32, className = '' }) {
  return (
    <svg className={`d-logo ${className}`} data-ds="Logo" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect className="d-logo-bg" x="1" y="1" width="98" height="98" rx="22" />
      <path className="d-logo-glyph" d={GLYPH} />
      <rect className="d-logo-sq" x="64.4" y="64.3" width="8" height="8" />
    </svg>
  );
}

// Le glyphe seul, en très grand (supergraphie du hero, vignettes).
// draw : animation 1, le contour se trace puis se remplit, le carré rouge apparaît en dernier.
export function Glyph({ className = '', draw = false }) {
  return (
    <svg className={`d-glyph${draw ? ' d-glyph-draw' : ''} ${className}`} data-ds="Logo / glyphe" viewBox="20 20 62 62" aria-hidden="true">
      <path d={GLYPH} pathLength="100" />
      <rect className="d-logo-sq" x="64.4" y="64.3" width="8" height="8" />
    </svg>
  );
}
