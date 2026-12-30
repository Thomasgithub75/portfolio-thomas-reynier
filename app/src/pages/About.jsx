import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import TravelExploreOutlined from '@mui/icons-material/TravelExploreOutlined';
import LayersOutlined from '@mui/icons-material/LayersOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LinkedIn from '@mui/icons-material/LinkedIn';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import AstryxPage from '../layouts/AstryxPage';
import usePageMeta from '../hooks/usePageMeta';
import { CONTACT, TESTIMONIALS } from '../data/home';
import { trackEvent } from '../utils/analytics';
import './About.css';

// Page « À propos » (2026-11-28). Faits tirés du CV public (content/cv.md), des études de cas
// et de travail/chiffres-cles.md. Audit du 2026-12-24 : rôle en titre dans le parcours, un résultat
// et un lien par étape, une preuve sous chaque idée, un bloc de contact en fin de page.

// Parcours centré sur le design : la licence de marketing n'y figure plus (demande de Thomas, 2026-12-24)
const TIMELINE = [
  { when: 'Depuis juil. 2026', role: 'Design System Manager · freelance', org: 'Etam',
    detail: 'Un design system commun aux 3 marques (Etam, Undiz, Maison 123), et 20+ skills IA pour l’équipe design.' },
  { when: 'Avr. 2026', role: 'Product Designer IA', org: 'Nectar', tag: 'Projet personnel',
    detail: 'Un MVP conçu de A à Z avec l’IA, de la recherche au développement.' },
  { when: 'Janv. 2025 – mai 2026', role: 'Design System Manager', org: 'Weborama', href: '/case/weborama',
    detail: 'Un design system commun à 4 applications SaaS, adopté par 100 % des designers et développeurs, puis un nouvel outil IA.' },
  { when: 'Déc. 2022 – janv. 2025', role: 'Product Designer', org: 'Pepyte', href: '/case/pepyte',
    detail: 'Une recherche menée avec 15 recruteurs, puis une fonctionnalité de matching déployée.' },
  { when: '2022', role: 'Designer UX/UI · freelance', org: 'Missions web, e-commerce et associatives',
    detail: 'Mes premiers projets en indépendant.' },
  { when: '2022', role: 'Formation Product Design IA', org: 'Marcorel',
    detail: 'UX, UI, HTML/CSS et web design.' },
];

// Chaque idée a sa preuve : un résultat tiré d'une étude ou du CV
const PRINCIPLES = [
  { icon: TravelExploreOutlined, title: 'La recherche oriente', text: 'Entretiens, tests, données : je pars de ce que vivent les utilisateurs avant de dessiner.',
    proof: 'Pepyte : 10 entretiens, 15 recruteurs', href: '/case/pepyte#recherche' },
  { icon: LayersOutlined, title: 'Le système structure', text: 'Un design system clair rend chaque écran plus rapide à concevoir et plus cohérent à livrer.',
    proof: 'Weborama : adopté par 100 % des designers et développeurs', href: '/case/weborama#design-system-unifie' },
  { icon: AutoAwesomeOutlined, title: 'L’IA accélère', text: 'J’utilise l’IA à chaque étape, et je la garde sous contrôle : le designer valide toujours.',
    proof: 'Etam : la recette design passe de 2 h à 10 min' },
];

const QUOTE = TESTIMONIALS.find(t => t.featured) || TESTIMONIALS[0];

export default function About() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  usePageMeta(
    'À propos · Thomas Reynier, Product Designer',
    'Thomas Reynier, Product Designer et Design System Manager à Paris : son parcours (Etam, Weborama, Pepyte), sa façon de travailler et ses recommandations.',
  );
  return (
    <AstryxPage>
      <div className="ax-about">
        <section className="ax-container ax-about-hero">
          <div className="ax-about-photo">
            <img src="/images/profile-cutout.webp" alt="Thomas Reynier" />
          </div>
          <VStack gap={4}>
            <p className="section-label">À propos</p>
            <Heading level={1} type="display-2">Bonjour, je suis Thomas.</Heading>
            <p className="ax-about-lead">
              Product Designer et Design System Manager à Paris. Je conçois des design systems multimarques
              et les outils IA qui aident les équipes design.
            </p>
            <HStack gap={2} wrap="wrap">
              <Button label="Me contacter" variant="primary" size="lg" href={CONTACT.mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.contactClick('about')} />
              <Button label="Mon CV (PDF)" variant="secondary" size="lg" href={CONTACT.cv} target="_blank" icon={<FileDownloadOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.cvDownload?.()} />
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
              {PRINCIPLES.map(({ icon: Icon, title, text, proof, href }) => (
                <Card key={title} padding={6} height="100%">
                  <div className="ax-about-principle">
                    <span className="ax-about-icon"><Icon sx={{ fontSize: 20 }} /></span>
                    <Heading level={3}>{title}</Heading>
                    <Text color="secondary">{text}</Text>
                    {href
                      ? <RouterLink to={href} className="ax-about-proof">{proof}<ArrowForwardRounded aria-hidden="true" /></RouterLink>
                      : <span className="ax-about-proof is-static">{proof}</span>}
                  </div>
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
                <li key={item.role + item.when}>
                  <span className="ax-about-when">{item.when}</span>
                  <div>
                    <b>{item.role}</b>
                    <span className="ax-about-org">{item.org}{item.tag && <span className="ax-about-tag">{item.tag}</span>}</span>
                    <p>{item.detail}</p>
                    {item.href && <RouterLink to={item.href} className="ax-about-proof">Voir l'étude<ArrowForwardRounded aria-hidden="true" /></RouterLink>}
                  </div>
                </li>
              ))}
            </ol>
            <a className="ax-about-proof ax-about-cv" href={CONTACT.cv} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent.cvDownload?.()}>
              CV complet (PDF)<FileDownloadOutlined aria-hidden="true" />
            </a>
          </VStack>
        </section>

        <section className="ax-container ax-section">
          <div className="ax-about-split">
            <VStack gap={3}>
              <p className="section-label">En dehors du design</p>
              <p className="ax-about-text">Je pratique la lutte libre et la lutte gréco-romaine. J’ai même conçu mon appli de suivi de séances.</p>
              <VStack gap={2}>
                <Text type="label" color="secondary">Langues</Text>
                <span className="ax-about-langs">
                  <span><img className="d-flag" src="/images/flags/fr.svg" alt="" />Français <small>natif</small></span>
                  <span><img className="d-flag" src="/images/flags/gb.svg" alt="" />Anglais <small>professionnel</small></span>
                </span>
              </VStack>
              <VStack gap={2}>
                <Text type="label" color="secondary">Disponibilité</Text>
                <Text>À l’écoute : freelance et CDI, à Paris ou à distance.</Text>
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
                {QUOTE.caseHref && <RouterLink to={QUOTE.caseHref} className="ax-about-proof">{QUOTE.caseLabel}<ArrowForwardRounded aria-hidden="true" /></RouterLink>}
              </VStack>
            </Card>
          </div>
        </section>

        {/* Fin de page : le visiteur convaincu n'a pas à remonter pour me contacter */}
        <section className="ax-container ax-about-cta">
          <VStack gap={3} hAlign="center">
            <p className="section-label">Contact</p>
            <Heading level={2} type="display-3">Travaillons ensemble</Heading>
            <Text color="secondary" justify="center">
              Disponible pour des missions freelance, des opportunités CDI<br />ou des collaborations ponctuelles, à Paris ou à distance.
            </Text>
            <HStack gap={2} wrap="wrap" hAlign="center">
              <Button label="Me contacter" variant="primary" size="lg" href={CONTACT.mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.contactClick('about_cta')} />
              <Button label="Mon profil LinkedIn" variant="secondary" size="lg" href={CONTACT.linkedin} target="_blank" icon={<LinkedIn sx={{ fontSize: 16 }} />} onClick={() => trackEvent.linkedinClick?.('about_cta')} />
              <Button label="Mon CV (PDF)" variant="secondary" size="lg" href={CONTACT.cv} target="_blank" icon={<FileDownloadOutlined sx={{ fontSize: 16 }} />} />
            </HStack>
          </VStack>
        </section>
      </div>
    </AstryxPage>
  );
}
