import process from 'node:process';
import { createHash } from 'node:crypto';
import { replay } from '../src/components/Game2048/engine.js';
import { getStore } from './_scores-store.js';

// Classement du jeu 2048.
// GET  → { enabled, top: [{ name, company, score }], total }
// POST { name, company, seed, moves } → idem + { score, rank } ; le score est recalculé ici en rejouant la partie.

const TOP = 10;
const MAX_MOVES = 20000;
const MAX_PER_HOUR = 20;
const TEXT = /^[\p{L}\p{M}\p{N} '’.&+-]+$/u;
// Le classement est public, sur un site professionnel : les insultes les plus courantes sont refusées
const BANNED = /\b(connard|connasse|conne?|salope?|salaud|pute|putain|encule|merde|bite|couille|pd|nique|fdp|ntm|fuck\w*|shit|bitch|asshole|cunt|nigg\w+|nazi|hitler)s?\b/;

const clean = v => (typeof v === 'string' ? v.normalize('NFC').replace(/\s+/g, ' ').trim() : '');
const plain = v => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function sameSite(req) {
  try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
}

export default async function handler(req, res) {
  const store = getStore();

  if (req.method === 'GET') {
    if (!store) return res.status(200).json({ enabled: false, top: [], total: 0 });
    try {
      const board = await store.top(TOP);
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=15, stale-while-revalidate=60');
      return res.status(200).json({ enabled: true, ...board });
    } catch (err) {
      console.error('scores GET', err);
      return res.status(503).json({ error: 'Classement indisponible' });
    }
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!sameSite(req)) return res.status(403).json({ error: 'Forbidden' });
  if (!store) return res.status(503).json({ error: 'Classement indisponible' });

  const { seed, moves } = req.body || {};
  const name = clean(req.body?.name);
  const company = clean(req.body?.company);
  if (name.length < 2 || name.length > 24 || !TEXT.test(name)) return res.status(400).json({ error: 'Prénom : de 2 à 24 caractères, sans symboles.', field: 'name' });
  if (company.length > 30 || (company && !TEXT.test(company))) return res.status(400).json({ error: 'Entreprise : 30 caractères au maximum, sans symboles.', field: 'company' });
  if (BANNED.test(plain(name))) return res.status(400).json({ error: 'Choisissez un autre prénom.', field: 'name' });
  if (BANNED.test(plain(company))) return res.status(400).json({ error: "Vérifiez le nom de l'entreprise.", field: 'company' });
  if (!Number.isInteger(seed) || typeof moves !== 'string' || !moves || moves.length > MAX_MOVES) return res.status(400).json({ error: 'Partie illisible.' });

  try {
    // Adresse IP jamais stockée : seule une empreinte, effacée au bout d'une heure, sert à limiter les envois
    const ip = String(req.headers['x-real-ip'] || '');
    const visitor = createHash('sha256').update(`${ip}|${process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ''}`).digest('hex').slice(0, 24);
    if (await store.hits(visitor) > MAX_PER_HOUR) return res.status(429).json({ error: "Trop d'envois. Réessayez dans une heure." });

    const game = replay(seed, moves);
    if (!game || !game.score) return res.status(400).json({ error: 'Partie illisible.' });

    const rank = await store.save(`${plain(name)}|${plain(company)}`, { name, company }, game.score);
    return res.status(200).json({ enabled: true, ...await store.top(TOP), score: game.score, rank });
  } catch (err) {
    console.error('scores POST', err);
    return res.status(503).json({ error: "Le score n'a pas pu être envoyé. Réessayez dans un instant." });
  }
}
