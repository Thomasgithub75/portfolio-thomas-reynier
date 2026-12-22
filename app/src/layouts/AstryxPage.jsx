import { useContext, useEffect } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { ShellContext } from './ShellContext';
import Navbar from './Navbar';
import Footer from './Footer';
import useColorMode from '../hooks/useColorMode';
import { portfolioTheme } from '../theme/astryxTheme';
// Styles des composants Astryx (cloisonnés dans leurs propres classes). Le reset Astryx n'est pas
// chargé : le site a déjà le sien (ordre des couches : styles/layers.css).
import '@astryxdesign/core/astryx.css';
import './AstryxPage.css';

// Gabarit commun des pages : Navbar maison, thème Astryx « portfolio » suivant le mode clair/sombre, footer
// Animation 3 : les blocs apparaissent en cascade quand ils entrent à l'écran (cartes, points du hero, chiffres…).
// Les sections des études ont déjà leur propre apparition (CaseLayout, classe in-view).
const REVEAL = '.ax-project-link, .hero-point, .hero-stat, .hero-ctas, #competences .ax-exp-grid > *, #recommandations .astryx-card, .ax-contact, .ax-case-summary li, .stats-row .stat, .ax-case-cover';

function useReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // Tous les blocs pas encore apparus (et pas seulement les nouveaux) : en développement, React lance cet effet
    // deux fois ; un filtre sur « d-reveal » laissait les blocs marqués sans observateur, donc invisibles.
    const els = [...document.querySelectorAll(REVEAL)].filter(el => !el.classList.contains('is-in'));
    els.forEach(el => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--d-delay', `${Math.min(i, 6) * 70}ms`);
      el.classList.add('d-reveal');
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function AstryxPage({ children, footer = true }) {
  const { mode } = useColorMode();
  const inShell = useContext(ShellContext);
  useReveal();
  // Dans le squelette de la proposition : le contenu seul
  if (inShell) return <div className="ax-page ax-page-in-shell">{children}</div>;
  return (
    <>
      <Navbar />
      <Theme theme={portfolioTheme} mode={mode}>
        <div className="ax-page">
          {/* Zone principale balisée sur toutes les pages (audit UX : absente des études et du matching) */}
          <main id="contenu" tabIndex={-1}>{children}</main>
          {footer && <Footer />}
        </div>
      </Theme>
    </>
  );
}
