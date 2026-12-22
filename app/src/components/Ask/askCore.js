// Noyau de l'IA « sur Thomas », partagé par les trois versions (A, B, C).
// - streamAnswer : appelle /api/ask-thomas en flux ; abandonne si rien n'arrive en 8 s (solution de repli).
// - parseAnswer : sépare le texte, les sources citées ([SOURCES: …]) et la proposition de matching ([MATCHING]).
// - sourceHref : où mène chaque source, selon la version (squelette B ou site A / C).

export const SOURCES = {
  weborama: 'Étude Weborama',
  pepyte: 'Étude Pepyte',
  'a-propos': 'À propos',
  expertises: 'Expertises',
  recommandations: 'Recommandations',
  matching: "Matching d'offre",
};

const SITE_HREF = {
  weborama: '/case/weborama',
  pepyte: '/case/pepyte',
  'a-propos': '/a-propos',
  expertises: '#competences',
  recommandations: '#recommandations',
  matching: '/fonctionnalite-ia',
};

// home : '/' (A), '/proposition-3' (C) ou '/proposition' (B, routes du squelette)
export function sourceHref(id, home = '/') {
  if (home === '/proposition') return `/proposition/${id}`;
  const h = SITE_HREF[id];
  return h.startsWith('#') ? `${home === '/' ? '/' : home}${h}` : h;
}

export function parseAnswer(text) {
  const sourcesMatch = text.match(/\[SOURCES:\s*([^\]]*)\]/i);
  const sources = sourcesMatch
    ? sourcesMatch[1].split(',').map(s => s.trim().toLowerCase()).filter(id => SOURCES[id])
    : [];
  const matching = text.includes('[MATCHING]');
  // Pendant le flux, un marqueur peut être à moitié écrit : on coupe à partir de « [ » final
  const body = text
    .replace(/\[SOURCES:[^\]]*\]?/gi, '')
    .replace('[MATCHING]', '')
    .replace(/\[[A-Z]*$/, '')
    .trim();
  return { body, sources: [...new Set(sources)], matching };
}

export async function streamAnswer(messages, onText, { timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  let received = false;
  const timer = setTimeout(() => { if (!received) controller.abort(); }, timeoutMs);
  try {
    const res = await fetch('/api/ask-thomas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) throw new Error('server');
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop();
      for (const ev of events) {
        const data = ev.replace(/^data: /, '');
        if (data === '[DONE]') return;
        let json;
        try { json = JSON.parse(data); } catch { continue; }
        if (json.error) throw new Error('server');
        if (json.text) { received = true; onText(json.text); }
      }
    }
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('timeout', { cause: e });
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
