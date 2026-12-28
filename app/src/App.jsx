import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Theme } from '@astryxdesign/core/theme';
import { InternationalizationProvider } from '@astryxdesign/core/i18n';
import frFR from '@astryxdesign/core/locales/fr-FR.generated.js';
import Home from './pages/Home';
import { isPreviewHost, showAbout } from './utils/env';
import Intro from './components/Intro/Intro';
import SiteSpotlight from './components/Spotlight/SiteSpotlight';
import useColorMode from './hooks/useColorMode';
import { useInspecting } from './hooks/useInspector';
import { portfolioTheme } from './theme/astryxTheme';
// Styles des composants Astryx (cloisonnés dans leurs propres classes). Le reset Astryx n'est pas
// chargé : le site a déjà le sien (ordre des couches : styles/layers.css).
import '@astryxdesign/core/astryx.css';
import './styles/global.css';

// Seul l'accueil est chargé d'emblée ; les autres pages arrivent à la demande (audit UX du 2026-11-29 :
// tout le site tenait dans un fichier de 655 Ko, ce qui ralentissait le premier écran sur mobile).
const CaseWeborama = lazy(() => import('./pages/CaseWeborama'));
const CasePepyte = lazy(() => import('./pages/CasePepyte'));
const CasePepyteSignature = lazy(() => import('./pages/CasePepyteSignature'));
const CaseNectar = lazy(() => import('./pages/CaseNectar'));
const CasePortfolio = lazy(() => import('./pages/CasePortfolio'));
const About = lazy(() => import('./pages/About'));
const JobMatcher = lazy(() => import('./pages/JobMatcher'));
const LettreMotivation = lazy(() => import('./pages/LettreMotivation'));
const DesignSystem = lazy(() => import('./pages/DesignSystem'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Jeu2048 = lazy(() => import('./pages/Jeu2048'));
// Astryx playground — local only
const AstryxSandbox = lazy(() => import('./pages/AstryxSandbox'));
// Ancienne page d'accueil (MUI), gardée pour revenir en arrière — en local et sur les aperçus Vercel seulement
const HomeClassic = lazy(() => import('./pages/HomeClassic'));
// Mode inspection (bouton Inspecter de la Navbar) : chargé au premier usage
const Inspector = lazy(() => import('./components/Inspector/Inspector'));

export default function App() {
  const { mode } = useColorMode();
  const inspecting = useInspecting();
  return (
    // Un seul thème Astryx pour tout le site : ses tokens (astryxTheme.js) sont posés sur <html> et
    // servent aussi au CSS maison, à la Navbar et aux fenêtres ouvertes hors de la page (Spotlight, toasts).
    // Textes intégrés aux composants Astryx (« Facultatif », boutons de fermeture…) en français
    <InternationalizationProvider locale="fr-FR" messages={{ 'fr-FR': frFR }}>
    <Theme theme={portfolioTheme} mode={mode}>
    <BrowserRouter>
      <Intro />
      {/* Recherche centrale (⌘K) et IA des versions A et C ; la version B a la sienne */}
      <SiteSpotlight>
        <Suspense fallback={null}>
          <Routes>
            {/* Version A : le site */}
            <Route path="/" element={<Home />} />
            {/* Version C : la base A, avec l'IA au centre de l'accueil (recherche en survol) — local et aperçus seulement */}
            <Route path="/proposition-3" element={isPreviewHost ? <Home aiHero /> : <Navigate to="/" replace />} />
            <Route path="/case/etam" element={<Navigate to="/" replace />} />
            <Route path="/a-propos" element={showAbout ? <About /> : <Navigate to="/" replace />} />
            <Route path="/case/weborama" element={<CaseWeborama />} />
            <Route path="/case/pepyte" element={<CasePepyte />} />
            <Route path="/case/pepyte-signature" element={<CasePepyteSignature />} />
            <Route path="/fonctionnalite-ia" element={<JobMatcher />} />
            {/* Portfolio case study — local only */}
            <Route path="/case/portfolio" element={<Navigate to="/" replace />} />
            <Route path="/wip/portfolio" element={import.meta.env.DEV ? <CasePortfolio /> : <Navigate to="/" replace />} />
            {/* Nectar case study — archived, local only, kept for reference */}
            <Route path="/case/nectar" element={<Navigate to="/" replace />} />
            <Route path="/wip/nectar" element={import.meta.env.DEV ? <CaseNectar /> : <Navigate to="/" replace />} />
            <Route path="/lettre-motivation" element={<LettreMotivation />} />
            <Route path="/design-system" element={<DesignSystem />} />
            <Route path="/2048" element={<Jeu2048 />} />
            <Route path="/ancienne-version" element={isPreviewHost ? <HomeClassic /> : <Navigate to="/" replace />} />
            {/* Astryx design system playground — local only */}
            <Route path="/wip/astryx" element={import.meta.env.DEV ? <AstryxSandbox /> : <Navigate to="/" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </SiteSpotlight>
      {inspecting && <Suspense fallback={null}><Inspector /></Suspense>}
      <Analytics />
      <SpeedInsights />
    </BrowserRouter>
    </Theme>
    </InternationalizationProvider>
  );
}
