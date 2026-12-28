import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import InsightsOutlined from '@mui/icons-material/InsightsOutlined';
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import WorkspacePremiumOutlined from '@mui/icons-material/WorkspacePremiumOutlined';
import FormatQuoteOutlined from '@mui/icons-material/FormatQuoteOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import WidgetsOutlined from '@mui/icons-material/WidgetsOutlined';
import LinkedIn from '@mui/icons-material/LinkedIn';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import Spotlight from './Spotlight';
import DropOffer from '../DropOffer/DropOffer';
import AskSelection from '../AskSelection/AskSelection';
import { copyText } from '../Toast/toast';
import { SiteContext } from './SiteContext';
import { matches } from './match';
import { SUGGESTIONS } from './suggestions';
import { spotContext } from './context';
import { CONTACT, PROJECTS } from '../../data/home';
import { showAbout } from '../../utils/env';
import { trackEvent } from '../../utils/analytics';

// Recherche centrale du site (versions A et C), ouverte par ⌘K, « Rechercher » et le champ d'accueil de C.
// L'IA répond dans la fenêtre même. La version B (/proposition) garde sa propre recherche.

const VARIANT_KEY = 'home-variant';

function readVariant() {
  try { return sessionStorage.getItem(VARIANT_KEY) === 'c' ? 'c' : 'a'; } catch { return 'a'; }
}

export default function SiteSpotlight({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isB = location.pathname === '/proposition' || location.pathname.startsWith('/proposition/');
  const isC = location.pathname.startsWith('/proposition-3');
  const isA = location.pathname === '/';

  // La version visitée (A ou C) reste la référence quand on ouvre une étude, pour revenir au bon accueil
  const [variant, setVariant] = useState(readVariant);
  useEffect(() => {
    const next = isC ? 'c' : isA ? 'a' : null;
    if (!next) return;
    try { sessionStorage.setItem(VARIANT_KEY, next); } catch { /* stockage indisponible */ }
    const t = setTimeout(() => setVariant(next), 0);
    return () => clearTimeout(t);
  }, [isA, isC]);
  const home = variant === 'c' ? '/proposition-3' : '/';

  const openSpotlight = useCallback(() => setOpen(true), []);
  const [autoAsk, setAutoAsk] = useState('');
  const askAI = useCallback(q => { setAutoAsk(q); setOpen(true); }, []);
  useEffect(() => {
    if (isB) return undefined;
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(o => !o); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isB]);

  // Navigation depuis la recherche : une ancre de l'accueil défile si l'on y est déjà
  const go = useCallback(href => {
    const [path, hash] = href.split('#');
    const target = path || home;
    if (hash && location.pathname === target) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
    else navigate(href);
  }, [home, location.pathname, navigate]);

  const groups = useCallback(query => {
    const q = query.trim();
    const icon = Icon => <Icon sx={{ fontSize: 18 }} />;
    const pages = [
      { id: 'home', label: 'Accueil', icon: icon(HomeOutlined), run: () => go(home) },
      ...PROJECTS.map(p => ({ id: p.href, label: `Étude de cas · ${p.name}`, icon: <img src={p.logo} alt="" />, run: () => go(p.href) })),
      showAbout && { id: 'about', label: 'À propos', icon: icon(PersonOutlined), run: () => go('/a-propos') },
      { id: 'exp', label: 'Expertises', icon: icon(WorkspacePremiumOutlined), run: () => go(`${home}#competences`) },
      { id: 'reco', label: 'Recommandations', icon: icon(FormatQuoteOutlined), run: () => go(`${home}#recommandations`) },
    ].filter(it => it && matches(it.label, q));
    const tools = [
      { id: 'match', label: "Matcher une offre d'emploi", icon: icon(InsightsOutlined), run: () => go('/fonctionnalite-ia') },
      { id: '2048', label: 'Jouer à 2048', icon: icon(SportsEsportsOutlined), run: () => { trackEvent.gameOpen('search'); go('/2048'); } },
    ].filter(it => matches(it.label, q));
    const contact = [
      { id: 'mail', label: 'Me contacter par e-mail', icon: icon(MailOutlined), hint: 'Écrire', run: () => { window.location.href = CONTACT.mailto; } },
      { id: 'copy', label: "Copier l'adresse e-mail", icon: icon(ContentCopyOutlined), hint: 'Copier', run: () => copyText(CONTACT.email, 'Adresse copiée') },
      { id: 'li', label: 'LinkedIn', icon: icon(LinkedIn), run: () => window.open(CONTACT.linkedin, '_blank', 'noopener') },
      { id: 'cv', label: 'Mon CV (PDF)', icon: icon(FileDownloadOutlined), run: () => window.open(CONTACT.cv, '_blank', 'noopener') },
    ].filter(it => matches(it.label, q));
    const ai = q
      ? [{ id: 'ask', label: q.length > 90 ? `Demander à l'IA : « ${q.slice(0, 90)}… »` : `Demander à l'IA : « ${q} »`, icon: icon(AutoAwesomeOutlined), hint: 'Demander', ask: q }]
      : SUGGESTIONS.map((s, i) => ({ id: `s${i}`, label: s, icon: icon(AutoAwesomeOutlined), hint: 'Demander', ask: s }));
    return [
      { title: "Demander à l'IA", items: ai },
      { title: 'Outils', items: tools },
      { title: 'Pages', items: pages },
      { title: 'Contact', items: contact },
    ];
  }, [go, home]);

  // Offre déposée ou passage sélectionné : A et C répondent dans la recherche en survol, B sur sa page de question
  const askAnywhere = useCallback(q => {
    if (isB) navigate('/proposition/question', { state: { q } });
    else askAI(q);
  }, [isB, navigate, askAI]);

  // Offre déposée (PDF ou texte) : elle part au matching IA, qui l'analyse tout de suite (revue du 2026-12-28).
  // La version B garde sa page de question.
  const matchOffer = useCallback(text => {
    if (isB) navigate('/proposition/question', { state: { q: text } });
    else navigate('/fonctionnalite-ia', { state: { offre: text } });
  }, [isB, navigate]);

  // Accueil de la fenêtre : suggestions selon la page, et 4 raccourcis en stickers (choisis par Thomas le 2026-12-23)
  const context = useMemo(() => spotContext(location.pathname), [location.pathname]);
  const stickers = useMemo(() => [
    { id: 'match', label: 'Matcher une offre', tag: 'IA', icon: <InsightsOutlined sx={{ fontSize: 24 }} />, href: '/fonctionnalite-ia' },
    { id: 'li', label: 'LinkedIn', icon: <LinkedIn sx={{ fontSize: 24 }} />, run: () => window.open(CONTACT.linkedin, '_blank', 'noopener') },
    { id: 'cv', label: 'Mon CV', icon: <FileDownloadOutlined sx={{ fontSize: 24 }} />, run: () => window.open(CONTACT.cv, '_blank', 'noopener') },
    // Design system du site : encore privé (page sous mot de passe), annoncé « Bientôt » comme la carte Etam
    { id: 'ds', label: 'Design system', soon: true, tag: 'Bientôt', icon: <WidgetsOutlined sx={{ fontSize: 24 }} /> },
  ], []);

  const value = useMemo(() => ({ home, openSpotlight, askAI }), [home, openSpotlight, askAI]);
  return (
    <SiteContext.Provider value={value}>
      {children}
      <DropOffer onOffer={matchOffer} />
      <AskSelection onAsk={askAnywhere} />
      {!isB && (
        <Spotlight
          open={open}
          onClose={() => setOpen(false)}
          groups={groups}
          placeholder="Posez une question, ou collez une offre d'emploi…"
          context={context}
          stickers={stickers}
          inlineAsk
          home={home}
          onNavigate={go}
          onMatching={text => navigate('/fonctionnalite-ia', { state: { offre: text } })}
          autoAsk={autoAsk}
          onAutoAsk={() => setAutoAsk('')}
        />
      )}
    </SiteContext.Provider>
  );
}
