// Filtre accent-insensible de la recherche centrale (Spotlight)
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function matches(label, query) {
  return !query.trim() || norm(label).includes(norm(query.trim()));
}
