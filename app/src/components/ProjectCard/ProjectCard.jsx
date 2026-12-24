import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import LockOutlined from '@mui/icons-material/LockOutlined';
import HourglassEmptyOutlined from '@mui/icons-material/HourglassEmptyOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { trackEvent } from '../../utils/analytics';
import './ProjectCard.css';

// Carte d'étude de cas (accueil, « Autres projets »). Carte entière cliquable ; au survol :
// bordure accent, ombre, légère montée, zoom de l'illustration, flèche qui glisse.
// project : { href, thumb, logo, role, roleVariant, duration | date, name, desc, tags }
// La carte devient l'étude (2026-11-29) : au clic, l'image de la carte grandit jusqu'au visuel de tête de l'étude
// (View Transitions, natif dans Chrome et Safari). Sans support, ou si le visiteur réduit les animations : lien normal.
function waitFor(selector, timeout = 1500) {
  return new Promise(resolve => {
    const start = performance.now();
    const tick = () => {
      if (document.querySelector(selector) || performance.now() - start > timeout) resolve();
      else setTimeout(tick, 16); // pas requestAnimationFrame : le rendu est suspendu pendant la mise à jour de la transition
    };
    tick();
  });
}

// soon : étude annoncée mais pas encore publiée (« Bientôt disponible ») : la carte n'est pas un lien.
function SoonCard({ project }) {
  return (
    <div className="ax-project-link ax-project-soon" data-ds="ProjectCard / bientôt" role="group" aria-label={`${project.name} : étude de cas bientôt disponible`}>
      <Card padding={0} variant="muted" height="100%">
        <div className="ax-thumb">
          <VStack gap={1} hAlign="center"><HourglassEmptyOutlined /><Text type="label" color="secondary">Étude en préparation</Text></VStack>
        </div>
        <VStack gap={3} padding={5}>
          <div className="ax-card-meta">
            <HStack gap={2} vAlign="center">
              <img className={`ax-logo-sm${project.logoInvert ? ' ax-logo-invert' : ''}`} src={project.logo} alt="" />
              <Badge label={project.role} variant="neutral" />
            </HStack>
            <span className="ax-card-date"><Text type="supporting">{project.date}</Text></span>
          </div>
          <Heading level={3}>{project.name}</Heading>
          <Text color="secondary">{project.desc}</Text>
          <Text weight="medium" color="secondary">Bientôt disponible</Text>
        </VStack>
      </Card>
    </div>
  );
}

export default function ProjectCard({ project, locked, soon }) {
  const navigate = useNavigate();
  const imgRef = useRef(null);
  if (soon) return <SoonCard project={project} />;
  const open = e => {
    trackEvent.caseStudyOpen(project.name);
    const plain = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
    if (locked || plain || !document.startViewTransition || !imgRef.current
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    imgRef.current.style.viewTransitionName = 'case-cover';
    document.startViewTransition(async () => {
      flushSync(() => navigate(project.href));
      await waitFor('.ax-case-cover');
    });
  };
  // Audit du 2026-12-24 : le résultat en titre (title), l'entreprise et le rôle en légende,
  // le lien dit ce qu'on trouve et combien de temps ça prend. Sans title (anciennes cartes) : le nom en titre.
  const when = locked ? project.date : [project.dates, project.duration].filter(Boolean).join(' · ');
  const cta = locked ? 'Entrer le code' : project.readingTime ? `Lire l'étude · ${project.readingTime}` : 'Voir le projet';
  return (
    <RouterLink to={project.href} className="ax-project-link" data-ds={locked ? 'ProjectCard / verrouillée' : 'ProjectCard'} onClick={open}>
      <Card padding={0} variant={locked ? 'muted' : 'default'} height="100%">
        <div className="ax-thumb">
          {locked
            ? <VStack gap={1} hAlign="center"><LockOutlined /><Text type="label" color="secondary">Code requis</Text></VStack>
            : <img ref={imgRef} src={project.thumb} alt="" loading="lazy" />}
        </div>
        <div className="ax-project-body">
          <div className="ax-card-meta">
            <img className={`ax-logo-sm${project.logoInvert ? ' ax-logo-invert' : ''}`} src={project.logo} alt="" />
            <span className="ax-card-company"><b>{project.name}</b> · {project.role}</span>
          </div>
          <Heading level={3} className={project.title ? 'ax-project-title' : undefined}>{project.title || project.name}</Heading>
          <Text color="secondary">{project.desc}</Text>
          <div className="ax-project-foot">
            <span className="ax-project-cta">
              <Text weight="medium" color="accent">{cta}</Text>
              <ArrowForward className="ax-project-arrow" sx={{ fontSize: 16 }} />
            </span>
            {when && <span className="ax-card-date"><Text type="supporting">{when}</Text></span>}
          </div>
        </div>
      </Card>
    </RouterLink>
  );
}
