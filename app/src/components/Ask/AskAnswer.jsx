import MailOutlined from '@mui/icons-material/MailOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import NorthEast from '@mui/icons-material/NorthEast';
import { CONTACT } from '../../data/home';
import { SOURCES, parseAnswer, sourceHref } from './askCore';
import './Ask.css';

// Une réponse de l'IA : texte (**gras**, listes « - »), puis les sources citées en liens,
// le matching complet si l'IA a reconnu une offre, et toujours une sortie humaine (« Écrire à Thomas »).
function inline(t) {
  return t.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part));
}

function Body({ text }) {
  return text.split(/\n{2,}/).map((block, i) => {
    const lines = block.split('\n');
    if (lines.every(l => /^\s*[-•]\s/.test(l))) {
      return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-•]\s/, ''))}</li>)}</ul>;
    }
    return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{/^\s*[-•]\s/.test(l) ? '• ' : ''}{inline(l.replace(/^\s*[-•]\s/, ''))}</span>)}</p>;
  });
}

export default function AskAnswer({ text, done, home = '/', onNavigate, onMatching }) {
  const { body, sources, matching } = parseAnswer(text);
  const go = href => e => { if (onNavigate && !href.startsWith('http')) { e.preventDefault(); onNavigate(href); } };
  return (
    <div className="ask-answer">
      {body ? <Body text={body} /> : <p className="ask-typing">Recherche dans le parcours de Thomas…</p>}
      {done && (
        <div className="ask-actions">
          {sources.map(id => {
            const href = sourceHref(id, home);
            return <a key={id} className="ask-source" href={href} onClick={go(href)}>{SOURCES[id]} <NorthEast sx={{ fontSize: 13 }} /></a>;
          })}
          {matching && onMatching && (
            <button type="button" className="ask-btn is-primary" onClick={onMatching}><AutoAwesomeOutlined sx={{ fontSize: 15 }} />Lancer l'analyse complète</button>
          )}
          <a className="ask-btn" href={CONTACT.mailto} target="_blank" rel="noopener noreferrer"><MailOutlined sx={{ fontSize: 15 }} />Écrire à Thomas</a>
        </div>
      )}
    </div>
  );
}

// Solution de repli : l'IA ne répond pas (lente, en panne) ; on propose le contenu et le contact
export function AskFallback({ reason, home = '/', onNavigate }) {
  const go = href => e => { if (onNavigate) { e.preventDefault(); onNavigate(href); } };
  return (
    <div className="ask-answer ask-fallback">
      <p>{reason === 'timeout' ? "L'IA met trop de temps à répondre." : "L'IA ne répond pas pour l'instant."} Voici où trouver la réponse :</p>
      <div className="ask-actions">
        {['weborama', 'pepyte', 'a-propos'].map(id => {
          const href = sourceHref(id, home);
          return <a key={id} className="ask-source" href={href} onClick={go(href)}>{SOURCES[id]} <NorthEast sx={{ fontSize: 13 }} /></a>;
        })}
        <a className="ask-btn" href={CONTACT.mailto} target="_blank" rel="noopener noreferrer"><MailOutlined sx={{ fontSize: 15 }} />Écrire à Thomas</a>
      </div>
    </div>
  );
}
