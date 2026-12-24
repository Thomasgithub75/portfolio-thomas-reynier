import { useEffect, useRef, useState } from 'react';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import './AskSelection.css';

// Sélectionner, puis « Demander à Thomas » (idée du 2026-11-29). Dans le contenu d'une page (#contenu),
// une phrase surlignée fait apparaître une bulle en verre au-dessus d'elle ; un clic pose la question à l'IA.
// Rien dans les champs de saisie, ni pour une sélection trop courte (un mot) ou trop longue.

const MIN = 12;
const MAX = 500;

function readSelection() {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const text = sel.toString().replace(/\s+/g, ' ').trim();
  if (text.length < MIN || text.length > MAX) return null;
  const node = sel.anchorNode?.nodeType === 1 ? sel.anchorNode : sel.anchorNode?.parentElement;
  if (!node?.closest('#contenu') || node.closest('input, textarea, [contenteditable="true"], .spot')) return null;
  const rect = sel.getRangeAt(0).getBoundingClientRect();
  if (!rect.width && !rect.height) return null;
  return { text, x: rect.left + rect.width / 2, y: rect.top };
}

export default function AskSelection({ onAsk }) {
  const [pick, setPick] = useState(null);
  const askRef = useRef(onAsk);
  useEffect(() => { askRef.current = onAsk; });

  useEffect(() => {
    let t;
    const update = () => { clearTimeout(t); t = setTimeout(() => setPick(readSelection()), 120); };
    const hide = () => setPick(null);
    document.addEventListener('selectionchange', update);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('resize', hide);
    return () => {
      clearTimeout(t);
      document.removeEventListener('selectionchange', update);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('resize', hide);
    };
  }, []);

  if (!pick) return null;
  const top = Math.max(12, pick.y - 52);
  const left = Math.min(Math.max(pick.x, 120), window.innerWidth - 120);
  const ask = () => {
    const quote = pick.text.length > 280 ? pick.text.slice(0, 280) + '…' : pick.text;
    setPick(null);
    window.getSelection()?.removeAllRanges();
    askRef.current?.(`Peux-tu m'en dire plus sur ce passage : « ${quote} » ?`);
  };
  return (
    <button type="button" className="d-ask-sel" data-ds="AskSelection" style={{ top, left }}
      onMouseDown={e => e.preventDefault()} onClick={ask}>
      <AutoAwesomeOutlined sx={{ fontSize: 16 }} />
      Demander à Thomas
    </button>
  );
}
