import { useCallback, useEffect, useState } from 'react';

export const formatScore = n => n.toLocaleString('fr-FR');

// Classement en ligne : status = 'loading' | 'ready' | 'off' (pas de base reliée) | 'error'
export function useScores() {
  const [board, setBoard] = useState({ status: 'loading', top: [], total: 0 });

  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/api/scores', { signal: ctrl.signal })
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('server'))))
      .then(data => setBoard({ status: data.enabled ? 'ready' : 'off', top: data.top, total: data.total }))
      .catch(() => { if (!ctrl.signal.aborted) setBoard({ status: 'error', top: [], total: 0 }); });
    return () => ctrl.abort();
  }, []);

  // Envoie la partie (graine + coups) ; renvoie { score, rank } ou { error, field }
  const publish = useCallback(async payload => {
    try {
      const res = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) return { error: data.error, field: data.field };
      setBoard({ status: 'ready', top: data.top, total: data.total });
      return data;
    } catch {
      return { error: "Le score n'a pas pu être envoyé. Vérifiez votre connexion." };
    }
  }, []);

  return { board, publish };
}
