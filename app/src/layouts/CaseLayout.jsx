import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import ArrowBack from '@mui/icons-material/ArrowBack';
import AccessTime from '@mui/icons-material/AccessTime';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LinkedIn from '@mui/icons-material/LinkedIn';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import SlideshowOutlined from '@mui/icons-material/SlideshowOutlined';
import useMediaQuery from '../hooks/useMediaQuery';
import usePageMeta from '../hooks/usePageMeta';
import AstryxPage from './AstryxPage';
import ProjectCard from '../components/ProjectCard/ProjectCard';
import CountUp from '../components/CountUp/CountUp';
import { SiteContext } from '../components/Spotlight/SiteContext';
import { trackEvent } from '../utils/analytics';
import { CONTACT } from '../data/home';
import './CaseLayout.css';

// Gabarit des études de cas. Interface en Astryx (en-tête, tags, boutons, autres projets, footer) ;
// le corps de l'article (sections, étapes, citations, illustrations) garde ses styles éditoriaux de global.css.

// Lien Astryx vers une route interne (React Router)
function RouterAnchor({ href, ...props }) {
  return <RouterLink to={href} {...props} />;
}

function useBackToTop() {
  const [v, setV] = useState(false);
  useEffect(() => {
    const fn = () => setV(window.scrollY > 400);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return v;
}

function useToc(ids) {
  const [activeId, setActiveId] = useState('');
  const [tocVisible, setTocVisible] = useState(true);
  useEffect(() => {
    const els = ids.map(id => document.getElementById(id)).filter(Boolean);
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActiveId(e.target.id); });
    }, { rootMargin: '-15% 0px -70% 0px' });
    els.forEach(el => obs.observe(el));
    const next = document.querySelector('.next-section');
    let hideObs;
    if (next) {
      hideObs = new IntersectionObserver(entries => { entries.forEach(e => setTocVisible(!e.isIntersecting)); }, { threshold: 0.05 });
      hideObs.observe(next);
    }
    return () => { obs.disconnect(); if (hideObs) hideObs.disconnect(); };
  }, [ids]);
  return { activeId, tocVisible };
}

function useInView() {
  useEffect(() => {
    const els = document.querySelectorAll('.case-section, .mission-banner');
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); obs.unobserve(e.target); } });
    }, { rootMargin: '-8% 0px -8% 0px', threshold: 0.05 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

// Visionneuse (refaite le 2026-11-29, même langage que la recherche) : la page floutée derrière, l'image part
// de sa place dans la page et grandit jusqu'au centre ; Échap, clic à côté ou bouton pour fermer.
function Lightbox({ src, alt, from, onClose }) {
  const imgRef = useRef(null);
  const closeRef = useRef(null);
  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    const back = document.activeElement;
    closeRef.current?.focus();
    return () => { document.removeEventListener('keydown', fn); back?.focus?.(); };
  }, [onClose]);
  useEffect(() => {
    const img = imgRef.current;
    if (!img || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const run = () => {
      const to = img.getBoundingClientRect();
      if (!to.width) return;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const k = from.width / to.width;
      img.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: .6 }, { transform: 'none', opacity: 1 }],
        { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    if (img.complete) run(); else img.addEventListener('load', run, { once: true });
  }, [from]);
  return createPortal(
    <div className="lightbox-overlay" role="dialog" aria-modal="true" aria-label={alt || 'Image agrandie'}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <figure className="lightbox-frame">
        <img ref={imgRef} src={src} alt={alt || ''}/>
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
      <button ref={closeRef} type="button" className="lightbox-close" onClick={onClose} aria-label="Fermer l'image">
        <span aria-hidden="true">✕</span><kbd>Échap</kbd>
      </button>
    </div>,
    document.body
  );
}

export function Img({ src, alt, noZoom }) {
  const [from, setFrom] = useState(null);
  const close = useCallback(() => setFrom(null), []);
  // Images des études : chargées à l'approche (loading lazy), décodées sans bloquer la page
  if (noZoom) return <img src={src} alt={alt || ''} loading="lazy" decoding="async" className="case-img"/>;
  // Un vrai bouton autour de l'image : utilisable au clavier et annoncé « Agrandir » (audit axe du 2026-11-29)
  return (
    <>
      <button type="button" className="img-zoom" aria-label={`Agrandir${alt ? ' : ' + alt : " l'image"}`}
        onClick={e => setFrom(e.currentTarget.getBoundingClientRect())}>
        <img src={src} alt="" loading="lazy" decoding="async"/>
      </button>
      {from && <Lightbox src={src} alt={alt} from={from} onClose={close}/>}
    </>
  );
}

export function IllustrationItem({ src, alt, caption, noZoom, bg }) {
  return (
    <figure className="illustration-item" data-ds="IllustrationItem">
      <div className="illustration-item-inner" style={bg ? {backgroundColor: bg} : {}}>
        <Img src={src} alt={alt} noZoom={noZoom}/>
      </div>
      {caption && <figcaption className="illustration-caption">{caption}</figcaption>}
    </figure>
  );
}

export function Step({ icon, stepNum, title, body, isLast }) {
  return (
    <div className={`step${isLast ? ' is-last' : ''}`} data-ds="Step">
      <div className="step-icon-col">
        <div className="step-icon">{icon}</div>
        {!isLast && <div className="step-line"/>}
      </div>
      <div className="step-content">
        <p className="step-num">{stepNum}</p>
        <p className="step-title">{title}</p>
        <p className="step-body">{body}</p>
      </div>
    </div>
  );
}

export function MissionBanner({ label, title, desc }) {
  return (
    <div className="mission-banner" data-ds="MissionBanner">
      <p className="mission-banner-label">{label}</p>
      <p className="mission-banner-title">{title}</p>
      <p className="mission-banner-desc">{desc}</p>
    </div>
  );
}

export function Quote({ text, avatar, name, role }) {
  return (
    <div className="quote" data-ds="Quote">
      <p className="quote-text">{text}</p>
      <div className="quote-author">
        <img className="quote-avatar" src={avatar} alt={name}/>
        <div>
          <p className="quote-author-name">{name}</p>
          <p className="quote-author-role">{role}</p>
        </div>
      </div>
    </div>
  );
}

// En-tête des études (gabarit du 2026-11-28, bench « Le résultat d'abord » + résumé « Défi → solution → résultat ») :
// - headline : le résultat en une phrase (le titre n'est plus seulement le nom de l'entreprise) ;
// - cover : le visuel de tête, à droite ; brief : la fiche d'identité [[libellé, valeur], …] (rôle, équipe, durée, outils) ;
// - stats : 4 chiffres ; summary : { challenge, solution, result }, trois cartes reliées.
// title, logo, tags, readingTime, intro : comme avant. meta n'est plus affiché (remplacé par la fiche).
const SUMMARY = [['challenge', 'Défi'], ['solution', 'Solution'], ['result', 'Résultat']];

// Mode « Présenter » : pour montrer l'étude en entretien, écran partagé. Le menu et le sommaire disparaissent,
// le texte grandit, chaque bloc (en-tête, mission, section) occupe l'écran ; ← → (ou espace) pour passer
// d'un bloc à l'autre, Échap pour quitter. Le lecteur seul (recruteur) garde la page normale.
const PresentContext = createContext({ presenting: false, start: () => {} });
const SLIDES = '.case-header, .mission-banner, .case-section, .ax-case-cta';

function PresentButton() {
  const { presenting, start } = useContext(PresentContext);
  if (presenting) return null;
  return (
    <span className="ax-present-btn">
      <Button label="Présenter" variant="secondary" size="sm" icon={<SlideshowOutlined sx={{ fontSize: 16 }} />} onClick={start} />
    </span>
  );
}

function usePresentation() {
  const [presenting, setPresenting] = useState(false);
  const [index, setIndex] = useState(0);
  const slides = () => [...document.querySelectorAll(SLIDES)];
  const go = useCallback(i => {
    const list = slides();
    const next = Math.max(0, Math.min(list.length - 1, i));
    setIndex(next);
    list[next]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);
  const start = useCallback(() => {
    setPresenting(true);
    document.documentElement.classList.add('is-presenting');
    setTimeout(() => go(0), 30);
  }, [go]);
  const stop = useCallback(() => {
    setPresenting(false);
    document.documentElement.classList.remove('is-presenting');
  }, []);
  useEffect(() => {
    if (!presenting) return undefined;
    const onKey = e => {
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(index + 1); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index - 1); }
      else if (e.key === 'Escape') stop();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [presenting, index, go, stop]);
  // Quitter la page en mode présentation : la classe ne doit pas rester sur <html>
  useEffect(() => () => document.documentElement.classList.remove('is-presenting'), []);
  return { presenting, index, total: presenting ? slides().length : 0, start, stop, go };
}

export function CaseHeader({ logo, title, headline, cover, coverAlt, readingTime, intro, brief, stats, summary }) {
  const { home } = useContext(SiteContext);
  usePageMeta(`${title} · Étude de cas · Thomas Reynier`, headline ? `${headline}. ${intro || ''}`.trim() : intro);
  return (
    <div className="case-header ax-case-head d-ambiance d-ambiance-case" data-ds="CaseHeader">
      <div className="container">
        <div className="ax-case-back ax-case-topbar">
          <Link as={RouterAnchor} href={`${home}#projets`} color="secondary" isStandalone>
            <HStack gap={1} vAlign="center"><ArrowBack sx={{ fontSize: 14 }} />Retour aux projets</HStack>
          </Link>
          <PresentButton />
        </div>
        <div className={`ax-case-hero${cover ? '' : ' no-cover'}`}>
          <div className="ax-case-hero-copy">
            <div className="ax-case-eyebrow">
              <img className="case-logo" src={logo} alt="" />
              <span>{title}</span>
              {readingTime && (
                <span className="ax-case-eyebrow-time">
                  <AccessTime sx={{ fontSize: 13 }} />
                  Lecture · {readingTime}
                </span>
              )}
            </div>
            <Heading level={1} type="display-2">{headline || title}</Heading>
            <p className="ax-case-lead">{intro}</p>
            {brief && (
              <dl className="ax-case-facts" aria-label="En bref">
                {brief.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          {cover && (
            <figure className="ax-case-cover">
              <Img src={cover} alt={coverAlt || ''} />
            </figure>
          )}
        </div>
        <div className="stats-row" data-ds="CaseHeader / chiffres">
          {stats.map(([val, label]) => (
            <div key={label} className="stat">
              <span className="ax-stat-val"><Text type="inherit" color="accent"><CountUp value={val} /></Text></span>
              <Text type="supporting" display="block">{label}</Text>
            </div>
          ))}
        </div>
        {summary && (
          <ol className="ax-case-summary" aria-label="Résumé">
            {SUMMARY.map(([key, label]) => (
              <li key={key} className={key === 'result' ? 'is-result' : undefined}>
                <span>{label}</span>
                <p>{summary[key]}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

export function CaseCta() {
  return (
    <div className="ax-case-cta" data-ds="CaseCta">
      <VStack gap={3} hAlign="center">
        <p className="section-label">Vous avez aimé ce projet ?</p>
        <Heading level={2} type="display-3">Travaillons ensemble</Heading>
        <Text color="secondary" justify="center">
          Disponible pour des missions freelance, des opportunités CDI<br />ou des collaborations ponctuelles, à Paris ou à distance.
        </Text>
        <HStack gap={2} wrap="wrap" hAlign="center">
          <Button label="Me contacter" variant="primary" size="lg" href={CONTACT.mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.contactClick('case_cta')} />
          <Button label="Mon profil LinkedIn" variant="secondary" size="lg" href={CONTACT.linkedin} target="_blank" icon={<LinkedIn sx={{ fontSize: 16 }} />} onClick={() => trackEvent.linkedinClick('case_cta')} />
          <Button label="Mon CV (PDF)" variant="secondary" size="lg" href={CONTACT.cv} target="_blank" icon={<FileDownloadOutlined sx={{ fontSize: 16 }} />} />
        </HStack>
      </VStack>
    </div>
  );
}

// Couleur du badge de rôle selon le projet
const ROLE_VARIANTS = { pepyte: 'purple', weborama: 'teal', nectar: 'orange', portfolio: 'blue' };

export function OtherProjects({ projects }) {
  return (
    <div className="next-section" id="autres-projets" data-ds="OtherProjects">
      <div className="container">
        <VStack gap={5}>
          <p className="section-label">Autres projets</p>
          <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
            {projects.map(p => {
              const key = Object.keys(ROLE_VARIANTS).find(k => p.href.includes(k));
              return <ProjectCard key={p.name} project={{ ...p, roleVariant: ROLE_VARIANTS[key] || 'blue' }} />;
            })}
          </Grid>
        </VStack>
      </div>
    </div>
  );
}

export default function CaseLayout({ tocItems, children }) {
  const present = usePresentation();
  const bttVisible = useBackToTop();
  const { activeId, tocVisible } = useToc(tocItems.filter(i => i.id).map(i => i.id));
  const showToc = !useMediaQuery('(max-width:1200px)');
  useInView();

  // En haut de l'étude, sauf si le lien vise une partie (ex. /case/weborama#ia-ready depuis l'accueil).
  // On recale après le chargement des images, qui décalent la page.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id || !document.getElementById(id)) { window.scrollTo(0, 0); return undefined; }
    const go = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    go();
    const t = setTimeout(go, 400);
    window.addEventListener('load', go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener('load', go); };
  }, []);

  return (
    <PresentContext.Provider value={present}>
    <AstryxPage>
      {children}
      {/* Sommaire après le contenu dans le code : au clavier, on arrive d'abord à l'étude (audit UX du 2026-11-29).
          Pas rendu sous 1200 px : un élément fixe hors écran provoque un défilement horizontal parasite sur iOS Safari. */}
      {showToc && (
        <aside className={`toc${tocVisible ? ' is-visible' : ''}`} data-ds="Sommaire">
          <p className="toc-title">Sommaire</p>
          {tocItems.map((item, i) =>
            item.mission
              ? <span key={i} className="toc-mission">{item.mission}</span>
              : <a key={item.id} className={`toc-link${activeId === item.id ? ' active' : ''}`} href={`#${item.id}`} onClick={e => { e.preventDefault(); document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{item.label}</a>
          )}
        </aside>
      )}
      <div className={`ax-back-to-top${bttVisible ? ' is-visible' : ''}`}>
        <IconButton label="Retour en haut" icon={<KeyboardArrowUp sx={{ fontSize: 18 }} />} elevation="med" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      </div>
      {present.presenting && (
        <div className="ax-present-bar" role="toolbar" aria-label="Présentation">
          <button type="button" onClick={() => present.go(present.index - 1)} aria-label="Bloc précédent">←</button>
          <span>{present.index + 1} / {present.total}</span>
          <button type="button" onClick={() => present.go(present.index + 1)} aria-label="Bloc suivant">→</button>
          <button type="button" className="ax-present-quit" onClick={present.stop}>Quitter · Échap</button>
        </div>
      )}
    </AstryxPage>
    </PresentContext.Provider>
  );
}
