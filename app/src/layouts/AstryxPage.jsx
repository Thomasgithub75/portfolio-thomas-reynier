import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import './AstryxPage.css';

// Gabarit commun des pages : Navbar maison, contenu, footer. Le thème Astryx est posé une fois pour tout le site (App.jsx).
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
  useReveal();
  return (
    <>
      <Navbar />
      <div className="ax-page">
        {/* Zone principale balisée sur toutes les pages (audit UX : absente des études et du matching) */}
        <main id="contenu" tabIndex={-1}>{children}</main>
        {footer && <Footer />}
      </div>
    </>
  );
}
