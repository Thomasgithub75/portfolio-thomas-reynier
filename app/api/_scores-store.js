// Stockage du classement du jeu : base Redis (Upstash) reliée au projet Vercel.
// Les variables sont ajoutées par Vercel quand on relie la base (deux noms possibles selon l'intégration).
import process from 'node:process';

const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

// Les aperçus Vercel ont leur propre classement : un essai n'arrive jamais sur le site public
const key = name => `jeu2048:${process.env.VERCEL_ENV || 'local'}:${name}`;

async function redis(...commands) {
  const res = await fetch(`${url()}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  const out = await res.json();
  const failed = out.find(r => r.error);
  if (failed) throw new Error(failed.error);
  return out.map(r => r.result);
}

const redisStore = {
  async top(count) {
    const [flat, total] = await redis(['ZRANGE', key('scores'), 0, count - 1, 'REV', 'WITHSCORES'], ['ZCARD', key('scores')]);
    const ids = flat.filter((_, i) => i % 2 === 0);
    if (!ids.length) return { top: [], total };
    const [players] = await redis(['HMGET', key('joueurs'), ...ids]);
    return { top: ids.map((id, i) => ({ ...JSON.parse(players[i] || '{}'), score: Number(flat[i * 2 + 1]) })), total };
  },
  // GT : on garde le meilleur score de chaque joueur
  async save(id, player, score) {
    const [, , rank] = await redis(
      ['HSET', key('joueurs'), id, JSON.stringify(player)],
      ['ZADD', key('scores'), 'GT', score, id],
      ['ZREVRANK', key('scores'), id],
    );
    return rank + 1;
  },
  async hits(visitor) {
    const [count] = await redis(['INCR', key(`limite:${visitor}`)], ['EXPIRE', key(`limite:${visitor}`), 3600, 'NX']);
    return count;
  },
};

// En local, sans base : classement en mémoire, vidé à l'arrêt du serveur
const memory = new Map();
const sorted = () => [...memory.values()].sort((a, b) => b.score - a.score);
const memoryStore = {
  async top(count) { return { top: sorted().slice(0, count).map(({ name, company, score }) => ({ name, company, score })), total: memory.size }; },
  async save(id, player, score) {
    memory.set(id, { ...player, id, score: Math.max(score, memory.get(id)?.score || 0) });
    return sorted().findIndex(p => p.id === id) + 1;
  },
  async hits() { return 1; },
};

// null : en ligne mais aucune base reliée (le classement est alors masqué)
export function getStore() {
  if (url() && token()) return redisStore;
  return process.env.VERCEL ? null : memoryStore;
}
