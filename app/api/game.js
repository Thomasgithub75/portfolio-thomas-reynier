import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { replay, maxTile, MAX_MOVES } from '../shared/game2048.js';
import { store, hasStore, companyKey } from './_scores.js';

// Classement du jeu 2048 (page /2048).
//   GET  /api/game?player=<id>            → les 10 meilleurs + le rang du visiteur
//   POST /api/game { action: 'start' }    → une graine signée pour une nouvelle partie
//   POST /api/game { action: 'submit', token, moves, name, company, player }
//        name (prénom) et company (entreprise) sont facultatifs : vides, le joueur reste anonyme
//        owner : la clé GAME_OWNER_KEY, envoyée par le navigateur de Thomas (/2048?cle=…) ; elle désigne
//        son joueur, dont le score s'affiche comme « le record de Thomas »
//        → le serveur rejoue les coups à partir de la graine et enregistre le score recalculé
// Même contrôle d'origine que les autres fonctions (ask-thomas.js).

const TOP = 10;
const TOKEN_TTL = 60 * 60 * 24; // une partie peut durer jusqu'à 24 h
const RATE_LIMIT = 30; // requêtes d'écriture par minute et par adresse
const OWNER_KEY = process.env.GAME_OWNER_KEY || '';
const SECRET = process.env.GAME_SECRET || process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || 'local-dev-secret';
// En ligne sans base, la mémoire d'une fonction ne dure pas : on coupe le classement plutôt que de perdre des scores
const OFFLINE = !hasStore && Boolean(process.env.VERCEL);

// Prénom et entreprise publics sur un portfolio : lettres, chiffres, espace, - _ . ' · & + et une liste de mots refusés
const FIELDS = {
  name: { label: 'Prénom', max: 20 },
  company: { label: 'Entreprise', max: 30 },
};
const ALLOWED = /^[\p{L}\p{N} _.'·&+-]+$/u;
const BLOCKED = ['con', 'conne', 'connard', 'connasse', 'pute', 'salope', 'encule', 'enculé', 'merde', 'bite', 'nique', 'pd', 'fdp', 'ntm', 'nazi', 'hitler', 'fuck', 'shit', 'bitch', 'cunt', 'dick', 'nigger', 'nigga', 'whore', 'thomas reynier'];

function checkOrigin(req) {
  const origin = req.headers.origin || req.headers.referer || '';
  if (!origin) return { allowed: false, origin: '' };
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) return { allowed: true, origin };
  const host = req.headers.host || '';
  if (host && origin.includes(host)) return { allowed: true, origin };
  const list = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean);
  const matched = list.find(a => origin.startsWith(a));
  return { allowed: !!matched, origin: matched ? origin : '' };
}

const sign = payload => createHmac('sha256', SECRET).update(payload).digest('base64url');

function readToken(token) {
  if (typeof token !== 'string') return null;
  const [seed, issued, sig] = token.split('.');
  if (!seed || !issued || !sig) return null;
  const expected = Buffer.from(sign(`${seed}.${issued}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (Date.now() - Number(issued) > TOKEN_TTL * 1000) return null;
  return { seed: Number(seed) };
}

// Renvoie { value } (vide = anonyme) ou { error }
export function cleanField(raw, field = 'name') {
  const { label, max } = FIELDS[field];
  const value = String(raw || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  if (!value) return { value: '' };
  if (value.length < 2 || value.length > max || !ALLOWED.test(value)) {
    return { error: `${label} : 2 à ${max} caractères (lettres, chiffres, espace, - _ . · & +).` };
  }
  const plain = value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = plain.split(/[ _.'·&+-]+/);
  const squashed = plain.replace(/[ _.'·&+-]+/g, '');
  const blocked = BLOCKED.some(b => {
    const w = b.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return words.includes(w) || (w.length >= 6 && squashed.includes(w.replace(/ /g, '')));
  });
  if (blocked) return { error: `${label} refusé. Choisissez-en un autre ou laissez vide.` };
  return { value };
}

function isOwnerKey(key) {
  if (!OWNER_KEY || typeof key !== 'string') return false;
  const a = Buffer.from(key);
  const b = Buffer.from(OWNER_KEY);
  return a.length === b.length && timingSafeEqual(a, b);
}

const validPlayer = id => typeof id === 'string' && /^[a-z0-9-]{8,40}$/i.test(id);
const clientIp = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();

// Classement des joueurs et des entreprises, record de Thomas, et place du visiteur
async function board(playerId) {
  const known = validPlayer(playerId);
  const [top, mine, companies, ownerId] = await Promise.all([
    store.top(TOP), store.rank(known ? playerId : '-'), store.companies(TOP), store.owner(),
  ]);
  const [myCompany, owner] = await Promise.all([
    mine.you?.company ? store.companyRank(companyKey(mine.you.company)) : null,
    ownerId ? store.rank(ownerId) : null,
  ]);
  return {
    top: top.map(({ id, ...entry }) => ({ ...entry, you: id === playerId, owner: id === ownerId })),
    total: mine.total,
    you: mine.you ? { ...mine.you, owner: playerId === ownerId } : null,
    owner: owner?.you ? { score: owner.you.score, tile: owner.you.tile, you: playerId === ownerId } : null,
    companies: {
      top: companies.map(c => ({ name: c.name, score: c.score, players: c.players, you: c.key === myCompany?.you?.key })),
      total: myCompany?.total ?? (await store.companyRank('-')).total,
      you: myCompany?.you ? { name: myCompany.you.name, rank: myCompany.you.rank, score: myCompany.you.score, players: myCompany.you.players } : null,
    },
  };
}

export default async function handler(req, res) {
  const { allowed, origin } = checkOrigin(req);
  res.setHeader('Access-Control-Allow-Origin', origin || 'null');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (OFFLINE) return res.status(503).json({ error: 'offline' });

  try {
    if (req.method === 'GET') {
      const playerId = new URL(req.url, 'http://x').searchParams.get('player');
      return res.status(200).json(await board(playerId));
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!allowed) return res.status(403).json({ error: 'Forbidden' });
    if (!(await store.hit(clientIp(req), RATE_LIMIT))) return res.status(429).json({ error: 'Trop de requêtes. Réessayez dans une minute.' });

    const body = req.body || {};

    if (body.action === 'start') {
      const seed = randomInt(0, 2 ** 32 - 1);
      const issued = Date.now();
      return res.status(200).json({ seed, token: `${seed}.${issued}.${sign(`${seed}.${issued}`)}` });
    }

    if (body.action === 'submit') {
      const ticket = readToken(body.token);
      if (!ticket) return res.status(400).json({ error: 'Partie expirée. Lancez une nouvelle partie.' });
      if (!validPlayer(body.player)) return res.status(400).json({ error: 'Joueur inconnu.' });
      const name = cleanField(body.name, 'name');
      const company = cleanField(body.company, 'company');
      const error = name.error || company.error;
      if (error) return res.status(400).json({ error });
      const moves = typeof body.moves === 'string' ? body.moves : '';
      if (!moves || moves.length > MAX_MOVES || !/^[UDLR]+$/.test(moves)) return res.status(400).json({ error: 'Partie illisible.' });

      const game = replay(ticket.seed, moves);
      if (!game) return res.status(400).json({ error: 'Partie illisible.' });
      if (!(await store.claim(body.token.split('.').pop(), TOKEN_TTL))) return res.status(409).json({ error: 'Ce score est déjà enregistré.' });

      if (isOwnerKey(body.owner)) await store.setOwner(body.player);
      const saved = await store.save(body.player, { name: name.value, company: company.value, score: game.score, tile: maxTile(game) });
      return res.status(200).json({ score: game.score, ...saved, ...(await board(body.player)) });
    }

    return res.status(400).json({ error: 'Action inconnue.' });
  } catch (err) {
    console.error('[game]', err);
    return res.status(500).json({ error: 'Classement indisponible pour le moment.' });
  }
}
