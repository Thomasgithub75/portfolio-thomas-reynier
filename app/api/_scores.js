// Stockage du classement 2048.
// En ligne : base Redis Upstash (ajoutée depuis Vercel > Storage, qui pose KV_REST_API_URL et KV_REST_API_TOKEN).
// En local sans ces variables : une mémoire qui se vide au redémarrage du serveur.

const URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const SCORES = '2048:scores';
const COMPANIES = '2048:companies'; // meilleur score de chaque entreprise
const COMPANY_NAMES = '2048:company-names'; // clé → nom affiché (la première orthographe reçue)
const OWNER = '2048:owner'; // joueur de Thomas, pour afficher « le record de Thomas »
const player = id => `2048:player:${id}`;
const companyPlayers = key => `2048:company-players:${key}`;

// « Back Market », « back-market » et « BACK MARKET » comptent pour la même entreprise
export const companyKey = name => String(name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

export const hasStore = Boolean(URL && TOKEN);

async function redis(commands) {
  const res = await fetch(`${URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  const out = await res.json();
  const failed = out.find(r => r.error);
  if (failed) throw new Error(failed.error);
  return out.map(r => r.result);
}

const toEntry = (id, score, fields) => ({
  id,
  score: Number(score),
  name: fields?.name || '',
  company: fields?.company || '',
  tile: Number(fields?.tile) || 0,
  at: fields?.at || null,
});

const redisStore = {
  // Un jeton de partie ne sert qu'une fois
  async claim(key, ttl) {
    const [ok] = await redis([['SET', `2048:used:${key}`, '1', 'NX', 'EX', String(ttl)]]);
    return ok === 'OK';
  },
  async hit(ip, limit) {
    const key = `2048:rl:${ip}:${Math.floor(Date.now() / 60000)}`;
    const [count] = await redis([['INCR', key], ['EXPIRE', key, '60']]);
    return count <= limit;
  },
  async save(id, { name, company, score, tile }) {
    const key = companyKey(company);
    const [before, companyBefore] = await redis([['ZSCORE', SCORES, id], ['ZSCORE', COMPANIES, key || '-']]);
    const best = before === null || score > Number(before);
    const commands = [['HSET', player(id), 'name', name, 'company', company]];
    if (best) {
      commands.push(['ZADD', SCORES, String(score), id]);
      commands.push(['HSET', player(id), 'tile', String(tile), 'at', new Date().toISOString()]);
    }
    if (key) {
      commands.push(['HSETNX', COMPANY_NAMES, key, company], ['SADD', companyPlayers(key), id]);
      if (companyBefore === null || score > Number(companyBefore)) commands.push(['ZADD', COMPANIES, String(score), key]);
    }
    await redis(commands);
    return { best, previous: before === null ? null : Number(before) };
  },
  async companies(n) {
    const [flat] = await redis([['ZREVRANGE', COMPANIES, '0', String(n - 1), 'WITHSCORES']]);
    const pairs = [];
    for (let i = 0; i < flat.length; i += 2) pairs.push([flat[i], Number(flat[i + 1])]);
    if (!pairs.length) return [];
    const [names, ...counts] = await redis([['HMGET', COMPANY_NAMES, ...pairs.map(([k]) => k)], ...pairs.map(([k]) => ['SCARD', companyPlayers(k)])]);
    return pairs.map(([key, score], i) => ({ key, name: names[i] || key, score, players: Number(counts[i]) || 0 }));
  },
  async companyRank(key) {
    const [rank, score, total, name, players] = await redis([
      ['ZREVRANK', COMPANIES, key || '-'], ['ZSCORE', COMPANIES, key || '-'], ['ZCARD', COMPANIES],
      ['HGET', COMPANY_NAMES, key || '-'], ['SCARD', companyPlayers(key || '-')],
    ]);
    return {
      total: Number(total),
      you: rank === null ? null : { key, rank: rank + 1, score: Number(score), name: name || key, players: Number(players) || 0 },
    };
  },
  async owner() {
    const [id] = await redis([['GET', OWNER]]);
    return id || null;
  },
  async setOwner(id) {
    await redis([['SET', OWNER, id]]);
  },
  async top(n) {
    const [flat] = await redis([['ZREVRANGE', SCORES, '0', String(n - 1), 'WITHSCORES']]);
    const pairs = [];
    for (let i = 0; i < flat.length; i += 2) pairs.push([flat[i], flat[i + 1]]);
    if (!pairs.length) return [];
    const details = await redis(pairs.map(([id]) => ['HGETALL', player(id)]));
    return pairs.map(([id, score], i) => {
      const list = details[i] || [];
      const fields = {};
      for (let k = 0; k < list.length; k += 2) fields[list[k]] = list[k + 1];
      return toEntry(id, score, fields);
    });
  },
  async rank(id) {
    const [rank, score, total, fields] = await redis([
      ['ZREVRANK', SCORES, id], ['ZSCORE', SCORES, id], ['ZCARD', SCORES], ['HMGET', player(id), 'name', 'tile', 'company'],
    ]);
    return {
      total: Number(total),
      you: rank === null ? null : { rank: rank + 1, score: Number(score), name: fields?.[0] || '', company: fields?.[2] || '', tile: Number(fields?.[1]) || 0 },
    };
  },
};

// Mémoire locale (développement)
const memory = { scores: new Map(), players: new Map(), used: new Set(), hits: new Map(), companies: new Map(), owner: null };
const sorted = () => [...memory.scores.entries()].sort((a, b) => b[1] - a[1]);
const sortedCompanies = () => [...memory.companies.entries()].sort((a, b) => b[1].score - a[1].score);
const companyEntry = ([key, c]) => ({ key, name: c.name, score: c.score, players: c.players.size });

const memoryStore = {
  async claim(key) {
    if (memory.used.has(key)) return false;
    memory.used.add(key);
    return true;
  },
  async hit(ip, limit) {
    const key = `${ip}:${Math.floor(Date.now() / 60000)}`;
    memory.hits.set(key, (memory.hits.get(key) || 0) + 1);
    return memory.hits.get(key) <= limit;
  },
  async save(id, { name, company, score, tile }) {
    const before = memory.scores.has(id) ? memory.scores.get(id) : null;
    const best = before === null || score > before;
    const fields = { ...(memory.players.get(id) || {}), name, company };
    if (best) {
      memory.scores.set(id, score);
      Object.assign(fields, { tile, at: new Date().toISOString() });
    }
    memory.players.set(id, fields);
    const key = companyKey(company);
    if (key) {
      const c = memory.companies.get(key) || { name: company, score: 0, players: new Set() };
      c.score = Math.max(c.score, score);
      c.players.add(id);
      memory.companies.set(key, c);
    }
    return { best, previous: before };
  },
  async companies(n) {
    return sortedCompanies().slice(0, n).map(companyEntry);
  },
  async companyRank(key) {
    const list = sortedCompanies();
    const index = list.findIndex(([k]) => k === key);
    return { total: list.length, you: index < 0 ? null : { ...companyEntry(list[index]), rank: index + 1 } };
  },
  async owner() {
    return memory.owner;
  },
  async setOwner(id) {
    memory.owner = id;
  },
  async top(n) {
    return sorted().slice(0, n).map(([id, score]) => toEntry(id, score, memory.players.get(id)));
  },
  async rank(id) {
    const list = sorted();
    const index = list.findIndex(([pid]) => pid === id);
    const fields = memory.players.get(id) || {};
    return {
      total: list.length,
      you: index < 0 ? null : { rank: index + 1, score: list[index][1], name: fields.name || '', company: fields.company || '', tile: fields.tile || 0 },
    };
  },
};

export const store = hasStore ? redisStore : memoryStore;
