import { useEffect, useMemo, useRef, useState } from 'react';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import KeyboardReturn from '@mui/icons-material/KeyboardReturn';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import AddOutlined from '@mui/icons-material/AddOutlined';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import ArrowForward from '@mui/icons-material/ArrowForward';
import Logo from '../Logo/Logo';
import { readOffer } from '../DropOffer/readOffer';
import { showToast } from '../Toast/toast';
import AskAnswer, { AskFallback } from '../Ask/AskAnswer';
import { streamAnswer } from '../Ask/askCore';
import './Spotlight.css';

// Recherche centrale (façon barre d'adresse du navigateur), partagée par les trois versions.
// S'ouvre au clic sur le champ d'accueil, sur « Rechercher » et avec ⌘K ; flotte au centre, au-dessus de la page floutée.
// - groups(query) : [{ title, items: [{ id, label, icon (élément), hint, run | ask }] }]
// - Une entrée « ask » pose la question à l'IA : dans la fenêtre même (inlineAsk, versions A et C)
//   ou via onAsk (version B, qui a sa page de conversation).
// ↑ ↓ pour choisir, Entrée pour valider, Échap pour fermer.
// Accueil de la fenêtre (proposition « A + C », inspirée de Dia, 2026-12-23) : le champ d'abord, une accroche pour les recruteurs,
// « Joindre une offre », des pastilles qui changent selon la page (context) et 4 raccourcis en stickers (stickers).
// La liste filtrée n'apparaît que quand on tape.

export default function Spotlight({ open, onClose, groups, placeholder, inlineAsk = false, onAsk, home = '/', onNavigate, onMatching, autoAsk = '', onAutoAsk, context = { label: null, pills: [] }, stickers = [] }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [thread, setThread] = useState([]);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [offerMode, setOfferMode] = useState(false);
  const [reading, setReading] = useState(false);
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
  const typing = query.trim().length > 0;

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


  const reset = () => { setQuery(''); setActive(0); setThread([]); setFailure(''); setBusy(false); setOfferMode(false); };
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
  // Pastille ou sticker : une question pour l'IA, un lien, ou une action
  const runShortcut = s => {
    if (s.ask) ask(s.ask);
    else if (s.href) { close(); onNavigate?.(s.href); }
    else if (s.run) { close(); s.run(); }
  };
  // « Joindre une offre » : même lecture que le dépôt de fichier sur la page (PDF, .txt, .md)
  const onFile = async e => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    try { ask(await readOffer({ files: [file], getData: () => '' })); }
    catch { showToast("Fichier illisible : essayez un PDF ou collez le texte de l'offre."); }
    finally { setReading(false); }
  };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (answering) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(query); }
      return;
    }
    // Champ vide : la liste est cachée (accueil de la fenêtre), Entrée et les flèches n'ont rien à choisir
    if (!typing) { if (e.key === 'Enter' && !e.shiftKey) e.preventDefault(); return; }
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
        {!answering && !failure && !typing && (
          <div className="spot-hero">
            <Logo size={40} className="spot-logo" />
            {context.label && <p className="spot-ctx"><span className="spot-ctx-sq" />Vous lisez · {context.label}</p>}
          </div>
        )}
        <div className="spot-box">
          <div className="spot-field">
            {answering
              ? <button type="button" className="spot-back" onClick={reset} aria-label="Nouvelle recherche"><ArrowBack sx={{ fontSize: 20 }} /></button>
              : <SearchOutlined sx={{ fontSize: 22 }} />}
            <textarea
              ref={inputRef}
              rows={1}
              value={query}
              placeholder={answering ? 'Posez une autre question…' : offerMode ? "Collez ici le texte de l'offre, puis Entrée…" : (context.placeholder || placeholder)}
              aria-label={answering ? 'Posez une autre question' : placeholder}
              aria-controls={answering || !typing ? undefined : 'spot-list'}
              aria-activedescendant={!answering && typing && flat[active] ? `spot-${active}` : undefined}
              disabled={busy}
              onChange={e => { setQuery(e.target.value); setActive(0); }}
              onKeyDown={onKey}
            />
          </div>
          {!answering && !failure && !typing && (
            <button type="button" className="spot-hook" onClick={() => { setOfferMode(true); inputRef.current?.focus(); }}>
              <AutoAwesome sx={{ fontSize: 16 }} />
              <span><strong>Vous recrutez ?</strong> Collez votre offre : je vous montre en 10 s ce qui correspond.</span>
            </button>
          )}
          <div className="spot-bar">
            <label className={`spot-attach${reading ? ' is-busy' : ''}`}>
              <AddOutlined sx={{ fontSize: 16 }} />{reading ? 'Lecture…' : 'Joindre une offre (PDF)'}
              <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" onChange={onFile} disabled={busy || reading} />
            </label>
            <span className="spot-bar-end">
              <kbd>Échap</kbd>
              <button type="button" className="spot-send" aria-label="Envoyer" disabled={!typing || busy} onClick={() => ask(query)}>
                <ArrowUpward sx={{ fontSize: 18 }} />
              </button>
            </span>
          </div>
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
        ) : typing ? (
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
        ) : (
          <div className="spot-home">
            {context.pills.length > 0 && (
              <div className="spot-pills" aria-label="Suggestions">
                {context.pills.map((p, i) => (
                  <button key={p.label} type="button" className={`spot-pill${i === 0 ? ' is-first' : ''}`} onClick={() => runShortcut(p)}>
                    {p.ask && i === 0 && <AutoAwesome sx={{ fontSize: 14 }} />}
                    {p.label}
                    {p.href && <ArrowForward sx={{ fontSize: 14 }} />}
                  </button>
                ))}
              </div>
            )}
            {stickers.length > 0 && (
              <div className="spot-stickers">
                {stickers.map((st, i) => (
                  <button key={st.id} type="button" className="spot-sticker" onClick={() => runShortcut(st)}>
                    <span className={`spot-stk spot-stk-${i % 4}${st.dark ? ' is-dark' : ''}`}>
                      {st.icon}
                      {st.tag && <span className="spot-stk-tag">{st.tag}</span>}
                    </span>
                    <span className="spot-stk-label">{st.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
