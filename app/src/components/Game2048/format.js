// Mise en forme des scores du jeu 2048 (Game2048, Leaderboard2048)
export const formatScore = n => Number(n || 0).toLocaleString('fr-FR');
export const ordinal = n => (n === 1 ? '1er' : `${n}e`);
