// Moteur du jeu 2048, sans affichage. Partagé entre le site et le serveur (api/scores.js) :
// une partie est entièrement décrite par sa graine (seed) et la suite des coups ('u', 'd', 'l', 'r').
// Le serveur rejoue donc la partie pour calculer lui-même le score, au lieu de croire le navigateur.

export const SIZE = 4;
export const GOAL = 2048;

// Ce que l'on construit à chaque fusion, du token au design system
export const TILE_NAMES = {
  2: 'Token', 4: 'Icône', 8: 'Bouton', 16: 'Champ', 32: 'Carte', 64: 'Section',
  128: 'Page', 256: 'Parcours', 512: 'Produit', 1024: 'Suite', 2048: 'Design system',
};
export const tileName = value => TILE_NAMES[value] || TILE_NAMES[GOAL];

// Générateur pseudo-aléatoire (mulberry32) : même graine, même partie
function random(rng) {
  const next = (rng + 0x6D2B79F5) | 0;
  let t = Math.imul(next ^ (next >>> 15), 1 | next);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

function spawn(state) {
  const empty = [];
  state.cells.forEach((c, i) => { if (!c) empty.push(i); });
  const [a, r1] = random(state.rng);
  const [b, r2] = random(r1);
  const cells = [...state.cells];
  cells[empty[Math.floor(a * empty.length)]] = { id: state.nextId, value: b < 0.9 ? 2 : 4, isNew: true };
  return { ...state, cells, rng: r2, nextId: state.nextId + 1 };
}

// Les 4 lignes à parcourir, en partant du bord vers lequel on pousse
const LINES = Object.fromEntries(['l', 'r', 'u', 'd'].map(dir => [dir, Array.from({ length: SIZE }, (_, i) =>
  Array.from({ length: SIZE }, (__, j) => {
    const k = dir === 'r' || dir === 'd' ? SIZE - 1 - j : j;
    return dir === 'l' || dir === 'r' ? i * SIZE + k : k * SIZE + i;
  }))]));

function hasMove(cells) {
  return cells.some((c, i) => !c
    || (i % SIZE < SIZE - 1 && cells[i + 1]?.value === c.value)
    || (i + SIZE < cells.length && cells[i + SIZE]?.value === c.value));
}

export const bestTile = state => Math.max(...state.cells.map(c => c?.value || 0));

export function newGame(seed) {
  const empty = { seed, rng: seed | 0, cells: Array(SIZE * SIZE).fill(null), gone: [], score: 0, gain: 0, moves: '', nextId: 1, over: false };
  return spawn(spawn(empty));
}

// Renvoie le même objet si le coup ne déplace rien
export function move(state, dir) {
  const lines = LINES[dir];
  if (!lines || state.over) return state;
  const cells = Array(SIZE * SIZE).fill(null);
  const gone = []; // tuiles absorbées : gardées un tour pour les voir glisser sous la fusion
  let gain = 0;
  let moved = false;
  for (const line of lines) {
    let to = 0;
    let last = null; // dernière tuile posée, encore fusionnable
    for (const from of line) {
      const tile = state.cells[from];
      if (!tile) continue;
      if (last && last.value === tile.value) {
        const at = line[to - 1];
        gone.push({ id: last.id, value: last.value, at }, { id: tile.id, value: tile.value, at });
        cells[at] = { id: state.nextId + gone.length / 2 - 1, value: tile.value * 2, isMerged: true };
        gain += tile.value * 2;
        last = null;
        moved = true;
      } else {
        cells[line[to]] = { id: tile.id, value: tile.value };
        if (line[to] !== from) moved = true;
        last = tile;
        to += 1;
      }
    }
  }
  if (!moved) return state;
  const next = spawn({ ...state, cells, gone, gain, score: state.score + gain, moves: state.moves + dir, nextId: state.nextId + gone.length / 2 });
  return { ...next, over: !hasMove(next.cells) };
}

// Rejoue une partie ; null si un coup est impossible (partie inventée)
export function replay(seed, moves) {
  let state = newGame(seed);
  for (const dir of moves) {
    const next = move(state, dir);
    if (next === state) return null;
    state = next;
  }
  return state;
}
