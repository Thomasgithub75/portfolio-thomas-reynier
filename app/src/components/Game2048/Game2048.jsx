import { useEffect, useRef } from 'react';
import { IconButton } from '@astryxdesign/core/IconButton';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowLeft from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRight from '@mui/icons-material/KeyboardArrowRight';
import { SIZE, GOAL, tileName } from './engine';
import './Game2048.css';

/**
 * @component Game2048
 * Plateau du jeu 2048. Ne garde aucun état : la partie vient de engine.js.
 * Props : game (état du moteur), onMove(dir), children (panneau affiché par-dessus, ex. fin de partie).
 * On joue aux flèches du clavier, en glissant le doigt, ou avec les 4 boutons (accessibilité).
 */

const KEYS = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' };
const PAD = [['l', 'Gauche', KeyboardArrowLeft], ['u', 'Haut', KeyboardArrowUp], ['d', 'Bas', KeyboardArrowDown], ['r', 'Droite', KeyboardArrowRight]];
const SWIPE = 24; // px

function Tile({ value, at, state }) {
  return (
    <div className={`g48-tile${state ? ` is-${state}` : ''}`} data-value={Math.min(value, GOAL)} style={{ '--x': at % SIZE, '--y': Math.floor(at / SIZE) }}>
      <div className="g48-face">
        <b>{value}</b>
        <small>{tileName(value)}</small>
      </div>
    </div>
  );
}

export default function Game2048({ game, onMove, children }) {
  const boardRef = useRef(null);
  const start = useRef(null);
  const blocked = Boolean(children);

  // Les flèches jouent sans cliquer sur le plateau, sauf dans un champ ou quand le plateau n'est plus à l'écran :
  // elles redonnent alors le défilement normal de la page.
  useEffect(() => {
    if (blocked) return undefined;
    const onKey = e => {
      const dir = KEYS[e.key];
      if (!dir || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.target.closest?.('input, textarea, select, [role="dialog"], [contenteditable]')) return;
      const box = boardRef.current.getBoundingClientRect();
      const middle = box.top + box.height / 2;
      if (middle < 0 || middle > window.innerHeight) return;
      e.preventDefault();
      onMove(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blocked, onMove]);

  const onPointerMove = e => {
    if (!start.current || blocked) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
    start.current = null; // un seul coup par geste
    onMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
  };

  // Ordre stable par identifiant : React garde les mêmes éléments, qui glissent d'une case à l'autre
  const tiles = [
    ...game.gone.map(t => ({ ...t, state: 'gone' })),
    ...game.cells.flatMap((t, at) => (t ? [{ ...t, at, state: t.isMerged ? 'merged' : t.isNew ? 'new' : '' }] : [])),
  ].sort((a, b) => a.id - b.id);
  const rows = Array.from({ length: SIZE }, (_, y) => game.cells.slice(y * SIZE, (y + 1) * SIZE).map(c => c?.value || 'vide').join(', '));

  return (
    <div className="g48">
      <div
        ref={boardRef}
        className="g48-board"
        onPointerDown={e => { start.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={onPointerMove}
        onPointerUp={() => { start.current = null; }}
        onPointerCancel={() => { start.current = null; }}
      >
        <div className="g48-grid" aria-hidden="true">
          {game.cells.map((_, i) => <span key={i} />)}
        </div>
        <div className="g48-tiles" aria-hidden="true">
          {tiles.map(t => <Tile key={t.id} value={t.value} at={t.at} state={t.state} />)}
        </div>
        {children && <div className="g48-over">{children}</div>}
      </div>
      <p className="g48-sr" role="status">Score {game.score}. {rows.map((r, i) => `Ligne ${i + 1} : ${r}`).join('. ')}.</p>
      <div className="g48-pad" role="group" aria-label="Déplacer les tuiles">
        {PAD.map(([dir, label, Icon]) => (
          <IconButton key={dir} label={label} icon={<Icon sx={{ fontSize: 22 }} />} variant="ghost" isDisabled={blocked} onClick={() => onMove(dir)} />
        ))}
      </div>
    </div>
  );
}
