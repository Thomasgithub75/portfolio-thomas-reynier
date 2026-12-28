import { useContext, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Section } from '@astryxdesign/core/Section';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Blockquote } from '@astryxdesign/core/Blockquote';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LinkedIn from '@mui/icons-material/LinkedIn';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import AstryxPage from '../layouts/AstryxPage';
import ProjectCard from '../components/ProjectCard/ProjectCard';
import GameTeaser from '../components/GameTeaser/GameTeaser';
import { SiteContext } from '../components/Spotlight/SiteContext';
import { SUGGESTIONS } from '../components/Spotlight/suggestions';
import ContentCopyOutlined from '@mui/icons-material/ContentCopyOutlined';
import CheckRounded from '@mui/icons-material/CheckRounded';
import { copyText } from '../components/Toast/toast';
import { MATCHING_EXAMPLES, MATCHING_PREVIEW } from '../data/matching';
import { trackEvent } from '../utils/analytics';
import {
  HERO_COMPANIES, PROJECTS, UPCOMING_PROJECT,
  SKILL_PROJECTS, CORE_SKILLS, AI_METHOD, AI_METHOD_PROOF, TOOLS, TOOL_GROUPS, TESTIMONIALS, CONTACT,
} from '../data/home';
import './Home.css';

// Page d'accueil construite avec le design system Astryx (thème « portfolio », theme/astryxTheme.js).
// Restent en code maison : la Navbar (verre + menu mobile), l'effet de frappe du sous-titre,
// la pastille « À l'écoute » et la mise en page du hero, qui tient sur un écran de téléphone.
// L'ancienne version MUI est gardée dans pages/HomeClassic.jsx.

// Même ordre que HERO_POINTS (data/home.js) : Design Systems, Parcours & interfaces, IA

function scrollTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

// aiHero : version C (/proposition-3) — l'IA au centre du hero, qui ouvre la recherche en survol
export default function Home({ aiHero = false }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    // Arrivée depuis une autre page sur /#ancre
    const hash = window.location.hash.replace('#', '');
    if (hash) setTimeout(() => scrollTo(hash), 100);
  }, []);

  return (
    <AstryxPage>
      <>
        <Hero aiHero={aiHero} />
        <Projects />
        {!aiHero && <Matching />}
        <Expertises />
        <Testimonials />
        <GameTeaser />
        <Contact />
      </>
    </AstryxPage>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
// Classes home-hero / hero-* de global.css gardées telles quelles : ce sont elles qui
// font tenir le hero sur un écran de téléphone (petit avatar, ordre des blocs).

function Hero({ aiHero }) {
  const { openSpotlight, askAI } = useContext(SiteContext);
  return (
    <section id="hero" className="home-hero ax-hero-bg d-ambiance">
      {/* ax-container (et non container) : le haut de page s'aligne sur les sections du dessous */}
      <div className="ax-container">
        {/* Le nom, puis le titre sur toute la largeur (2 lignes) ; dessous : « En ce moment », entreprises, boutons et les études */}
        <p className="d-kicker"><span className="d-kicker-sq" />Thomas Reynier · Product Designer · Paris · Freelance &amp; CDI</p>
        <div className="ax-hero-title">
          <Heading level={1} type="display-1">
            Des design systems multimarques, et les outils IA qui les font vivre<span className="d-sq" />
          </Heading>
        </div>
        <div className="home-hero-grid">
          <div className="hero-copy">
            {/* Version C : l'action principale, juste sous le titre */}
            {aiHero && (
              <div className="c-ai">
                <button type="button" className="c-ai-trigger" onClick={openSpotlight} aria-haspopup="dialog">
                  <AutoAwesomeOutlined sx={{ fontSize: 18 }} />
                  <span>Posez-moi une question, ou collez une offre d'emploi…</span>
                  <kbd>⌘K</kbd>
                </button>
                <div className="c-ai-chips">
                  {SUGGESTIONS.map(q => <button key={q} type="button" onClick={() => askAI(q)}>{q}</button>)}
                </div>
                <p className="d-drop-hint"><span className="d-sq-sm" />Vous avez l'offre en PDF ? Glissez-la n'importe où sur la page.</p>
              </div>
            )}
            {/* « En ce moment » et les entreprises, à la place des 3 puces et des 3 chiffres (audit du 2026-12-24) */}
            <p className="d-hero-now"><b>En ce moment :</b> Design System Manager du groupe Etam (Etam, Undiz, Maison 123). Avant : 4 ans de product design, du SaaS B2B au retail.</p>
            <ul className="d-hero-logos" aria-label="Entreprises">
              {HERO_COMPANIES.map(c => (
                <li key={c.name}><img src={c.logo} alt="" />{c.name}</li>
              ))}
            </ul>
            <div className={`hero-ctas${aiHero ? ' is-c' : ''}`}>
              <Button label="Voir mes projets" variant="primary" size="lg" icon={<GridViewOutlined sx={{ fontSize: 16 }} />} onClick={() => scrollTo('projets')} />
              {/* Le matching dès le hero : c'est l'atout du site (audit du 2026-11-28) ; LinkedIn reste dans Contact */}
              <Button
                label="Tester le matching IA"
                variant="secondary"
                size="lg"
                href="/fonctionnalite-ia"
                icon={<AutoAwesomeOutlined sx={{ fontSize: 16 }} />}
              />
            </div>
          </div>
          {/* Le travail à la place du glyphe décoratif : les deux études, cliquables */}
          <div className="home-hero-image d-hero-work">
            {PROJECTS.map((p, i) => (
              <RouterLink key={p.name} to={p.href} className={`d-hero-shot d-hero-shot-${i + 1}`} onClick={() => trackEvent.caseStudyOpen?.(p.name)}>
                <img src={p.thumb} alt="" />
                <span className="d-hero-shot-cap"><img src={p.logo} alt="" /><b>{p.name}</b>Lire l’étude<ArrowForwardRounded aria-hidden="true" /></span>
              </RouterLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Projets ───────────────────────────────────────────────────────────────────

function SectionTitle({ eyebrow, title, intro }) {
  return (
    <VStack gap={2}>
      <p className="section-label">{eyebrow}</p>
      <Heading level={2} type="display-3">{title}</Heading>
      {intro && <Text color="secondary">{intro}</Text>}
    </VStack>
  );
}

function Projects() {
  // Audit du 2026-12-24 : la mission Etam en cours en bandeau, en premier (demande de Thomas),
  // qui invite à prendre contact ; puis les 2 études en grandes cartes.
  // L'étude sous code n'est pas sur l'accueil : elle reste accessible par son lien /case/pepyte-signature.
  const e = UPCOMING_PROJECT;
  return (
    <section id="projets" className="ax-container ax-section">
      <VStack gap={6}>
        <SectionTitle eyebrow="Études de cas" title="Mes derniers projets" />
        <div className="d-upcoming">
          <img className="d-upcoming-logo ax-logo-invert" src={e.logo} alt="" />
          <div className="d-upcoming-text">
            <p className="d-upcoming-meta">
              <Badge label="En cours" variant="neutral" />
              <span><b>{e.name}</b> · {e.role} · {e.date}</span>
            </p>
            <p className="d-upcoming-desc">{e.desc}</p>
          </div>
          <div className="d-upcoming-cta">
            <p>{e.note}</p>
            <Button label="Me contacter" variant="secondary" href="#contact" onClick={() => trackEvent.contactClick('projects_etam')} />
          </div>
        </div>
        <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
          {PROJECTS.map(p => <ProjectCard key={p.name} project={p} />)}
        </Grid>
      </VStack>
    </section>
  );
}

// ── Matching IA ───────────────────────────────────────────────────────────────

function Matching() {
  // Revue du 2026-12-28 : on montre un extrait de vrai résultat plutôt que 3 étapes, et un exemple se lance en un clic
  return (
    <Section variant="muted">
      <div id="fonctionnalite-ia" className="ax-container ax-section d-match">
        <VStack gap={5}>
          <VStack gap={3}>
            <p className="section-label">Matching IA</p>
            <Heading level={2} type="display-3">Collez une offre : l'IA montre ce qui correspond<span className="d-sq" /></Heading>
            <Text color="secondary">En quelques secondes, chaque exigence de l'offre face à une preuve tirée de mes études, et ce qui manque. Résultat à exporter en PDF.</Text>
          </VStack>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Button label="Tester avec votre offre" variant="primary" size="lg" href="/fonctionnalite-ia" icon={<AutoAwesomeOutlined sx={{ fontSize: 16 }} />} />
            <RouterLink className="d-match-try" to="/fonctionnalite-ia" state={{ offre: MATCHING_EXAMPLES[0].text }}>
              Essayer avec un exemple<ArrowForwardRounded aria-hidden="true" />
            </RouterLink>
          </HStack>
          <p className="d-drop-hint"><span className="d-sq-sm" />Ou déposez l'offre en PDF n'importe où sur la page.</p>
        </VStack>
        <figure className="d-match-preview" aria-label="Extrait d'un résultat">
          <figcaption>Exemple · Offre de Design System Manager</figcaption>
          <ol>
            {MATCHING_PREVIEW.map(row => (
              <li key={row.req}>
                <p className="d-match-req">« {row.req} »</p>
                <p className="d-match-proof"><img src={row.logo} alt="" /><span><b>{row.name}</b> · {row.proof}</span></p>
              </li>
            ))}
          </ol>
          <p className="d-match-gap">Et la liste de ce que l'offre demande que mon portfolio ne montre pas.</p>
        </figure>
      </div>
    </Section>
  );
}

// ── Expertises ────────────────────────────────────────────────────────────────

// « **15 recruteurs** impliqués » → le chiffre en gras, le reste en texte courant
function Emphasis({ text }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

function Expertises() {
  // Les 4 expertises avec leurs preuves, la méthodologie IA, les outils (rangés par usage), les langues,
  // puis un appel au contact. Audit du 2026-12-24 : chiffres en gras, liens vers la bonne partie de l'étude,
  // preuves cliquables plus visibles, méthodologie plus compacte, ligne « Aussi » retirée.
  return (
    <section id="competences" className="ax-container ax-section">
      <VStack gap={6}>
        <SectionTitle eyebrow="Expertises" title="Ce que je fais, et où je l'ai prouvé" />
        <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
          {CORE_SKILLS.map(skill => (
            <Card key={skill} padding={6} height="100%">
              <VStack gap={4}>
                <Heading level={3} className="d-skill-title">{skill}</Heading>
                <VStack gap={3}>
                  {(SKILL_PROJECTS[skill] || []).filter(p => !p.locked).map(p => {
                    const body = (
                      <>
                        <img src={p.logo} alt="" className={p.framed ? 'is-framed' : undefined} />
                        <span><b>{p.name}</b><small><Emphasis text={p.desc} /></small></span>
                      </>
                    );
                    // Sans étude publique (Etam), la preuve n'est pas un lien : pas de flèche, pas de survol.
                    return p.url
                      ? <a key={p.name + p.desc} className="d-proof" href={p.url}>{body}<ArrowForwardRounded className="d-proof-arrow" aria-hidden="true" /></a>
                      : <div key={p.name + p.desc} className="d-proof is-static">{body}</div>;
                  })}
                </VStack>
              </VStack>
            </Card>
          ))}
        </Grid>
        {/* Méthodologie IA : 4 étapes en une bande, puis le témoignage qui la prouve, avec son autrice */}
        <div className="d-method">
          <div className="d-method-head">
            <Heading level={3} className="d-skill-title">Méthodologie IA</Heading>
            <p>L'IA accélère, le designer garde la main.</p>
          </div>
          <ol className="d-method-steps">
            {AI_METHOD.map((m, i) => (
              <li key={m.title}>
                <b><span className="d-method-num">{String(i + 1).padStart(2, '0')}</span>{m.title}</b>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
          <a className="d-method-quote" href={AI_METHOD_PROOF.url}>
            <img src={AI_METHOD_PROOF.avatar} alt="" />
            <span>
              <q>{AI_METHOD_PROOF.quote}</q>
              <small>{AI_METHOD_PROOF.author}, {AI_METHOD_PROOF.role}</small>
            </span>
            <ArrowForwardRounded className="d-proof-arrow" aria-hidden="true" />
          </a>
        </div>
        <dl className="d-exp-lines">
          {TOOL_GROUPS.map(g => (
            <div key={g.cat}>
              <dt>{g.label}</dt>
              <dd className="d-tools">
                {TOOLS.filter(t => t.cat === g.cat).map(t => <span key={t.name}>{t.logo && <img className="ax-tool-logo" src={t.logo} alt="" />}{t.name}</span>)}
              </dd>
            </div>
          ))}
          <div>
            <dt>Langues</dt>
            <dd className="d-langs">
              <span><img className="d-flag" src="/images/flags/fr.svg" alt="" />Français <small>natif</small></span>
              <span><img className="d-flag" src="/images/flags/gb.svg" alt="" />Anglais <small>professionnel</small></span>
            </dd>
          </div>
        </dl>
        {/* Fin de section : transformer l'intérêt en prise de contact */}
        <div className="d-exp-cta">
          <p>Un design system à structurer, ou l'IA à intégrer dans votre équipe design ?</p>
          <Button label="Parlons-en" variant="primary" href="#contact" onClick={() => trackEvent.contactClick('expertises')} />
        </div>
      </VStack>
    </section>
  );
}

// ── Témoignages ───────────────────────────────────────────────────────────────

function Testimonials() {
  // Audit du 2026-12-24 : logo à côté de l'auteur (plus de ligne vide), la phrase mise en avant
  // en gras dans le texte complet (on voit que c'est un extrait exact), un lien vers l'étude liée,
  // des liens LinkedIn explicites, et des avatars au même traitement (photos en noir et blanc).
  return (
    <section id="recommandations" className="ax-container ax-section">
      <VStack gap={6}>
        <SectionTitle eyebrow="Références" title="Témoignages de mes collaborateurs" />
        <Grid columns={{ minWidth: 300, max: 2 }} gap={4}>
          {TESTIMONIALS.map(t => (
            <div key={t.name} className={t.featured ? 'ax-featured' : undefined}>
              <Card padding={6} height="100%">
                <div className="d-testi">
                  {/* Pas d'étoiles : c'est une recommandation, pas un avis client (audit du 2026-11-28) */}
                  <Heading level={3} className="d-testi-key">{t.keyquote}</Heading>
                  <Blockquote><Emphasis text={t.quote} /></Blockquote>
                  <div className="d-testi-foot">
                    <div className="d-testi-author">
                      <Avatar src={t.avatar} name={t.name} size="md" tooltip={false} />
                      <span>
                        <b>{t.name}</b>
                        <small><img className="d-testi-logo" src={t.logo} alt="" />{t.role}</small>
                      </span>
                    </div>
                    <div className="d-testi-links">
                      <a href={t.caseHref} className="d-testi-case">{t.caseLabel}<ArrowForwardRounded aria-hidden="true" /></a>
                      <Link href={t.li} isExternalLink isStandalone>Voir son profil</Link>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </Grid>
        <p className="d-testi-more">
          <Link href={CONTACT.linkedinRecommendations} isExternalLink isStandalone>Toutes mes recommandations sur LinkedIn</Link>
        </p>
      </VStack>
    </section>
  );
}

// ── Contact & footer ──────────────────────────────────────────────────────────

function Contact() {
  // Audit du 2026-12-24 : un bloc de fin inversé (noir en clair, blanc en sombre) sur toute la largeur.
  // L'adresse en grand : un clic la copie (le mail ne s'ouvre plus d'office, souvent non configuré).
  // Deux lignes selon la demande (CDI, freelance), la disponibilité et un visage à côté de l'appel au contact.
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    trackEvent.contactClick('contact_copy');
    if (await copyText(CONTACT.email, 'Adresse copiée')) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };
  return (
    <section id="contact" className="d-contact">
      <div className="ax-container d-contact-inner">
        <div className="d-contact-head">
          <p className="d-contact-label">Contact</p>
          <h2 className="d-contact-title">Travaillons ensemble<span className="d-sq" /></h2>
          <p className="d-contact-status"><span className="d-contact-dot" aria-hidden="true" />À l’écoute · Paris ou à distance</p>
          <div className="d-contact-me">
            <img src="/images/profile-thumb.jpg" alt="" />
            <span><b>Thomas Reynier</b><small>Product Designer · Design System Manager</small></span>
          </div>
        </div>
        <div className="d-contact-body">
          <button type="button" className="d-contact-email" onClick={copy}>
            <span className="d-contact-address">{CONTACT.email}</span>
            <span className="d-contact-hint">
              {copied ? <><CheckRounded aria-hidden="true" />Adresse copiée</> : <><ContentCopyOutlined aria-hidden="true" />Cliquer pour copier l’adresse</>}
            </span>
          </button>
          <a className="d-contact-mail" href={CONTACT.mailto} onClick={() => trackEvent.contactClick('contact_section')}>
            <MailOutlined aria-hidden="true" />Ou écrire un mail
          </a>
          <ul className="d-contact-intents">
            <li>
              <span><b>Un poste en CDI ?</b><small>Envoyez-moi l’offre et le contexte de l’équipe.</small></span>
              <a className="d-contact-btn" href={CONTACT.cv} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent.cvDownload?.()}>
                <FileDownloadOutlined aria-hidden="true" />Mon CV (PDF)
              </a>
            </li>
            <li>
              <span><b>Une mission freelance ?</b><small>Décrivez-moi le besoin et le calendrier.</small></span>
              <a className="d-contact-btn" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent.linkedinClick('contact_section')}>
                <LinkedIn aria-hidden="true" />Mon profil LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
