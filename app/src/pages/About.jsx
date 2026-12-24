import { useEffect } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import TravelExploreOutlined from '@mui/icons-material/TravelExploreOutlined';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import AstryxPage from '../layouts/AstryxPage';
import { CONTACT, TESTIMONIALS } from '../data/home';
import { trackEvent } from '../utils/analytics';
import './About.css';

// Page « À propos » (2026-11-28). Faits tirés du CLAUDE.md du portfolio et des études de cas.
// Passages « À compléter » remplis ou retirés le 2026-12-22 (Thomas). La page reste visible en local et sur les aperçus Vercel
// tant que ABOUT_READY vaut false (utils/env.js).

// Parcours centré sur le design : la licence de marketing n'y figure plus (demande de Thomas, 2026-12-24)
const TIMELINE = [
  { when: 'Depuis juillet 2026', what: 'Etam', detail: 'Design System Manager : le design system des marques Etam, Undiz et Maison 123.' },
  { when: 'Avril 2026', what: 'Nectar', detail: 'Projet personnel : un produit conçu de A à Z avec l’IA, de la recherche au développement.' },
  { when: '2025 – 2026', what: 'Weborama', detail: 'Design System Manager : un Design System commun pour 4 applications SaaS, puis un nouveau produit IA.' },
  { when: '2022 – 2025', what: 'Pepyte', detail: 'Product Designer : recherche utilisateur et conception de la fonctionnalité de matching.' },
  { when: '2022', what: 'Marcorel', detail: 'Formation Product Design IA : UX, UI, HTML/CSS, web design.' },
];

const PRINCIPLES = [
  { icon: TravelExploreOutlined, title: 'La recherche oriente', text: 'Entretiens, tests, données : je pars de ce que vivent les utilisateurs avant de dessiner.' },
  { icon: LayersOutlined, title: 'Le système structure', text: 'Un design system clair rend chaque écran plus rapide à concevoir et plus cohérent à livrer.' },
  { icon: AutoAwesomeOutlined, title: 'L’IA accélère', text: 'J’utilise l’IA à chaque étape, et je la garde sous contrôle : le designer valide toujours.' },
];

const QUOTE = TESTIMONIALS.find(t => t.featured) || TESTIMONIALS[0];

export default function About() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <AstryxPage>
      <div className="ax-about">
        <section className="ax-container ax-about-hero">
          <div className="ax-about-photo">
            <img src="/images/profile-cutout.png" alt="Thomas Reynier" />
          </div>
          <VStack gap={4}>
            <p className="section-label">À propos</p>
            <Heading level={1} type="display-2">Bonjour, je suis Thomas.</Heading>
            <p className="ax-about-lead">
              Product Designer à Paris. Je conçois des produits clairs, les design systems qui les gardent cohérents,
              et des outils IA qui aident les équipes à mieux travailler.
            </p>
            <HStack gap={2} wrap="wrap">
              <Button label="Me contacter" variant="primary" href={CONTACT.mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.contactClick('about')} />
              <Button label="Mon CV (PDF)" variant="secondary" href={CONTACT.cv} target="_blank" icon={<FileDownloadOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.cvDownload?.()} />
            </HStack>
          </VStack>
        </section>

        <section className="ax-container ax-section">
          <VStack gap={6}>
            <VStack gap={2}>
              <p className="section-label">Ma façon de travailler</p>
              <Heading level={2} type="display-3">Trois idées qui guident mon travail</Heading>
            </VStack>
            <Grid columns={{ minWidth: 240, max: 3 }} gap={4}>
              {PRINCIPLES.map(({ icon: Icon, title, text }) => (
                <Card key={title} padding={6} height="100%">
                  <VStack gap={3}>
                    <span className="ax-about-icon"><Icon sx={{ fontSize: 20 }} /></span>
                    <Heading level={3}>{title}</Heading>
                    <Text color="secondary">{text}</Text>
                  </VStack>
                </Card>
              ))}
            </Grid>
          </VStack>
        </section>

        <section className="ax-container ax-section">
          <VStack gap={6}>
            <VStack gap={2}>
              <p className="section-label">Parcours</p>
              <Heading level={2} type="display-3">Du product design aux design systems, puis à l'IA</Heading>
            </VStack>
            <ol className="ax-about-timeline">
              {TIMELINE.map(item => (
                <li key={item.what + item.when}>
                  <span className="ax-about-when">{item.when}</span>
                  <div>
                    <b>{item.what}</b>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </VStack>
        </section>

        <section className="ax-container ax-section">
          <div className="ax-about-split">
            <VStack gap={3}>
              <p className="section-label">En dehors du design</p>
              <p className="ax-about-text">Je pratique la lutte et je suis passionné de sport.</p>
              <VStack gap={2}>
                <Text type="label" color="secondary">Langues</Text>
                <HStack gap={1} wrap="wrap">
                  <Badge label="Français — natif" variant="blue" />
                  <Badge label="Anglais — professionnel" variant="blue" />
                </HStack>
              </VStack>
              <VStack gap={2}>
                <Text type="label" color="secondary">Disponibilité</Text>
                <Text>À l’écoute : freelance et CDI, à Paris.</Text>
              </VStack>
            </VStack>
            <Card padding={6}>
              <VStack gap={3}>
                <p className="ax-about-quote">{QUOTE.keyquote}</p>
                <HStack gap={2} vAlign="center">
                  <img className="ax-about-avatar" src={QUOTE.avatar} alt="" />
                  <VStack gap={0}>
                    <Text weight="semibold">{QUOTE.name}</Text>
                    <Text type="supporting">{QUOTE.role}</Text>
                  </VStack>
                </HStack>
              </VStack>
            </Card>
          </div>
        </section>
      </div>
    </AstryxPage>
  );
}
