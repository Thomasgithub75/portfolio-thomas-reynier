import { useEffect, useMemo, useRef, useState } from 'react';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import KeyboardReturn from '@mui/icons-material/KeyboardReturn';
import ArrowBack from '@mui/icons-material/ArrowBack';
import AskAnswer, { AskFallback } from '../Ask/AskAnswer';
import { streamAnswer } from '../Ask/askCore';
import './Spotlight.css';

// Recherche centrale (façon barre d'adresse du navigateur), partagée par les trois versions.
// S'ouvre au clic sur le champ d'accueil, sur « Rechercher » et avec ⌘K ; flotte au centre, au-dessus de la page floutée.
// - groups(query) : [{ title, items: [{ id, label, icon (élément), hint, run | ask }] }]
// - Une entrée « ask » pose la question à l'IA : dans la fenêtre même (inlineAsk, versions A et C)
//   ou via onAsk (version B, qui a sa page de conversation).
// ↑ ↓ pour choisir, Entrée pour valider, Échap pour fermer.

export default function Spotlight({ open, onClose, groups, placeholder, inlineAsk = false, onAsk, home = '/', onNavigate, onMatching, autoAsk = '', onAutoAsk }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [thread, setThread] = useState([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const closeRef = useRef(null);

  const visible = useMemo(() => {
    let rank = 0;
    return groups(query)
      .map(g => ({ ...g, items: g.items.filter(Boolean).map(item => ({ ...item, rank: rank++ })) }))
      .filter(g => g.items.length);
  }, [groups, query]);
  const flat = useMemo(() => visible.flatMap(g => g.items), [visible]);
  const answering = thread.length > 0;

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open, answering]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [thread]);
  // Le champ est désactivé pendant la réponse : le curseur y revient dès qu'elle est finie
  useEffect(() => {
    if (open && !busy) inputRef.current?.focus();
  }, [open, busy]);
  useEffect(() => {
    if (!open) return undefined;
    const onEsc = e => { if (e.key === 'Escape') closeRef.current?.(); };
    document.addEventListener('keydown', onEsc);
    return () => document.removeEventListener('keydown', onEsc);
  }, [open]);


  const reset = () => { setQuery(''); setActive(0); setThread([]); setFailure(''); setBusy(false); };
  const close = () => { onClose(); reset(); };
  useEffect(() => { closeRef.current = close; });

  const ask = async text => {
    const q = text.trim();
    if (!q || busy) return;
    if (!inlineAsk) { close(); onAsk?.(q); return; }
    const history = [...thread.filter(m => m.content), { role: 'user', content: q }];
    setThread([...history, { role: 'assistant', content: '', done: false }]);
    setQuery('');
    setBusy(true);
    setFailure('');
    try {
      await streamAnswer(history, chunk => setThread(t => {
        const next = [...t];
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, content: last.content + chunk };
        return next;
      }));
      setThread(t => { const next = [...t]; next[next.length - 1] = { ...next[next.length - 1], done: true }; return next; });
    } catch (e) {
      setFailure(e.message === 'timeout' ? 'timeout' : 'server');
      setThread(t => t.slice(0, -1));
    } finally {
      setBusy(false);
    }
  };

  // Question posée de l'extérieur (ex. suggestion du hero) : la fenêtre s'ouvre et l'IA répond aussitôt
  useEffect(() => {
    if (!open || !autoAsk) return undefined;
    const t = setTimeout(() => { onAutoAsk?.(); ask(autoAsk); }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, autoAsk]);

  const run = item => {
    if (!item) return;
    if (item.ask) { ask(item.ask); return; }
    close();
    item.run();
  };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (answering) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(query); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(flat.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run(flat[active]); }
  };
  const navigateTo = href => { close(); onNavigate?.(href); };
  const lastQuestion = [...thread].reverse().find(m => m.role === 'user')?.content || '';

  if (!open) return null;

  return (
    <div className="spot" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="spot-panel" role="dialog" aria-modal="true" aria-label="Rechercher ou poser une question">
        <div className="spot-field">
          {answering
            ? <button type="button" className="spot-back" onClick={reset} aria-label="Nouvelle recherche"><ArrowBack sx={{ fontSize: 20 }} /></button>
            : <SearchOutlined sx={{ fontSize: 22 }} />}
          <textarea
            ref={inputRef}
            rows={1}
            value={query}
            placeholder={answering ? 'Posez une autre question…' : placeholder}
            aria-label={answering ? 'Posez une autre question' : placeholder}
            aria-controls={answering ? undefined : 'spot-list'}
            aria-activedescendant={!answering && flat[active] ? `spot-${active}` : undefined}
            disabled={busy}
            onChange={e => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={onKey}
          />
          <kbd>Échap</kbd>
        </div>

        {answering || failure ? (
          <div className="spot-thread" aria-live="polite">
            {thread.map((m, i) => (m.role === 'user'
              ? <p key={i} className="spot-q">{m.content.length > 300 ? m.content.slice(0, 300) + '…' : m.content}</p>
              : <AskAnswer key={i} text={m.content} done={m.done} home={home} onNavigate={navigateTo}
                  onMatching={onMatching ? () => { close(); onMatching(lastQuestion); } : undefined} />))}
            {failure && <AskFallback reason={failure} home={home} onNavigate={navigateTo} />}
            <div ref={endRef} />
          </div>
        ) : (
          <div className="spot-list" id="spot-list" role="listbox">
            {visible.map(group => (
              <div key={group.title} className="spot-group" role="group" aria-label={group.title}>
                <p className="spot-title">{group.title}</p>
                {group.items.map(item => {
                  const i = item.rank;
                  return (
                    <div key={item.id} id={`spot-${i}`} role="option" aria-selected={i === active}
                      className={`spot-item${i === active ? ' is-active' : ''}`}
                      onMouseEnter={() => setActive(i)}
                      onMouseDown={e => { e.preventDefault(); run(item); }}>
                      {item.icon && <span className="spot-icon">{item.icon}</span>}
                      <span className="spot-label">{item.label}</span>
                      <span className="spot-hint">{i === active ? <>{item.hint || 'Ouvrir'} <KeyboardReturn sx={{ fontSize: 14 }} /></> : null}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
