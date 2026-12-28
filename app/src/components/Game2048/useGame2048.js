import { useCallback, useEffect, useRef, useState } from 'react';
import { newGame, move, replay, canMove, maxTile } from '../../../shared/game2048';

// État d'une partie de 2048 et échanges avec le classement (api/game.js).
// La partie en cours est gardée dans le navigateur : on la retrouve après un rechargement.

const KEYS = { game: '2048:game', best: '2048:best', who: '2048:who', player: '2048:player', owner: '2048:owner' };
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* navigation privée */ } };

export function playerId() {
  let id = read(KEYS.player);
  if (!id) {
    id = crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    write(KEYS.player, id);
  }
  return id;
}

// Navigateur de Thomas : il ouvre une fois /2048?cle=<GAME_OWNER_KEY>. La clé est gardée ici, retirée de
// l'adresse, puis envoyée avec ses scores : le serveur affiche alors son meilleur score comme « le record de Thomas ».
export function rememberOwnerKey() {
  const url = new URL(window.location.href);
  const key = url.searchParams.get('cle');
  if (!key) return;
  write(KEYS.owner, key);
  url.searchParams.delete('cle');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

async function api(body) {
  const res = await fetch('/api/game', {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Classement indisponible pour le moment.'), { status: res.status });
  return data;
}

// Classement : null si la base n'est pas joignable
export const fetchBoard = () => fetch(`/api/game?player=${encodeURIComponent(playerId())}`)
  .then(r => (r.ok ? r.json() : null))
  .catch(() => null);

// Une graine signée par le serveur ; hors ligne, une graine locale (la partie se joue, mais ne peut pas être classée)
async function startTicket() {
  try {
    const { seed, token } = await api({ action: 'start' });
    return { seed, token };
  } catch {
    return { seed: Math.floor(Math.random() * 2 ** 32), token: null };
  }
}

// Partie enregistrée dans le navigateur, rejouée à l'ouverture de la page ; null s'il n'y en a pas
function restore() {
  const saved = read(KEYS.game);
  const g = saved && typeof saved.seed === 'number' && replay(saved.seed, saved.moves || '');
  if (!g || !canMove(g)) return null;
  const keepPlaying = Boolean(saved.keepPlaying);
  return {
    game: { ...g, born: [] },
    ticket: { seed: saved.seed, token: saved.token },
    keepPlaying,
    phase: maxTile(g) >= 2048 && !keepPlaying ? 'won' : 'playing',
  };
}

export default function useGame2048({ onSubmitted } = {}) {
  const [restored] = useState(restore);
  const [game, setGame] = useState(restored?.game || null);
  const [ticket, setTicket] = useState(restored?.ticket || null);
  // phase : playing (en cours), won (2048 atteint, choix à faire), over (bloquée ou terminée), saved (score enregistré)
  const [phase, setPhase] = useState(restored?.phase || 'playing');
  const [keepPlaying, setKeepPlaying] = useState(restored?.keepPlaying || false);
  const [best, setBest] = useState(() => Number(read(KEYS.best)) || 0);
  // Prénom et entreprise, tous deux facultatifs (vides = anonyme) ; retenus pour la partie suivante
  const [who, setWho] = useState(() => ({ name: '', company: '', ...read(KEYS.who) }));
  const [submit, setSubmit] = useState({ pending: false, error: null, result: null });
  const busy = useRef(false);

  // Pose une nouvelle partie à partir d'une graine
  const begin = useCallback(t => {
    setTicket(t);
    setGame(newGame(t.seed));
    setPhase('playing');
    setKeepPlaying(false);
    setSubmit({ pending: false, error: null, result: null });
    write(KEYS.game, { ...t, moves: '', keepPlaying: false });
    busy.current = false;
  }, []);

  const start = useCallback(() => {
    busy.current = true;
    return startTicket().then(begin);
  }, [begin]);

  // Sans partie enregistrée : nouvelle partie dès l'ouverture (une seule fois, même en double rendu de développement)
  const opened = useRef(false);
  useEffect(() => {
    if (restored || opened.current) return;
    opened.current = true;
    busy.current = true;
    startTicket().then(begin);
  }, [restored, begin]);

  const play = useCallback(dir => {
    if (!game || busy.current || phase !== 'playing') return false;
    const next = move(game, dir);
    if (!next) return false;
    setGame(next);
    write(KEYS.game, { ...ticket, moves: next.moves, keepPlaying });
    if (next.score > best) { setBest(next.score); write(KEYS.best, next.score); }
    if (!canMove(next)) setPhase('over');
    else if (!keepPlaying && maxTile(next) >= 2048) setPhase('won');
    return true;
  }, [game, phase, ticket, keepPlaying, best]);

  const keepGoing = useCallback(() => {
    setKeepPlaying(true);
    setPhase('playing');
    write(KEYS.game, { ...ticket, moves: game?.moves || '', keepPlaying: true });
  }, [ticket, game]);

  const finish = useCallback(() => setPhase('over'), []);

  const send = useCallback(async () => {
    if (!game || !ticket?.token || submit.pending) return;
    setSubmit({ pending: true, error: null, result: null });
    try {
      const data = await api({ action: 'submit', token: ticket.token, moves: game.moves, ...who, player: playerId(), owner: read(KEYS.owner) || undefined });
      write(KEYS.who, { name: who.name.trim(), company: who.company.trim() });
      localStorage.removeItem(KEYS.game);
      setSubmit({ pending: false, error: null, result: data });
      setPhase('saved');
      onSubmitted?.(data);
    } catch (err) {
      setSubmit({ pending: false, error: err.message, result: null });
    }
  }, [game, ticket, who, submit.pending, onSubmitted]);

  return {
    game, phase, best, who, setWho, submit,
    ranked: Boolean(ticket?.token),
    play, start, keepGoing, finish, send,
  };
}
