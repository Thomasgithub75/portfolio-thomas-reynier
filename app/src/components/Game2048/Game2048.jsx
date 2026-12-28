import { useEffect, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import RefreshRounded from '@mui/icons-material/RefreshRounded';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import GroupAddOutlined from '@mui/icons-material/GroupAddOutlined';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import { maxTile } from '../../../shared/game2048';
import useGame2048 from './useGame2048';
import { Tile2048 } from './Tile2048';
import { shareChallenge } from './challenge';
import { formatScore, ordinal } from './format';
import useMediaQuery from '../../hooks/useMediaQuery';
import './Game2048.css';

const FINISH_LABEL = 'Terminer la partie et enregistrer le score';

const KEY_DIRS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R', z: 'U', q: 'L' };
const SWIPE_MIN = 24; // px parcourus avant qu'un glissé compte comme un coup

// Tuiles à l'écran : chacune garde son identifiant d'un coup à l'autre, pour glisser de sa case de départ
// à sa case d'arrivée. Deux tuiles qui fusionnent glissent l'une sur l'autre (is-gone), puis la tuile
// fusionnée apparaît par-dessus. Le compteur gen distingue les parties (nouvelle partie, partie retrouvée).
function tilesFromBoard(game, gen) {
  const born = new Set(game.born || []);
  return game.board.flatMap((value, pos) => (value ? [{ id: `${gen}-0-${pos}`, value, pos, fresh: born.has(pos) }] : []));
}

function tilesAfterMove(tiles, game, gen) {
  const byPos = new Map(tiles.filter(t => !t.gone).map(t => [t.pos, t]));
  const merged = new Set(game.merged);
  const step = game.moves.length;
  const next = new Map();
  game.moved.forEach(([from, to]) => {
    const t = byPos.get(from);
    if (t) next.set(t.id, { id: t.id, value: t.value, pos: to, gone: merged.has(to) });
  });
  // Même ordre qu'au coup précédent : un élément déplacé dans la page perdrait son glissement
  const out = tiles.filter(t => next.has(t.id)).map(t => next.get(t.id));
  game.merged.forEach(pos => out.push({ id: `${gen}-${step}-${pos}`, value: game.board[pos], pos, merged: true }));
  game.born.forEach(pos => { if (pos != null) out.push({ id: `${gen}-${step}-${pos}`, value: game.board[pos], pos, fresh: true }); });
  return out;
}

// Suit la partie : un coup de plus fait glisser les tuiles, sinon (nouvelle partie, rechargement) on repart de la grille
function useSlidingTiles(game) {
  const [state, setState] = useState({ game: null, tiles: [], gen: 0 });
  if (state.game !== game) {
    const prev = state.game;
    const follows = prev && game?.moved && game.moves.length === prev.moves.length + 1 && game.moves.startsWith(prev.moves);
    const gen = follows ? state.gen : state.gen + 1;
    const tiles = !game ? [] : follows ? tilesAfterMove(state.tiles, game, gen) : tilesFromBoard(game, gen);
    setState({ game, tiles, gen });
    return tiles;
  }
  return state.tiles;
}

function Result({ result, challenge }) {
  const { you, total, best, previous, score, owner } = result;
  if (!you) return null;
  const players = `${total} joueur${total > 1 ? 's' : ''}`;
  const beatOwner = owner && !owner.you && score > owner.score;
  return (
    <VStack gap={1} hAlign="center">
      {best
        ? <Text>Score enregistré : vous êtes <strong>{ordinal(you.rank)}</strong> sur {players}.</Text>
        : <Text>Votre record reste {formatScore(previous)} (cette partie : {formatScore(score)}). Vous êtes {ordinal(you.rank)} sur {players}.</Text>}
      {challenge && score > challenge && <Text><strong>Défi relevé : {formatScore(challenge)} points battus.</strong></Text>}
      {beatOwner && <Text><strong>Vous avez battu mon record.</strong></Text>}
    </VStack>
  );
}

export default function Game2048({ onSubmitted, challenge }) {
  const { game, phase, best, who, setWho, submit, ranked, play, start, keepGoing, finish, send } = useGame2048({ onSubmitted });
  const [confirmRestart, setConfirmRestart] = useState(false);
  const narrow = useMediaQuery('(max-width: 560px)');
  const boardRef = useRef(null);
  const swipe = useRef(null);

  // Flèches et ZQSD / WASD, sauf quand on écrit dans un champ (pseudo, recherche ⌘K)
  useEffect(() => {
    const onKey = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      const dir = KEY_DIRS[e.key] || KEY_DIRS[e.key.toLowerCase?.()];
      if (!dir || phase !== 'playing') return;
      e.preventDefault();
      play(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [play, phase]);

  // Le bouton « Nouvelle partie » demande une confirmation pendant 3 s si une partie est en cours
  useEffect(() => {
    if (!confirmRestart) return undefined;
    const t = setTimeout(() => setConfirmRestart(false), 3000);
    return () => clearTimeout(t);
  }, [confirmRestart]);

  const restart = () => {
    if (phase === 'playing' && game?.score > 0 && !confirmRestart) { setConfirmRestart(true); return; }
    setConfirmRestart(false);
    start();
    boardRef.current?.focus();
  };

  const onPointerDown = e => { swipe.current = { x: e.clientX, y: e.clientY }; };
  const onPointerUp = e => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_MIN) return;
    play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'));
  };

  const score = game?.score || 0;
  const tile = game ? maxTile(game) : 0;
  const tiles = useSlidingTiles(game);
  const ended = phase === 'over' || phase === 'saved';

  return (
    <div className="g2048" data-ds="Game2048">
      <div className="g2048-head">
        <div className="g2048-scores">
          <div className="g2048-score"><span>Score</span><b aria-live="off">{formatScore(score)}</b></div>
          <div className="g2048-score"><span>Votre record</span><b>{formatScore(Math.max(best, score))}</b></div>
        </div>
        {/* Sur téléphone, les actions passent en icônes pour que la grille entière tienne à l'écran */}
        <HStack gap={narrow ? 1 : 2}>
          {phase === 'playing' && score > 0 && ranked && (narrow
            ? <IconButton label={FINISH_LABEL} tooltip={FINISH_LABEL} variant="ghost" icon={<FlagOutlined sx={{ fontSize: 18 }} />} onClick={finish} />
            : <Button label="Terminer" tooltip={FINISH_LABEL} variant="ghost" size="sm" icon={<FlagOutlined sx={{ fontSize: 16 }} />} onClick={finish} />
          )}
          {narrow && !confirmRestart
            ? <IconButton label="Nouvelle partie" tooltip="Nouvelle partie" variant="secondary" icon={<RefreshRounded sx={{ fontSize: 18 }} />} onClick={restart} />
            : (
              <Button
                label={confirmRestart ? 'Abandonner la partie ?' : 'Nouvelle partie'}
                variant="secondary" size="sm"
                icon={<RefreshRounded sx={{ fontSize: 16 }} />}
                onClick={restart}
              />
            )}
        </HStack>
      </div>

      <div className="g2048-frame">
        <div
          ref={boardRef}
          className="g2048-board"
          tabIndex={0}
          role="application"
          aria-roledescription="grille de jeu"
          aria-label={`Grille 2048. Score ${formatScore(score)}, plus grande tuile ${tile}. Jouez avec les flèches du clavier.`}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { swipe.current = null; }}
        >
          {Array.from({ length: 16 }, (_, i) => <div className="g2048-cell" key={i} />)}
          <div className="g2048-tiles" aria-hidden="true">
            {tiles.map(t => (
              <div
                key={t.id}
                className={`g2048-slot${t.gone ? ' is-gone' : ''}`}
                style={{ '--g2048-col': t.pos % 4, '--g2048-row': Math.floor(t.pos / 4) }}
              >
                <Tile2048 value={t.value} fresh={t.fresh} merged={t.merged} />
              </div>
            ))}
          </div>
        </div>

        {phase === 'won' && (
          <div className="g2048-overlay" role="dialog" aria-modal="false" aria-label="2048 atteint">
            <VStack gap={3} hAlign="center">
              <span className="g2048-badge"><EmojiEventsOutlined sx={{ fontSize: 28 }} /></span>
              <Heading level={2} type="display-3">2048 atteint</Heading>
              <Text color="secondary">Continuez pour monter au classement, ou enregistrez votre score maintenant.</Text>
              <HStack gap={2} wrap="wrap" hAlign="center">
                <Button label="Continuer" variant="primary" onClick={() => { keepGoing(); boardRef.current?.focus(); }} />
                {ranked && <Button label="Enregistrer mon score" variant="secondary" onClick={finish} />}
              </HStack>
            </VStack>
          </div>
        )}

        {ended && (
          <div className="g2048-overlay" role="dialog" aria-modal="false" aria-label={phase === 'saved' ? 'Score enregistré' : 'Partie terminée'}>
            <VStack gap={4} hAlign="center" width="100%">
              <VStack gap={1} hAlign="center">
                <Heading level={2} type="display-3">
                  {phase === 'saved' ? 'Bien joué' : 'Partie terminée'}
                </Heading>
                <Text color="secondary">{formatScore(score)} points · plus grande tuile {tile}</Text>
              </VStack>

              {phase === 'over' && ranked && score > 0 && (
                <form className="g2048-form" onSubmit={e => { e.preventDefault(); send(); }}>
                  <Text color="secondary" type="supporting">Visibles dans le classement. Laissez vide pour rester anonyme.</Text>
                  <TextInput
                    label="Prénom"
                    isOptional
                    value={who.name}
                    onChange={v => setWho(w => ({ ...w, name: v }))}
                    autoComplete="given-name"
                    hasAutoFocus={!narrow}
                    width="100%"
                  />
                  <TextInput
                    label="Entreprise"
                    isOptional
                    value={who.company}
                    onChange={v => setWho(w => ({ ...w, company: v }))}
                    autoComplete="organization"
                    width="100%"
                    status={submit.error ? { type: 'error', message: submit.error } : undefined}
                    statusVariant="detached"
                  />
                  <Button type="submit" label="Entrer au classement" variant="primary" isLoading={submit.pending} />
                </form>
              )}
              {phase === 'over' && !ranked && (
                <Text color="secondary">Classement indisponible pour cette partie : le score n’a pas pu être vérifié.</Text>
              )}
              {phase === 'saved' && submit.result && <Result result={submit.result} challenge={challenge} />}

              <HStack gap={2} wrap="wrap" hAlign="center">
                {/* Pas à côté du formulaire : une seule chose à faire à la fois */}
                {phase === 'saved' && submit.result?.you && (
                  <Button label="Défier un collègue" variant="primary" icon={<GroupAddOutlined sx={{ fontSize: 16 }} />} onClick={() => shareChallenge(submit.result.you.score)} />
                )}
                <Button label="Rejouer" variant={phase === 'saved' ? 'secondary' : 'ghost'} icon={<RefreshRounded sx={{ fontSize: 16 }} />} onClick={restart} />
              </HStack>
            </VStack>
          </div>
        )}
      </div>

      <p className="g2048-help">
        Flèches du clavier ou glissé du doigt. Deux tuiles identiques fusionnent et ajoutent leur valeur au score.
      </p>
    </div>
  );
}
