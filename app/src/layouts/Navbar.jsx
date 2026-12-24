import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import HighlightAltOutlined from '@mui/icons-material/HighlightAltOutlined';
import LightModeOutlined from '@mui/icons-material/LightModeOutlined';
import NorthEast from '@mui/icons-material/NorthEast';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { SiteContext } from '../components/Spotlight/SiteContext';
import useColorMode from '../hooks/useColorMode';
import { useInspecting, setInspecting } from '../hooks/useInspector';
import Logo from '../components/Logo/Logo';
import { CONTACT } from '../data/home';
import { trackEvent } from '../utils/analytics';
import { showAbout } from '../utils/env';
import './Navbar.css';

// Navigation de l'identité « Glyphe » (2026-11-28) :
// - en haut, sobre : le logo (retour à l'accueil) et le mode clair / sombre ;
// - en bas, la seule surface en verre du site : Projets, À propos (ou Expertises), CV, Contact.
//   Le carré rouge marque la section en cours ; sur mobile, la barre reste à portée de pouce.

const SECTIONS = ['projets', 'competences', 'contact'];

function useActiveSection(isHome) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!isHome) return undefined;
    const update = () => {
      const y = window.innerHeight * 0.45;
      let current = '';
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= y) current = id;
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [isHome]);
  return isHome ? active : '';
}

export default function Navbar() {
  const { mode, toggleMode } = useColorMode();
  const inspecting = useInspecting();
  const isDark = mode === 'dark';
  const location = useLocation();
  const navigate = useNavigate();
  const { home, openSpotlight } = useContext(SiteContext);
  const isHome = location.pathname === home;
  const section = useActiveSection(isHome);
  const onCase = location.pathname.startsWith('/case/');
  const onAbout = location.pathname === '/a-propos';

  function goTo(anchor) {
    if (isHome) document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
    else navigate(`${home}#${anchor}`);
  }

  const items = [
    { key: 'projets', label: 'Projets', active: section === 'projets' || onCase, onClick: () => goTo('projets') },
    showAbout
      ? { key: 'a-propos', label: 'À propos', active: onAbout, onClick: () => navigate('/a-propos') }
      : { key: 'competences', label: 'Expertises', active: section === 'competences', onClick: () => goTo('competences') },
  ];

  // Animation 2 : le carré rouge glisse vers l'entrée active (une seule pastille, déplacée en transform)
  const barRef = useRef(null);
  const markRef = useRef(null);
  const contactActive = section === 'contact';
  const activeKey = contactActive ? 'contact' : (items.find(it => it.active)?.key || '');
  useLayoutEffect(() => {
    const btn = activeKey && barRef.current?.querySelector(`[data-key="${activeKey}"]`);
    const el = markRef.current;
    if (!el) return;
    if (btn) { el.style.transform = `translateX(${btn.offsetLeft + 12}px)`; el.classList.add('is-on'); }
    else el.classList.remove('is-on');
  }, [activeKey, location.pathname]);

  return (
    <>
      {/* Lien d'évitement : au clavier, aller directement au contenu (audit UX du 2026-11-29) */}
      <a className="d-skip" href="#contenu">Aller au contenu</a>
      <header className="d-top" data-ds="Navbar">
        <Link className="d-top-brand" to={home} aria-label="Thomas Reynier, accueil">
          <Logo size={32} />
          <span>Thomas Reynier</span>
        </Link>
        <div className="d-top-end">
        {/* La recherche centrale, rendue découvrable : bouton visible + raccourci ⌘K */}
        <button type="button" className="d-top-search" onClick={openSpotlight} aria-label="Rechercher ou poser une question (⌘K)">
          <SearchOutlined fontSize="small" />
          <span>Rechercher</span>
          <kbd>⌘K</kbd>
        </button>
        {/* Mode inspection : composants et tokens au survol (ordinateur seulement, le survol n'existe pas au doigt) */}
        <button
          type="button"
          className="d-top-mode d-top-inspect"
          data-inspector-toggle
          aria-label="Inspecter les composants et leurs tokens"
          aria-pressed={inspecting}
          onClick={() => setInspecting(!inspecting)}
        >
          <HighlightAltOutlined fontSize="small" />
          <span>Inspecter</span>
        </button>
        <button
          type="button"
          className="d-top-mode"
          aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          aria-pressed={isDark}
          onClick={toggleMode}
        >
          {isDark ? <LightModeOutlined fontSize="small" /> : <DarkModeOutlined fontSize="small" />}
          <span>{isDark ? 'Clair' : 'Sombre'}</span>
        </button>
        </div>
      </header>

      <nav className="d-bar" data-ds="Navbar / barre flottante" aria-label="Navigation principale" ref={barRef}>
        <span className="d-bar-mark" ref={markRef} aria-hidden="true" />
        {items.map(it => (
          <button key={it.key} data-key={it.key} type="button" className={it.active ? 'is-active' : undefined} aria-current={it.active ? 'page' : undefined} onClick={it.onClick}>
            {it.label}
          </button>
        ))}
        {/* Le CV n'est pas une section de la page : c'est un lien (PDF), séparé par une barre verticale */}
        <span className="d-bar-sep" aria-hidden="true" />
        <a className="d-bar-link" href={CONTACT.cv} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent.cvDownload?.()}>
          CV <NorthEast sx={{ fontSize: 14 }} />
        </a>
        <button type="button" data-key="contact" className={`d-bar-cta${contactActive ? ' is-active' : ''}`} aria-current={contactActive ? 'location' : undefined} onClick={() => { trackEvent.contactClick?.('bar'); goTo('contact'); }}>
          Contact
        </button>
      </nav>
    </>
  );
}
