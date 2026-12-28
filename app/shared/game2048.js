// Logique du jeu 2048, partagée par la page (src/components/Game2048) et l'API du classement (api/game.js).
// Le hasard vient d'une graine donnée par le serveur : à partir de la graine et de la suite des coups,
// le serveur rejoue la partie et recalcule le score. Un score envoyé à la main ne passe donc pas.

export const SIZE = 4;
export const DIRS = ['U', 'D', 'L', 'R'];
export const MAX_MOVES = 50000;

// Générateur pseudo-aléatoire déterministe (mulberry32)
function nextRandom(state) {
  let t = (state + 0x6d2b79f5) >>> 0;
  let r = Math.imul(t ^ (t >>> 15), t | 1);
  r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
  return { value: ((r ^ (r >>> 14)) >>> 0) / 4294967296, state: t };
}

// Une tuile apparaît sur une case vide : 2 (90 %) ou 4 (10 %)
function spawn(game) {
  const empty = [];
  game.board.forEach((v, i) => { if (!v) empty.push(i); });
  if (!empty.length) return game;
  const a = nextRandom(game.rng);
  const b = nextRandom(a.state);
  const board = game.board.slice();
  const index = empty[Math.floor(a.value * empty.length)];
  board[index] = b.value < 0.9 ? 2 : 4;
  return { ...game, board, rng: b.state, spawned: index };
}

export function newGame(seed) {
  let game = { board: Array(SIZE * SIZE).fill(0), score: 0, moves: '', rng: seed >>> 0, spawned: null };
  game = spawn(game);
  const first = game.spawned;
  game = spawn(game);
  return { ...game, born: [first, game.spawned] };
}

// Indices des cases d'une ligne, dans le sens du glissement (la première case est celle vers laquelle on pousse)
function lines(dir) {
  const out = [];
  for (let a = 0; a < SIZE; a++) {
    const line = [];
    for (let b = 0; b < SIZE; b++) {
      if (dir === 'L') line.push(a * SIZE + b);
      if (dir === 'R') line.push(a * SIZE + (SIZE - 1 - b));
      if (dir === 'U') line.push(b * SIZE + a);
      if (dir === 'D') line.push((SIZE - 1 - b) * SIZE + a);
    }
    out.push(line);
  }
  return out;
}

// Joue un coup. Renvoie null si le coup ne change rien (il n'est alors pas compté).
// Pour l'animation : `moved` donne le trajet [case de départ, case d'arrivée] de chaque tuile,
// `merged` les cases où deux tuiles viennent de fusionner, `born` la case de la nouvelle tuile.
export function move(game, dir) {
  if (!DIRS.includes(dir)) return null;
  const board = game.board.slice();
  let gained = 0;
  let changed = false;
  const merged = [];
  const moved = [];
  for (const line of lines(dir)) {
    const tiles = line.filter(i => board[i]).map(i => ({ from: i, value: board[i] }));
    const result = [];
    for (let k = 0; k < tiles.length; k++) {
      const to = line[result.length];
      if (tiles[k + 1] && tiles[k].value === tiles[k + 1].value) {
        result.push(tiles[k].value * 2);
        gained += tiles[k].value * 2;
        merged.push(to);
        moved.push([tiles[k].from, to], [tiles[k + 1].from, to]);
        k++;
      } else {
        result.push(tiles[k].value);
        moved.push([tiles[k].from, to]);
      }
    }
    line.forEach((cell, k) => {
      const v = result[k] || 0;
      if (board[cell] !== v) changed = true;
      board[cell] = v;
    });
  }
  if (!changed) return null;
  const next = spawn({ ...game, board, score: game.score + gained, moves: game.moves + dir });
  return { ...next, merged, moved, born: [next.spawned] };
}

export function canMove(game) {
  return DIRS.some(d => move(game, d) !== null);
}

export function maxTile(game) {
  return Math.max(...game.board);
}

// Rejoue une partie complète (côté serveur). Renvoie null si un coup est impossible.
export function replay(seed, moves) {
  let game = newGame(seed);
  for (const dir of moves) {
    const next = move(game, dir);
    if (!next) return null;
    game = next;
  }
  return game;
}
