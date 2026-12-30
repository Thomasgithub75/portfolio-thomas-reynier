import { useContext, useEffect, useState } from 'react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Blockquote } from '@astryxdesign/core/Blockquote';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { ToggleButton, ToggleButtonGroup } from '@astryxdesign/core/ToggleButton';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import WidgetsOutlinedIcon from '@mui/icons-material/WidgetsOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import AstryxPage from '../layouts/AstryxPage';
import { Tile2048 } from '../components/Game2048/Tile2048';
import '../components/Game2048/Game2048.css';
import GameTeaser from '../components/GameTeaser/GameTeaser';
import AccessGate from '../components/AccessGate/AccessGate';
import ProjectCard from '../components/ProjectCard/ProjectCard';
import StreamingText from '../components/StreamingText/StreamingText';
import Intro from '../components/Intro/Intro';
import Logo from '../components/Logo/Logo';
import { SiteContext } from '../components/Spotlight/SiteContext';
import { showToast } from '../components/Toast/toast';
import { PROJECTS, UPCOMING_PROJECT } from '../data/home';
import './DesignSystem.css';

// Documentation du design system du site : Astryx (thème « portfolio », theme/astryxTheme.js)
// + les composants maison. Page privée pour l'instant (mot de passe) ; refonte du 2026-12-23 pour la rendre lisible
// par un recruteur : intro et chiffres, identité tirée du logo, composants récents, usage avec l'IA.

const PASSWORD = import.meta.env.VITE_DS_PASSWORD || 'thomas2026';

export default function DesignSystem() {
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem('ds_auth') === '1');
  if (!unlocked) {
    return (
      <AccessGate
        title="Design System"
        description="Accès réservé — entrez le mot de passe."
        placeholder="Mot de passe"
        errorMessage="Mot de passe incorrect"
        check={pwd => pwd === PASSWORD}
        onUnlock={() => { localStorage.setItem('ds_auth', '1'); setUnlocked(true); }}
      />
    );
  }
  return <DesignSystemContent />;
}

// ── Structure de la page ─────────────────────────────────────────────────────

function DocSection({ id, label = 'Composant Astryx', title, subtitle, children }) {
  return (
    <section id={id} className="ds-section">
      <VStack gap={4}>
        <VStack gap={1}>
          <p className="section-label">{label}</p>
          <Heading level={2} type="display-3">{title}</Heading>
          {subtitle && <Text color="secondary">{subtitle}</Text>}
        </VStack>
        {children}
      </VStack>
    </section>
  );
}

function Demo({ label, children }) {
  return (
    <VStack gap={2}>
      {label && <Text type="label" color="secondary">{label}</Text>}
      <HStack gap={2} wrap="wrap" vAlign="center">{children}</HStack>
    </VStack>
  );
}

function Usage({ items, code }) {
  return (
    <Card padding={5} variant="muted">
      <VStack gap={3}>
        <Text type="label" color="secondary">Règles d'usage</Text>
        <ul className="ds-usage">
          {items.map(item => <li key={item}><Text>{item}</Text></li>)}
        </ul>
        {code && <CodeBlock code={code} language="jsx" />}
      </VStack>
    </Card>
  );
}

// ── Tokens ───────────────────────────────────────────────────────────────────

const COLOR_GROUPS = [
  { label: 'Surfaces', tokens: ['--color-background-body', '--color-background-card', '--color-background-muted', '--color-background-inverted'] },
  { label: 'Texte & icônes', tokens: ['--color-text-primary', '--color-text-secondary', '--color-text-accent', '--color-on-accent'] },
  { label: 'Accent & bordures', tokens: ['--color-accent', '--color-accent-muted', '--color-border', '--color-border-emphasized', '--color-border-accent'] },
  { label: 'Marque', tokens: ['--color-brand', '--color-ink', '--color-paper', '--color-status-online'] },
  { label: 'Verre & voiles', tokens: ['--color-glass', '--color-glass-border', '--color-on-glass', '--color-on-glass-secondary', '--color-scrim', '--color-scrim-soft'] },
  { label: 'Catégories (badges)', tokens: ['--color-background-blue', '--color-background-purple', '--color-background-teal', '--color-background-orange'] },
  { label: 'Jeu 2048', tokens: ['--color-game-tile-1', '--color-game-tile-4', '--color-game-tile-7', '--color-game-tile-10', '--color-game-tile-11', '--color-game-overlay'] },
];
const RADII = ['--radius-mark', '--radius-inner', '--radius-element', '--radius-container', '--radius-page', '--radius-full'];
const SPACING = ['--spacing-0-5', '--spacing-1', '--spacing-1-5', '--spacing-2', '--spacing-2-5', '--spacing-3', '--spacing-3-5', '--spacing-4', '--spacing-5', '--spacing-6', '--spacing-8', '--spacing-10', '--spacing-12', '--spacing-14', '--spacing-16', '--spacing-20', '--spacing-24', '--spacing-30', '--spacing-36'];
const TEXT_SIZES = ['--text-2xs', '--text-xs', '--text-sm', '--text-md', '--text-base', '--text-lg', '--text-xl', '--text-2xl', '--text-3xl', '--text-4xl', '--text-5xl', '--text-6xl'];
const SHADOWS = ['--shadow-soft', '--shadow-raised', '--shadow-raised-hover', '--shadow-overlay', '--shadow-glass'];

// Valeur résolue d'un token dans le thème courant (clair ou sombre)
function useTokenValues(names) {
  const [values, setValues] = useState({});
  useEffect(() => {
    const read = () => {
      const root = document.querySelector('.ax-page');
      if (!root) return;
      const probe = document.createElement('div');
      root.appendChild(probe);
      const next = {};
      for (const name of names) {
        probe.style.color = `var(${name})`;
        if (name.startsWith('--color-')) next[name] = getComputedStyle(probe).color;
        else if (name.startsWith('--spacing-')) { probe.style.width = `var(${name})`; next[name] = getComputedStyle(probe).width; }
        else if (name.startsWith('--text-')) { probe.style.fontSize = `var(${name})`; next[name] = getComputedStyle(probe).fontSize; }
        else next[name] = getComputedStyle(root).getPropertyValue(name).trim();
      }
      probe.remove();
      setValues(next);
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true });
    return () => obs.disconnect();
  }, [names]);
  return values;
}

const ALL_COLOR_TOKENS = COLOR_GROUPS.flatMap(g => g.tokens);

function Colors() {
  const values = useTokenValues(ALL_COLOR_TOKENS);
  return (
    <DocSection id="couleurs" label="Fondations" title="Couleurs" subtitle="Chaque token a une valeur claire et une valeur sombre : bascule le mode (en haut à droite) pour les voir changer.">
      {COLOR_GROUPS.map(group => (
        <VStack key={group.label} gap={2}>
          <Text type="label" color="secondary">{group.label}</Text>
          <Grid columns={{ minWidth: 180, max: 4 }} gap={3}>
            {group.tokens.map(name => (
              <div key={name} className="ds-swatch">
                <span className="ds-swatch-color" style={{ background: `var(${name})` }} />
                <VStack gap={0} padding={3}>
                  <Text size="sm" weight="semibold" maxLines={1}>{name.replace('--color-', '')}</Text>
                  <Text type="code" size="xsm" color="secondary">{values[name] || '…'}</Text>
                </VStack>
              </div>
            ))}
          </Grid>
        </VStack>
      ))}
      <Usage
        items={[
          'Toujours passer par un token (var(--color-…)) : jamais de couleur en dur, ni dans le CSS ni dans une page.',
          'Une seule source : theme/astryxTheme.js, en paires [clair, sombre]. Le CSS maison utilise les mêmes tokens que les composants Astryx.',
          'Le rouge du logo (--color-brand) est réservé au carré : puces, fin des titres, bouton principal, contour de focus. Jamais en fond ni en texte courant.',
          'Encre et papier (--color-ink, --color-paper) ne s\'inversent pas avec le mode : bouton blanc de la barre flottante, fond blanc des captures.',
          'Le verre sombre (--color-glass) est la seule surface translucide : barre flottante, toast, bulle de sélection, fermeture de la lightbox.',
        ]}
      />
    </DocSection>
  );
}

function Typography() {
  return (
    <DocSection id="typographie" label="Fondations" title="Typographie" subtitle="Bricolage Grotesque pour les titres, Instrument Sans pour le texte.">
      <Card padding={6}>
        <VStack gap={4}>
          <VStack gap={0.5}><Text type="supporting">Heading · display-1 — titre du hero</Text><Heading level={3} type="display-1">Product Designer</Heading></VStack>
          <VStack gap={0.5}><Text type="supporting">Heading · display-2 — titre d'étude de cas</Text><Heading level={3} type="display-2">Weborama</Heading></VStack>
          <VStack gap={0.5}><Text type="supporting">Heading · display-3 — titre de section</Text><Heading level={3} type="display-3">Mes derniers projets</Heading></VStack>
          <VStack gap={0.5}><Text type="supporting">Heading · level 3 — titre de carte</Text><Heading level={3}>Pepyte</Heading></VStack>
          <Divider />
          <VStack gap={0.5}><Text type="supporting">Text · large</Text><Text type="large">La recherche oriente mes décisions.</Text></VStack>
          <VStack gap={0.5}><Text type="supporting">Text · body</Text><Text>Audit de 974 composants et ateliers de co-construction.</Text></VStack>
          <VStack gap={0.5}><Text type="supporting">Text · label</Text><Text type="label">Compétences</Text></VStack>
          <VStack gap={0.5}><Text type="supporting">Text · supporting</Text><Text type="supporting">26 mois · Figma · Notion</Text></VStack>
          <VStack gap={0.5}><Text type="supporting">section-label (maison)</Text><p className="section-label">Études de cas</p></VStack>
        </VStack>
      </Card>
      <TextScale />
      <Usage
        items={[
          'Titres : Heading avec un level (structure du document) et un type display-1/2/3 pour la taille.',
          'Les tailles display sont fluides : tokens --text-display-1-size à 3, réglés dans theme/astryxTheme.js.',
          'Autres tailles fluides du CSS maison : --text-heading-fluid-size (H2 par défaut), --text-contact-title-size et --text-contact-address-size (bloc Contact).',
          'Texte : Text avec un type sémantique (body, large, label, supporting) plutôt que des tailles à la main.',
          'CSS maison (hero, études de cas, barres) : l\'échelle --text-* ci-dessus. Une taille hors échelle s\'ajoute au thème, pas à la page.',
        ]}
      />
    </DocSection>
  );
}

function TextScale() {
  const values = useTokenValues(TEXT_SIZES);
  return (
    <VStack gap={2}>
      <Text type="label" color="secondary">Échelle du CSS maison (--text-*)</Text>
      <VStack gap={1}>
        {TEXT_SIZES.map(name => (
          <HStack key={name} gap={4} vAlign="center">
            <span className="ds-scale-name"><Text type="code" size="xsm" color="secondary">{name.replace('--', '')} · {values[name] || '…'}</Text></span>
            <span className="ds-text-sample" style={{ fontSize: `var(${name})` }}>Design systems</span>
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
}

function Spacing() {
  const values = useTokenValues(SPACING);
  return (
    <DocSection id="espacements" label="Fondations" title="Espacements" subtitle="La grille de 4 px d'Astryx, complétée des pas dont le site a besoin.">
      <VStack gap={1}>
        {SPACING.map(name => (
          <HStack key={name} gap={4} vAlign="center">
            <span className="ds-scale-name"><Text type="code" size="xsm" color="secondary">{name.replace('--', '')} · {values[name] || '…'}</Text></span>
            <span className="ds-spacing-bar" style={{ width: `var(${name})` }} />
          </HStack>
        ))}
      </VStack>
      <Usage
        items={[
          'Le nom suit la règle d\'Astryx : n × 4 px (spacing-4 = 16 px, spacing-2-5 = 10 px).',
          'Padding, marges et gaps passent tous par un token. Seuls 0 et le filet de 1 px s\'écrivent en dur.',
          'Une valeur hors grille (7 px, 18 px) s\'arrondit au pas le plus proche plutôt que d\'ajouter un token.',
        ]}
      />
    </DocSection>
  );
}

function Shadows() {
  return (
    <DocSection id="ombres" label="Fondations" title="Ombres">
      <Grid columns={{ minWidth: 160, max: 5 }} gap={4}>
        {SHADOWS.map(name => (
          <VStack key={name} gap={2}>
            <span className={`ds-shadow${name === '--shadow-glass' ? ' is-glass' : ''}`} style={{ boxShadow: `var(${name})` }} />
            <Text size="sm" weight="semibold">{name.replace('--shadow-', '')}</Text>
          </VStack>
        ))}
      </Grid>
      <Usage
        items={[
          'soft : pastille posée sur la photo. raised : carte au repos ; raised-hover : la même au survol.',
          'overlay : ce qui passe au-dessus de la page (recherche, lightbox). glass : surfaces en verre sombre.',
        ]}
      />
    </DocSection>
  );
}

function Radii() {
  const values = useTokenValues(RADII);
  return (
    <DocSection id="rayons" label="Fondations" title="Rayons">
      <HStack gap={4} wrap="wrap">
        {RADII.map(name => (
          <VStack key={name} gap={1}>
            <span className="ds-radius" style={{ borderRadius: `var(${name})` }} />
            <Text size="sm" weight="semibold">{name.replace('--radius-', '')}</Text>
            <Text type="code" size="xsm" color="secondary">{values[name] || '…'}</Text>
          </VStack>
        ))}
      </HStack>
      <Usage items={['Les coins reprennent ceux du logo (22 % du carré), ramenés à la taille des composants.', 'mark (2 px) : petites marques (drapeaux, carrés de marque, curseur de frappe, feuille de la lettre).', 'inner (6 px) : badges, kbd, petites pastilles. element (11 px) : boutons, champs, vignettes.', 'container (16 px) : cartes. page (28 px) : grands panneaux. full : pilules, avatars.']} />
    </DocSection>
  );
}

// ── Astryx : la base du site ────────────────────────────────────────────────

const ASTRYX_URL = 'https://github.com/meta/astryx';
const ASTRYX_LAYERS = [
  ['Ce que je reprends', "26 composants Astryx : boutons, champs, cartes, badges, typographie, mise en page. L'accessibilité et le mode sombre viennent avec."],
  ["Ce que j'adapte", 'Un thème « portfolio » : 67 tokens de couleur en paires clair / sombre, les espacements, les tailles de texte, mes deux polices, les boutons et les coins du logo.'],
  ["Ce que j'ajoute", "21 composants maison pour ce qu'Astryx ne couvre pas : la recherche ⌘K, les cartes projet, l'intro, l'inspecteur, le jeu 2048…"],
];

// Figma ↔ Astryx : la méthode, décrite sans projet client (2026-12-23)
const FIGMA_MAP = [
  ['Variable', 'text/primary · modes Light et Dark', 'Token', '--color-text-primary : [clair, sombre]'],
  ['Style de texte', 'Titre · display-2', 'Composant', '<Heading type="display-2">'],
  ['Composant', 'Button · Primary · Large', 'Composant', '<Button variant="primary" size="lg">'],
];

function FigmaLink() {
  return (
    <VStack gap={3}>
      <VStack gap={1}>
        <Heading level={3}>Figma et Astryx : une seule source</Heading>
        <Text color="secondary">La bibliothèque Figma reprend les mêmes tokens, les mêmes styles de texte et les mêmes composants que le code Astryx, avec les mêmes noms. Ce qui est dessiné correspond exactement à ce qui est construit.</Text>
      </VStack>
      <div className="ds-map" role="table" aria-label="Correspondance entre Figma et Astryx">
        <div className="ds-map-row is-head" role="row"><span role="columnheader">Dans Figma</span><span aria-hidden="true" /><span role="columnheader">Dans le code (Astryx)</span></div>
        {FIGMA_MAP.map(([fk, fv, ck, cv]) => (
          <div key={fv} className="ds-map-row" role="row">
            <span role="cell"><Text type="supporting"><span className="ds-map-src">Figma · </span>{fk}</Text><code>{fv}</code></span>
            <span className="ds-map-arrow" aria-hidden="true">↔</span>
            <span role="cell"><Text type="supporting"><span className="ds-map-src">Code · </span>{ck}</Text><code>{cv}</code></span>
          </div>
        ))}
      </div>
      <Usage
        items={[
          'Chaque couleur est une variable Figma avec un mode clair et un mode sombre, comme le token Astryx correspondant : on bascule un écran en sombre en un clic.',
          "Jamais de valeur tapée à la main, jamais de composant détaché : une couleur qui change, change partout, dans Figma et dans le code.",
          "Il manque un composant ? On l'assemble d'abord avec ceux qui existent ; sinon il est créé dans Figma et dans le code en même temps.",
          'Résultat : la recette design compare deux versions qui parlent la même langue, et l\'IA passe de la maquette au code sans traduire.',
        ]}
      />
    </VStack>
  );
}

function AstryxBase() {
  return (
    <DocSection id="astryx" label="La base" title="Construit sur Astryx" subtitle="Astryx est le design system open source de Meta (licence MIT) : des composants React accessibles, entièrement personnalisables, et pensés pour être utilisés par des agents IA.">
      <Grid columns={{ minWidth: 240, max: 3 }} gap={3}>
        {ASTRYX_LAYERS.map(([title, text], i) => (
          <Card key={title} padding={5} variant={i === 1 ? 'default' : 'muted'}>
            <VStack gap={2}>
              <p className="section-label">{String(i + 1).padStart(2, '0')}</p>
              <Text weight="semibold">{title}</Text>
              <Text type="supporting">{text}</Text>
            </VStack>
          </Card>
        ))}
      </Grid>
      <Usage
        items={[
          "Pourquoi Astryx : un design system lisible par l'IA. Sa documentation s'écrit dans les consignes de Claude Code, qui réutilise les bons composants au lieu d'en inventer.",
          'Le thème part du thème neutre d\'Astryx et ne change que ce qui fait l\'identité du site : on garde les mises à jour d\'Astryx sans rien casser.',
          "Une règle simple : un composant Astryx d'abord ; un composant maison seulement si Astryx ne le couvre pas, et il est alors documenté sur cette page.",
        ]}
        code={`import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

export const portfolioTheme = defineTheme({
  name: 'portfolio',
  extends: neutralTheme,            // la base Astryx
  typography: { heading: { family: 'Bricolage Grotesque' }, body: { family: 'Instrument Sans' } },
  tokens: { '--color-accent': [brand.ink, brand.paper] /* [clair, sombre] */ },
});`}
      />
      <HStack><Link href={ASTRYX_URL} isExternalLink isStandalone>Astryx sur GitHub</Link></HStack>
      <Divider />
      <FigmaLink />
    </DocSection>
  );
}

// ── Identité ─────────────────────────────────────────────────────────────────

function Identity() {
  return (
    <DocSection id="identite" label="Fondations" title="Identité : tout part du logo" subtitle="Le glyphe et son carré rouge donnent les règles de tout le site.">
      <Grid columns={{ minWidth: 260, max: 2 }} gap={4}>
        <Card padding={6}>
          <VStack gap={3}>
            <HStack gap={3} vAlign="end"><Logo size={64} /><Logo size={40} /><Logo size={24} /></HStack>
            <Text weight="semibold">Le logo</Text>
            <Text type="supporting">Un glyphe et un carré rouge, dans un carré aux coins arrondis à 22 %. Ces coins se retrouvent sur tout ce qui se clique.</Text>
          </VStack>
        </Card>
        <Card padding={6}>
          <VStack gap={3}>
            <HStack gap={3} vAlign="center" wrap="wrap">
              <Heading level={3} type="display-3">Titre<span className="d-sq" /></Heading>
              <Button label="Voir mes projets" variant="primary" size="sm" />
              <span className="spot-pill ds-pill-static"><span className="spot-pill-sq" />Ton parcours</span>
            </HStack>
            <Text weight="semibold">Le carré rouge</Text>
            <Text type="supporting">Le seul rouge du site : il termine les titres, marque le bouton principal et la page active, et signale ce qui part à l'IA.</Text>
          </VStack>
        </Card>
        <Card padding={6}>
          <VStack gap={3}>
            <div className="ds-modes" aria-hidden="true"><span className="is-light">Aa</span><span className="is-dark">Aa</span></div>
            <Text weight="semibold">Noir et blanc francs</Text>
            <Text type="supporting">En clair, l'encre noire sur fond blanc ; en sombre, l'inverse. La couleur reste rare : le carré rouge, les badges, les tuiles du jeu.</Text>
          </VStack>
        </Card>
        <Card padding={6}>
          <VStack gap={3}>
            <div className="ds-amb d-ambiance" aria-hidden="true"><Logo size={40} /></div>
            <Text weight="semibold">Points et halo</Text>
            <Text type="supporting">La grille de points et le halo rouge du haut de l'accueil, repris sur les études, le contact et la recherche.</Text>
          </VStack>
        </Card>
      </Grid>
      <Usage items={["Le rouge ne sert qu'au carré : jamais pour un texte ou un fond.", 'Une seule surface translucide, le verre sombre : barre flottante, message, bulle de sélection.', 'La hiérarchie passe par la typographie et les contrastes, pas par la couleur.']} />
    </DocSection>
  );
}

// ── Composants Astryx ────────────────────────────────────────────────────────

function Buttons() {
  return (
    <DocSection id="button" title="Button & IconButton" subtitle="Primary (aplat d'encre et carré rouge) · Secondary (contour d'encre) · Ghost.">
      <Demo label="Variantes">
        <Button label="Voir mes projets" variant="primary" icon={<GridViewOutlinedIcon sx={{ fontSize: 16 }} />} />
        <Button label="LinkedIn" variant="secondary" icon={<LinkedInIcon sx={{ fontSize: 16 }} />} />
        <Button label="Exporter en PDF" variant="ghost" />
        <Button label="Désactivé" variant="primary" isDisabled />
        <Button label="Chargement" variant="primary" isLoading />
      </Demo>
      <Demo label="Tailles">
        <Button label="Petit" variant="primary" size="sm" />
        <Button label="Moyen" variant="primary" />
        <Button label="Grand" variant="primary" size="lg" />
      </Demo>
      <Demo label="IconButton">
        <IconButton label="Email" tooltip="Email" icon={<MailOutlinedIcon sx={{ fontSize: 18 }} />} variant="ghost" />
        <IconButton label="LinkedIn" tooltip="LinkedIn" icon={<LinkedInIcon sx={{ fontSize: 18 }} />} variant="ghost" />
        <IconButton label="Télécharger" tooltip="Télécharger mon CV" icon={<FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />} variant="secondary" />
      </Demo>
      <Usage
        items={[
          'Un seul bouton primary par zone : l\'action principale.',
          'href transforme le bouton en lien (contact, LinkedIn) ; target="_blank" pour un site externe.',
          'IconButton pour une action sans texte : toujours un label (lu par les lecteurs d\'écran) et une infobulle.',
        ]}
        code={`import { Button } from '@astryxdesign/core/Button';

<Button label="Voir mes projets" variant="primary" size="lg"
  icon={<GridViewOutlinedIcon sx={{ fontSize: 16 }} />} onClick={…} />`}
      />
    </DocSection>
  );
}

function Badges() {
  return (
    <DocSection id="badge" title="Badge" subtitle="Rôles, tags projet, catégories d'outils. Toujours en lecture seule.">
      <Demo label="Tags projet">
        {['UX Research', 'Design System', 'Design IA'].map(t => <Badge key={t} label={t} variant="blue" />)}
      </Demo>
      <Demo label="Rôles">
        <Badge label="Design System Manager" variant="teal" />
        <Badge label="Product Designer" variant="purple" />
        <Badge label="Founding Designer IA" variant="orange" />
        <Badge label="Présentée en entretien" icon={<LockOutlinedIcon sx={{ fontSize: 12 }} />} />
      </Demo>
      <Demo label="Outils — Design · Dev · PM">
        <Badge label="Figma" variant="purple" />
        <Badge label="Claude Code" variant="teal" />
        <Badge label="Jira" variant="orange" />
      </Demo>
      <Usage items={['Un badge n\'est jamais cliquable : pour filtrer, utiliser ToggleButton.', 'Une à trois mots maximum.']} />
    </DocSection>
  );
}

function Selection() {
  const [skills, setSkills] = useState(['Design System']);
  const [ton, setTon] = useState('equilibre');
  const [on, setOn] = useState(true);
  return (
    <DocSection id="selection" title="ToggleButton & Switch" subtitle="Filtres de compétences (accueil), choix du ton (lettre), options on/off.">
      <Demo label="ToggleButton — sélection multiple">
        {['UX Research', 'Product Design', 'Design System'].map(s => (
          <ToggleButton key={s} label={s} size="sm" isPressed={skills.includes(s)} onPressedChange={() => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])} />
        ))}
      </Demo>
      <Demo label="ToggleButtonGroup — choix unique">
        <ToggleButtonGroup label="Ton" value={ton} onChange={v => v && setTon(v)} size="sm">
          <ToggleButton value="equilibre" label="Équilibré" />
          <ToggleButton value="formel" label="Formel" />
          <ToggleButton value="concis" label="Concis" />
        </ToggleButtonGroup>
      </Demo>
      <Demo label="Switch">
        <Switch label="Contexte complémentaire" value={on} onChange={setOn} />
      </Demo>
      <Usage items={['Switch pour un choix réversible (afficher un champ, activer une option), jamais pour une action.']} />
    </DocSection>
  );
}

function Fields() {
  const [value, setValue] = useState('');
  const [text, setText] = useState('');
  return (
    <DocSection id="champs" title="TextInput & TextArea" subtitle="Formulaires du matching IA, de la lettre et des écrans d'accès.">
      <Grid columns={{ minWidth: 260, max: 2 }} gap={4}>
        <TextInput label="Entreprise" placeholder="Ex : Weborama" value={value} onChange={setValue} width="100%" />
        <TextInput label="Code d'accès" type="password" placeholder="Code d'accès" value="" onChange={() => {}} status={{ type: 'error', message: 'Code incorrect.' }} statusVariant="detached" width="100%" />
      </Grid>
      <TextArea label="Votre offre d'emploi" placeholder="Collez l'offre complète ici…" value={text} onChange={setText} rows={4} />
      <Usage items={['Toujours un label (masquable avec isLabelHidden) : il est lu par les lecteurs d\'écran.', 'Les erreurs passent par status, pas par un texte rouge à part.']} />
    </DocSection>
  );
}

function Content() {
  return (
    <DocSection id="contenu" title="Card, Avatar, Blockquote, Link, Divider" subtitle="Cartes projet et témoignages, liens, séparateurs.">
      <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
        <Card padding={6}>
          <VStack gap={3}>
            <Text color="accent">★★★★★</Text>
            <Blockquote>Thomas a su faire de l'IA un véritable allié stratégique.</Blockquote>
            <HStack gap={2} vAlign="center">
              <Avatar src="/images/avatar-donia.png" name="Donia Ben Ghorbal" size="md" tooltip={false} />
              <VStack gap={0}><Text weight="semibold">Donia Ben Ghorbal</Text><Text type="supporting">Lead Product Designer · Weborama</Text></VStack>
            </HStack>
          </VStack>
        </Card>
        <Card padding={6} variant="muted">
          <VStack gap={3}>
            <Link href="/" isStandalone><HStack gap={1} vAlign="center"><ArrowBackIcon sx={{ fontSize: 14 }} />Retour aux projets</HStack></Link>
            <Link href="https://www.linkedin.com/in/thomas-reynier-product-design/" isExternalLink isStandalone>LinkedIn</Link>
            <Divider />
            <Text type="supporting">Card variant « muted » : zones secondaires, carte verrouillée.</Text>
          </VStack>
        </Card>
      </Grid>
      <Usage items={['Card pour un élément autonome (un projet, un témoignage), pas pour découper une page.', 'Link isExternalLink pour un site externe : ouvre un nouvel onglet avec l\'icône.']} />
    </DocSection>
  );
}

// ── Composants maison ────────────────────────────────────────────────────────

const STREAMING_DEMO = [{ text: 'UX' }, { text: ' · ', muted: true }, { text: 'Design System' }, { text: ' · ', muted: true }, { text: 'IA' }];
const STREAMING_TYPOS = [{ at: 9, text: 'n' }, { at: 21, text: 'Product' }];

const TILE_VALUES = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];
const STICKERS_DEMO = [
  { label: 'Matcher une offre', tag: 'IA', icon: <InsightsOutlinedIcon sx={{ fontSize: 24 }} /> },
  { label: 'LinkedIn', icon: <LinkedInIcon sx={{ fontSize: 24 }} /> },
  { label: 'Mon CV', icon: <FileDownloadOutlinedIcon sx={{ fontSize: 24 }} /> },
  { label: 'Design system', tag: 'Bientôt', soon: true, icon: <WidgetsOutlinedIcon sx={{ fontSize: 24 }} /> },
];

function HouseComponents() {
  const { openSpotlight } = useContext(SiteContext);
  const [replay, setReplay] = useState(0);
  const [intro, setIntro] = useState(false);
  return (
    <DocSection id="maison" label="Composants maison" title="Composants maison" subtitle="Ce qu'Astryx ne couvre pas : la signature visuelle du site.">
      <VStack gap={2}>
        <Text type="label" color="secondary">ProjectCard — carte d'étude de cas, et sa variante « Bientôt »</Text>
        <Grid columns={{ minWidth: 260, max: 2 }} gap={4}><ProjectCard project={PROJECTS[1]} /><ProjectCard project={UPCOMING_PROJECT} soon /></Grid>
        <Text type="supporting">Carte entière cliquable · survol : bordure accent, ombre, montée de 4px, zoom de l'illustration, flèche qui glisse. Variante soon : grisée, sans lien, « Bientôt disponible ».</Text>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">Recherche (⌘K) — champ, pastilles et stickers</Text>
        <Text type="supporting">S'ouvre partout avec ⌘K. Les pastilles changent selon la page ; les stickers sont des raccourcis, avec un badge IA ou « Bientôt ».</Text>
        <div className="spot-stickers ds-stickers" aria-hidden="true">
          {STICKERS_DEMO.map((st, i) => (
            <div key={st.label} className={`spot-sticker${st.soon ? ' is-soon' : ''}`}>
              <span className={`spot-stk spot-stk-${i % 4}`}>{st.icon}{st.tag && <span className={`spot-stk-tag${st.soon ? ' is-soon' : ''}`}>{st.tag}</span>}</span>
              <span className="spot-stk-label">{st.label}</span>
            </div>
          ))}
        </div>
        <HStack><Button label="Ouvrir la recherche" variant="secondary" size="sm" icon={<SearchOutlinedIcon sx={{ fontSize: 14 }} />} onClick={openSpotlight} /></HStack>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">StreamingText — sous-titre du hero</Text>
        <StreamingText variant="type" segments={STREAMING_DEMO} typos={STREAMING_TYPOS} replayKey={replay} className="ds-streaming-demo" />
        <HStack><Button label="Rejouer" variant="secondary" size="sm" onClick={() => setReplay(k => k + 1)} /></HStack>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">Pastille « À l'écoute » et message (Toast)</Text>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <div className="ax-status-pill ds-pill"><span className="ax-status-dot" aria-hidden="true" />À l'écoute</div>
          <Button label="Afficher un message" variant="secondary" size="sm" onClick={() => showToast('Adresse copiée')} />
        </HStack>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">Intro — écran d'arrivée</Text>
        <HStack><Button label="Rejouer l'intro" variant="secondary" size="sm" icon={<AutoAwesomeOutlinedIcon sx={{ fontSize: 14 }} />} onClick={() => setIntro(true)} /></HStack>
        {intro && <Intro once={false} onDone={() => setIntro(false)} />}
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">Game2048 et Leaderboard2048 — jeu et classement (page /2048)</Text>
        <HStack gap={2} wrap="wrap">
          {TILE_VALUES.map(v => <div key={v} className="g2048-cell g2048-swatch"><Tile2048 value={v} /></div>)}
        </HStack>
        <Text type="supporting">Tuiles : tokens --color-game-tile-1 à 11, palette « Affiche » (jaune, orange, bleu, violet), puis l'encre pour 1024 et le rouge du logo pour 2048. Les tuiles glissent d'une case à l'autre. Le serveur rejoue chaque partie avant d'enregistrer le score (api/game.js).</Text>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">GameTeaser — invitation au jeu (accueil, avant le contact)</Text>
        <GameTeaser />
        <Text type="supporting">Toute la bande est un lien. Affiche le record de Thomas s'il existe, sinon une simple invitation. Les tuiles viennent de TileRow, aussi utilisé par la page introuvable.</Text>
      </VStack>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">Autres</Text>
        <ul className="ds-usage">
          <li><Text><b>Navbar</b> — barre du haut (recherche, Inspecter, clair/sombre) et barre flottante en verre (layouts/Navbar.jsx).</Text></li>
          <li><Text><b>Inspector</b> — bouton Inspecter de la barre du haut, sur ordinateur : au survol, le nom du composant et le token de chaque valeur, lus dans les règles CSS qui s'appliquent (components/Inspector).</Text></li>
          <li><Text><b>AccessGate</b> — écran de code des pages privées, en composants Astryx (components/AccessGate).</Text></li>
          <li><Text><b>DropOffer</b> — une offre d'emploi glissée n'importe où sur la page part à l'IA.</Text></li>
          <li><Text><b>AskSelection</b> — un passage sélectionné propose « Demander à l'IA ».</Text></li>
          <li><Text><b>CountUp</b> — les chiffres clés défilent une fois à l'écran.</Text></li>
          <li><Text><b>Styles éditoriaux des études de cas</b> — sections, étapes, citations, illustrations (classes case-* de global.css).</Text></li>
        </ul>
      </VStack>
    </DocSection>
  );
}

const ICONS = [
  ['GridViewOutlined', GridViewOutlinedIcon], ['ArrowForward', ArrowForwardIcon], ['ArrowBack', ArrowBackIcon], ['OpenInNew', OpenInNewIcon],
  ['Close', CloseIcon], ['Check', CheckIcon], ['MailOutlined', MailOutlinedIcon], ['LinkedIn', LinkedInIcon],
  ['FileDownloadOutlined', FileDownloadOutlinedIcon], ['AutoAwesomeOutlined', AutoAwesomeOutlinedIcon], ['LockOutlined', LockOutlinedIcon],
  ['RouteOutlined', RouteOutlinedIcon], ['LayersOutlined', LayersOutlinedIcon], ['AccessTime', AccessTimeIcon],
  ['DarkModeOutlined', DarkModeOutlinedIcon], ['LightModeOutlined', LightModeOutlinedIcon],
];

function Icons() {
  return (
    <DocSection id="icones" label="Fondations" title="Icônes" subtitle="Material Design Icons (@mui/icons-material), seule bibliothèque autorisée. Survole une icône pour voir son nom.">
      <HStack gap={2} wrap="wrap">
        {ICONS.map(([name, Icon]) => (
          <Tooltip key={name} content={name}>
            <span className="ds-icon" tabIndex={0}><Icon sx={{ fontSize: 22 }} /></span>
          </Tooltip>
        ))}
      </HStack>
      <Usage
        items={['Import par icône (jamais l\'index du package) pour garder le site léger.', 'Taille via sx={{ fontSize }} ; la couleur suit le texte (currentColor).']}
        code={`import LinkedIn from '@mui/icons-material/LinkedIn';
<Button label="LinkedIn" variant="secondary" icon={<LinkedIn sx={{ fontSize: 16 }} />} />`}
      />
    </DocSection>
  );
}

// ── Méthode : le design system et l'IA ──────────────────────────────────────

const AI_STEPS = [
  ['Des règles écrites', "Un fichier de consignes fixe les interdits : jamais de couleur en dur, une seule bibliothèque d'icônes, chaque nouveau composant documenté sur cette page."],
  ['Un index des composants', "La liste des composants et de leur rôle est lue avant toute création : l'IA réutilise au lieu de dupliquer."],
  ["La doc d'Astryx, écrite pour l'IA", "Astryx fournit sa documentation aux agents : Claude Code consulte la fiche de chaque composant en une commande, au lieu de deviner."],
  ['Vérifier avant de publier', 'Chaque changement est contrôlé sur la version de production, en clair, en sombre et sur mobile, avant la mise en ligne.'],
];

function WithAI() {
  return (
    <DocSection id="ia" label="Méthode" title="Un design system que l'IA respecte" subtitle="Le site est construit avec Claude Code. Pour que l'IA produise des écrans conformes, le design system est écrit pour être lu, pas seulement regardé.">
      <Grid columns={{ minWidth: 220, max: 4 }} gap={3}>
        {AI_STEPS.map(([title, text], i) => (
          <Card key={title} padding={5}>
            <VStack gap={2}>
              <p className="section-label">Étape {i + 1}</p>
              <Text weight="semibold">{title}</Text>
              <Text type="supporting">{text}</Text>
            </VStack>
          </Card>
        ))}
      </Grid>
    </DocSection>
  );
}

function Patterns() {
  return (
    <DocSection id="patterns" label="Architecture" title="Patterns de pages">
      <ul className="ds-usage">
        <li><Text><b>AstryxPage</b> (layouts/AstryxPage.jsx) — gabarit de toutes les pages : Navbar, contenu, footer.</Text></li>
        <li><Text><b>CaseLayout + CaseHeader</b> (layouts/CaseLayout.jsx) — études de cas : en-tête commun, sommaire, retour en haut, appel à contact, autres projets.</Text></li>
        <li><Text><b>Contenu</b> — textes de l'accueil dans data/home.js ; CV et étude de cas Etam synchronisés depuis le dépôt « thomas » (app/content).</Text></li>
        <li><Text><b>Couches CSS</b> — styles/layers.css fixe l'ordre reset → astryx-base → astryx-theme.</Text></li>
        <li><Text><b>Thème</b> — un seul &lt;Theme&gt; Astryx pour tout le site (App.jsx) : ses tokens sont posés sur &lt;html&gt; et servent aussi au CSS maison.</Text></li>
        <li><Text><b>Mode clair/sombre</b> — hooks/useColorMode (réglage du système à la première visite, puis le choix du visiteur), attribut data-site-theme sur &lt;html&gt;.</Text></li>
      </ul>
      <CodeBlock
        language="jsx"
        code={`import AstryxPage from '../layouts/AstryxPage';

export default function NouvellePage() {
  return (
    <AstryxPage>
      <section className="ax-container ax-section">…</section>
    </AstryxPage>
  );
}`}
      />
    </DocSection>
  );
}

const FIGURES = [['67', 'tokens de couleur, en clair et en sombre'], ['26', 'composants Astryx utilisés'], ['21', 'composants maison'], ['1', "seule bibliothèque d'icônes"]];

const NAV = [['astryx', 'Astryx et Figma'], ['identite', 'Identité'], ['couleurs', 'Couleurs'], ['typographie', 'Typographie'], ['espacements', 'Espacements'], ['rayons', 'Rayons'], ['ombres', 'Ombres'], ['icones', 'Icônes'], ['button', 'Button'], ['badge', 'Badge'], ['selection', 'Sélection'], ['champs', 'Champs'], ['contenu', 'Contenu'], ['maison', 'Maison'], ['ia', 'Avec l\'IA'], ['patterns', 'Patterns']];

function DesignSystemContent() {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <AstryxPage>
      <div className="ds-header d-ambiance d-ambiance-case">
        <div className="ax-container">
          <VStack gap={3}>
            <p className="section-label">Design system</p>
            <Heading level={1} type="display-2">Le design system de ce site<span className="d-sq" /></Heading>
            <Text type="large" color="secondary">Ce portfolio est construit comme un produit, sur Astryx, le design system open source de Meta : une identité tirée du logo, un thème Astryx à mes couleurs, des composants maison, et des règles écrites pour que l'IA les respecte.</Text>
            <div className="ds-figures">
              {FIGURES.map(([n, label]) => (
                <div key={label} className="ds-figure"><span className="ds-figure-n">{n}</span><Text type="supporting">{label}</Text></div>
              ))}
            </div>
            <HStack gap={1} wrap="wrap">
              {NAV.map(([id, label]) => (
                <Button key={id} label={label} variant="ghost" size="sm" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })} />
              ))}
            </HStack>
          </VStack>
        </div>
      </div>
      <div className="ax-container ds-body">
        <AstryxBase />
        <Identity />
        <Colors />
        <Typography />
        <Spacing />
        <Radii />
        <Shadows />
        <Icons />
        <Buttons />
        <Badges />
        <Selection />
        <Fields />
        <Content />
        <HouseComponents />
        <WithAI />
        <Patterns />
      </div>
    </AstryxPage>
  );
}
