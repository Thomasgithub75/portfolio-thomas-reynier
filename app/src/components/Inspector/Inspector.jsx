import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import PushPinOutlined from '@mui/icons-material/PushPinOutlined';
import { useInspecting, setInspecting } from '../../hooks/useInspector';
import './Inspector.css';

// ── Mode inspection ───────────────────────────────────────────────────────────
// Survol d'un élément → nom du composant, dimensions, typo, couleurs, rayon, ombre, padding et gap,
// chaque valeur avec son token (comme le Dev Mode de Figma). Une valeur sans token est signalée.
// Tous les tokens viennent du thème Astryx « portfolio » (theme/astryxTheme.js), posé sur <html>.
// Noms : attribut data-ds des composants maison, classes astryx-* des composants Astryx,
// sinon CLASS_NAMES pour les motifs éditoriaux.

const CLASS_NAMES = {
  'd-top-search': 'Navbar / recherche',
  'd-top-mode': 'Navbar / mode',
  'd-top-inspect': 'Navbar / inspecter',
  'd-top-brand': 'Navbar / logo',
  'd-bar-cta': 'Navbar / contact',
  'd-bar-link': 'Navbar / lien',
  'd-kicker': 'Kicker',
  'd-sq': 'Carré de marque',
  'section-label': 'Eyebrow',
  'hero-point': 'Hero / point',
  'hero-stat': 'Hero / chiffre',
  'ax-status-pill': 'Pastille de statut',
  'ax-tool-logo': 'Logo d’outil',
  'sec-label': 'Étude / repère',
  'result-list': 'Étude / liste de résultats',
  'stats-row': 'Étude / chiffres',
  'case-section': 'Étude / section',
  'toc': 'Sommaire',
  'home-hero': 'Hero',
  'd-contact': 'Contact',
  'jeu2048-end': 'Contact',
  'jeu2048-target': '2048 / record à battre',
  'ax-about-cta': 'Contact',
  'ax-case-facts': 'CaseHeader / fiche',
  'lm-page': 'Lettre',
};

const TAG_NAMES = {
  H1: 'Titre / H1', H2: 'Titre / H2', H3: 'Titre / H3', H4: 'Titre / H4',
  P: 'Texte', SPAN: 'Texte', STRONG: 'Texte / gras', B: 'Texte / gras', EM: 'Texte / italique', I: 'Texte / italique',
  DT: 'Libellé', DD: 'Texte', DL: 'Liste de faits', SMALL: 'Texte / petit', LI: 'Élément de liste', CODE: 'Code', DIV: 'Bloc',
  TABLE: 'Tableau', TH: 'Tableau / en-tête', TD: 'Tableau / cellule', MAIN: 'Page',
  IMG: 'Image', svg: 'Icône', A: 'Lien', BUTTON: 'Bouton', INPUT: 'Champ',
  TEXTAREA: 'Zone de texte', SECTION: 'Section', LABEL: 'Libellé',
};

// Quand plusieurs tokens ont la même valeur, on choisit selon le rôle de la couleur
const ROLE_HINTS = {
  text: ['--color-text-', '--color-on-', '--color-icon-', '--color-brand'],
  fill: ['--color-background-', '--color-accent', '--color-glass', '--color-brand', '--color-paper', '--color-ink', '--color-status-', '--color-text-'],
  border: ['--color-border', '--color-glass-border', '--color-text-', '--color-brand'],
};
// Alias d'Astryx sans intérêt ici (pastilles colorées ramenées au gris, coloration syntaxique…)
const DEMOTED = /-(blue|purple|teal|orange|cyan|pink|yellow|green|red|gray)$|syntax|track|skeleton|tint|focus-outline/;
const TOKEN_PREFIX = /^--(color|radius|spacing|text|shadow|font-family|font-size)-/;

const MAX_DEPTH = 3;
const INHERIT_DEPTH = 12; // remontée pour les propriétés héritées (couleur et police du texte)
const UI = '[data-inspector-ui]';
const PANEL_WIDTH = 320;
const SAFE_TOP = 84;     // sous la barre du haut
const SAFE_BOTTOM = 80;  // au-dessus de la barre flottante et du bandeau d'aide

// ── Tokens : valeur calculée → nom ────────────────────────────────────────────

let tokenNames = null;
const tokenCache = new Map();
function clearTokens() {
  tokenCache.forEach(t => t.probe.remove());
  tokenCache.clear();
}

// Noms des tokens déclarés dans les feuilles de style (le thème Astryx les pose dans un @scope)
function collectTokenNames() {
  if (tokenNames) return tokenNames;
  const names = new Set();
  const walk = rules => {
    for (const rule of rules) {
      if (rule.cssRules) walk(rule.cssRules);
      if (!rule.style) continue;
      for (const prop of rule.style) if (TOKEN_PREFIX.test(prop)) names.add(prop);
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch { /* feuilles externes (Google Fonts) */ }
  }
  tokenNames = [...names];
  return tokenNames;
}

// ── Tokens réellement écrits : les déclarations CSS qui s'appliquent à l'élément ──
// Pour chaque propriété, on relève les var(--token) des règles qui correspondent à l'élément (et de son
// attribut style) ; on garde celui dont la valeur résolue est la valeur affichée. Exact, sans deviner,
// même quand deux tokens ont la même valeur (--color-paper et --color-background-surface en clair).

let flatRules = null;
function collectRules() {
  if (flatRules) return flatRules;
  flatRules = [];
  const walk = (rules, media) => {
    for (const rule of rules) {
      if (rule.media && rule.conditionText !== undefined) { walk(rule.cssRules, rule.media.mediaText); continue; }
      if (rule.cssRules && !rule.selectorText) { walk(rule.cssRules, media); continue; }
      // :scope (règles du thème Astryx) correspondrait à tous les éléments : ignoré
      if (rule.selectorText && rule.selectorText !== ':scope' && rule.style?.cssText.includes('var(--')) flatRules.push({ rule, media });
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules, null); } catch { /* feuilles externes */ }
  }
  return flatRules;
}

const PROPS = {
  text: ['color'],
  fill: ['background-color', 'background'],
  border: ['border-top-color', 'border-color', 'border-top', 'border'],
  radius: ['border-top-left-radius', 'border-radius'],
  size: ['font-size', 'font'],
  family: ['font-family', 'font'],
  padding: ['padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'padding-inline', 'padding-block'],
  gap: ['gap', 'column-gap', 'row-gap'],
  shadow: ['box-shadow'],
};

// Tokens cités par les déclarations qui touchent l'élément, de la dernière à la première
function authoredTokens(el, kind) {
  const found = [];
  const take = style => {
    for (const prop of PROPS[kind]) {
      const value = style.getPropertyValue(prop);
      if (value) for (const m of value.matchAll(/var\((--[\w-]+)/g)) found.unshift(m[1]);
    }
  };
  for (const { rule, media } of collectRules()) {
    if (media && !window.matchMedia(media).matches) continue;
    let hit = false;
    try { hit = el.matches(rule.selectorText); } catch { /* sélecteur propre à @scope */ }
    if (hit) take(rule.style);
  }
  if (el.style) take(el.style);
  return [...new Set(found)];
}

const addTo = (map, key, name) => map.set(key, [...(map.get(key) || []), name]);
const firstFamily = value => value.split(',')[0].replace(/['"]/g, '').trim();

// Table valeur → tokens, résolue dans le contexte de l'élément : light-dark() dépend de son color-scheme
// (la feuille de la lettre reste claire, l'écran d'arrivée reste sombre…)
function buildTokens(node) {
  const scheme = getComputedStyle(node).colorScheme;
  if (tokenCache.has(scheme)) return tokenCache.get(scheme);

  const probe = document.createElement('div');
  probe.setAttribute('data-inspector-ui', '');
  probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;border-style:solid;color-scheme:${scheme}`;
  // Sonde hors de la page (les tokens sont posés sur <html>) : elle ne perturbe ni :last-child ni la mise en page
  document.body.appendChild(probe);
  const resolve = (prop, value) => {
    probe.style[prop] = '';
    probe.style[prop] = value;
    return probe.style[prop] ? getComputedStyle(probe)[prop] : null;
  };

  const tokens = { colors: new Map(), spacing: new Map(), radii: new Map(), sizes: new Map(), families: new Map(), shadows: new Map() };
  for (const name of collectTokenNames()) {
    const ref = `var(${name})`;
    if (name.startsWith('--color-')) {
      const rgb = resolve('color', ref);
      if (rgb) addTo(tokens.colors, rgb, name);
    } else if (name.startsWith('--spacing-')) {
      const v = resolve('paddingTop', ref);
      if (v) addTo(tokens.spacing, v, name);
    } else if (name.startsWith('--radius-')) {
      const v = resolve('borderTopLeftRadius', ref);
      if (v) addTo(tokens.radii, v, name);
    } else if (name.startsWith('--text-') || name.startsWith('--font-size-')) {
      const v = resolve('fontSize', ref);
      if (v) addTo(tokens.sizes, v, name);
    } else if (name.startsWith('--font-family-')) {
      const v = resolve('fontFamily', ref);
      if (v) addTo(tokens.families, firstFamily(v), name);
    } else if (name.startsWith('--shadow-')) {
      const v = resolve('boxShadow', ref);
      if (v && v !== 'none') addTo(tokens.shadows, v, name);
    }
  }
  // La sonde reste en place pour vérifier les tokens écrits (retirée quand le cache est vidé)
  tokens.resolve = resolve;
  tokens.probe = probe;
  tokenCache.set(scheme, tokens);
  return tokens;
}

// Token dont le nom correspond le mieux au rôle
function pickColor(names, role) {
  if (!names?.length) return null;
  const pool = names.filter(n => !DEMOTED.test(n));
  const list = pool.length ? pool : names;
  for (const hint of ROLE_HINTS[role]) {
    const match = list.find(n => n.startsWith(hint));
    if (match) return match;
  }
  return list[0];
}

// Taille de texte : l'échelle du CSS maison (--text-*) d'abord, celle d'Astryx dans ses composants
function pickSize(names, inAstryx) {
  if (!names?.length) return null;
  const own = names.find(n => /^--text-(2xs|xs|sm|md|base|lg|xl|[2-6]xl)$/.test(n));
  const astryx = names.find(n => n.startsWith('--font-size-'));
  return inAstryx ? (astryx || own) : (own || astryx);
}

// Les pas d'Astryx (--spacing-1-5) passent avant les alias éventuels
const pickSpacing = names => names?.slice().sort((a, b) => a.length - b.length)[0] || null;

// ── Lecture d'un élément ──────────────────────────────────────────────────────

function isTransparent(color) {
  return !color || color === 'transparent' || /rgba\(.*,\s*0\)$/.test(color);
}

// « astryx-toggle-button » → « ToggleButton »
function astryxName(node) {
  const cls = [...(node.classList || [])].filter(c => /^astryx-[a-z-]+$/.test(c)).pop();
  if (!cls) return null;
  const name = cls.slice(7).split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('');
  const variant = node.dataset.variant || node.dataset.type;
  return variant ? `${name} / ${variant}` : name;
}

function nameFor(el) {
  let node = el;
  for (let depth = 0; node && node !== document.body && depth <= MAX_DEPTH; depth++) {
    if (node.dataset?.ds) return { node, name: node.dataset.ds, source: 'Maison' };
    const astryx = astryxName(node);
    if (astryx) return { node, name: astryx, source: 'Astryx' };
    const cls = [...(node.classList || [])].find(c => CLASS_NAMES[c]);
    if (cls) return { node, name: CLASS_NAMES[cls], source: 'Maison' };
    node = node.parentElement;
  }
  // Lignes d'un bloc de code : plus profondes que MAX_DEPTH dans le composant
  const code = el.closest('.astryx-code-block');
  if (code) return { node: el, name: 'CodeBlock / code', source: 'Astryx' };
  return { node: el, name: TAG_NAMES[el.tagName] || el.tagName.toLowerCase(), source: 'HTML' };
}

function px(value) {
  const n = parseFloat(value);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : 0;
}

const short = token => token?.replace(/^--/, '');

function shorthand(values) {
  const [t, r, b, l] = values;
  if (t === r && r === b && b === l) return [t];
  if (t === b && r === l) return [t, r];
  return values;
}

function describe(leaf) {
  // Les morceaux d'un SVG remontent à l'icône entière
  const el = leaf.closest('svg') || leaf;
  const { node, name, source } = nameFor(el);
  const tk = buildTokens(node);
  const box = getComputedStyle(node);
  const text = getComputedStyle(el);
  const inAstryx = source === 'Astryx' || !!el.closest('[class*="astryx-"]');
  // Token écrit dont la valeur résolue est la valeur affichée ; sinon, recherche par valeur
  // Valeur du token là où il est déclaré (certains, comme la coloration syntaxique, sont posés sur le composant)
  const at = (target, t) => getComputedStyle(target).getPropertyValue(t).trim() || `var(${t})`;
  const written = (target, kind, prop, value) => authoredTokens(target, kind).find(t => tk.resolve(prop, at(target, t)) === value);
  // Couleur et police s'héritent : sans règle sur l'élément, on remonte au parent qui les déclare
  // (ex. le texte d'un CodeBlock hérite de --color-syntax-variable posé sur <code>)
  const inherited = (kind, prop, value) => {
    for (let n = el, d = 0; n && n !== document.documentElement && d <= INHERIT_DEPTH; n = n.parentElement, d++) {
      const t = written(n, kind, prop, value);
      if (t) return t;
    }
    return null;
  };
  const color = (value, role, target = node) => ({
    value,
    token: written(target, role, 'color', value) || pickColor(tk.colors.get(value), role),
  });

  const rows = [];
  const hasText = !isTransparent(text.color) && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  if (hasText) {
    const family = firstFamily(text.fontFamily);
    const lh = text.lineHeight === 'normal' ? 'auto' : px(text.lineHeight);
    let familyToken = null;
    for (let n = el, d = 0; n && n !== document.documentElement && d <= INHERIT_DEPTH && !familyToken; n = n.parentElement, d++) {
      familyToken = authoredTokens(n, 'family').find(t => firstFamily(tk.resolve('fontFamily', at(n, t)) || '') === family);
    }
    rows.push({ label: 'Police', text: `${family} · ${text.fontWeight}`, token: familyToken || tk.families.get(family)?.[0] });
    rows.push({ label: 'Taille', text: `${px(text.fontSize)} / ${lh}`, token: inherited('size', 'fontSize', text.fontSize) || pickSize(tk.sizes.get(text.fontSize), inAstryx) });
    rows.push({ label: 'Texte', swatch: { value: text.color, token: inherited('text', 'color', text.color) || pickColor(tk.colors.get(text.color), 'text') } });
  }

  if (box.backgroundImage.includes('gradient') && isTransparent(box.backgroundColor)) {
    rows.push({ label: 'Fond', text: 'Dégradé', gradient: box.backgroundImage, decorative: true });
  } else if (!isTransparent(box.backgroundColor)) {
    rows.push({ label: 'Fond', swatch: color(box.backgroundColor, 'fill') });
  }

  const borderWidth = px(box.borderTopWidth);
  if (borderWidth && box.borderTopStyle !== 'none' && !isTransparent(box.borderTopColor)) {
    rows.push({ label: 'Bordure', swatch: color(box.borderTopColor, 'border'), prefix: `${borderWidth}px` });
  }

  const radius = box.borderTopLeftRadius;
  if (px(radius) && !radius.includes('%')) {
    const token = written(node, 'radius', 'borderTopLeftRadius', radius) || tk.radii.get(radius)?.[0] || (px(radius) > 999 ? '--radius-full' : null);
    rows.push({ label: 'Rayon', text: px(radius) > 999 ? 'pilule' : `${px(radius)}`, token });
  } else if (radius.includes('%')) {
    rows.push({ label: 'Rayon', text: radius, decorative: true });
  }

  // Les anneaux (ombres sans flou : contour de photo, focus) sont des contours, pas des ombres du système
  const isRing = box.boxShadow.split(/,(?![^(]*\))/).every(s => /\b0px 0px 0px\b/.test(s) || /inset/.test(s));
  if (box.boxShadow && box.boxShadow !== 'none' && isRing) {
    rows.push({ label: 'Contour', text: 'anneau', decorative: true });
  } else if (box.boxShadow && box.boxShadow !== 'none') {
    const token = written(node, 'shadow', 'boxShadow', box.boxShadow) || tk.shadows.get(box.boxShadow)?.[0];
    // Les ombres composées (contour + ombre) sont des combinaisons de tokens : on affiche celle qui correspond
    const part = token || [...tk.shadows.entries()].find(([v]) => box.boxShadow.includes(v))?.[1][0];
    rows.push({ label: 'Ombre', text: token || part ? '' : 'composée', token: token || part, decorative: !token && !part });
  }

  const border = px(box.borderTopStyle !== 'none' ? box.borderTopWidth : 0);
  const spacingRow = (label, values, withBorder) => {
    const shown = shorthand(values);
    // 0 et 1 px (filet) n'ont pas de token ; une Card Astryx retire sa bordure du padding (24 − 1 = 23)
    const mine = authoredTokens(node, label === 'Gap' ? 'gap' : 'padding');
    const lookup = v => {
      const w = mine.find(t => tk.resolve('paddingTop', at(node, t)) === v);
      if (w) return [w];
      return tk.spacing.get(v) || (withBorder && border ? tk.spacing.get(`${px(v) + border}px`) : null);
    };
    const tokens = shown.map(v => (px(v) <= 1 ? `${px(v)}` : short(pickSpacing(lookup(v)))));
    rows.push({
      label,
      text: shown.map(px).join(' · '),
      token: tokens.every(Boolean) ? tokens.join(' · ') : null,
      raw: true,
    });
  };
  const padding = ['Top', 'Right', 'Bottom', 'Left'].map(s => box[`padding${s}`]);
  if (padding.some(v => px(v))) spacingRow('Padding', padding, true);

  const gap = box.columnGap !== 'normal' ? box.columnGap : box.rowGap;
  if ((box.display.includes('flex') || box.display.includes('grid')) && px(gap)) spacingRow('Gap', [gap, gap, gap, gap]);

  const rect = node.getBoundingClientRect();
  const offGrid = rows.filter(r => !(r.swatch ? r.swatch.token : r.token) && !r.decorative).length;
  // Composant maison qui contient l'élément (ex. une Card Astryx dans ProjectCard)
  const parent = node.parentElement?.closest('[data-ds]')?.dataset.ds;
  return { node, name, parent: parent !== name ? parent : null, rect, padding: padding.map(px), rows, source, offGrid };
}

// ── Composant ─────────────────────────────────────────────────────────────────

export default function Inspector() {
  const active = useInspecting();
  const [info, setInfo] = useState(null);
  const [pinned, setPinned] = useState(false);
  const pinnedRef = useRef(false);
  const lastLeaf = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    document.documentElement.classList.add('is-inspecting');
    let frame = 0;

    const inspect = leaf => {
      if (!leaf || leaf === document.documentElement || leaf === document.body || leaf.closest(UI)) return;
      lastLeaf.current = leaf;
      setInfo(describe(leaf));
    };
    const schedule = fn => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fn); };

    let pointer = null;
    const onMove = e => {
      pointer = { x: e.clientX, y: e.clientY };
      if (pinnedRef.current) return;
      schedule(() => inspect(document.elementFromPoint(e.clientX, e.clientY)));
    };
    // Après un défilement : l'élément passé sous le curseur, ou la fiche épinglée remise à jour
    const onScroll = () => schedule(() => {
      if (!pinnedRef.current && pointer) inspect(document.elementFromPoint(pointer.x, pointer.y));
      else if (lastLeaf.current?.isConnected) setInfo(describe(lastLeaf.current));
    });
    const onClick = e => {
      if (e.target.closest(UI) || e.target.closest('[data-inspector-toggle]')) return;
      e.preventDefault();
      e.stopPropagation();
      pinnedRef.current = !pinnedRef.current;
      setPinned(pinnedRef.current);
      if (!pinnedRef.current) inspect(document.elementFromPoint(e.clientX, e.clientY));
    };
    // Échap ferme d'abord la fenêtre ouverte (recherche, image agrandie), puis l'inspection.
    // Écoute en phase de capture : la fenêtre est encore là quand on vérifie.
    const onKey = e => {
      if (e.key !== 'Escape' || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      setInspecting(false);
    };
    // Mêmes conditions que le bouton (Navbar.css) : fenêtre étroite ou écran tactile → on sort du mode
    const desktopOnly = window.matchMedia('(hover:none), (max-width:900px)');
    const onMedia = () => { if (desktopOnly.matches) setInspecting(false); };
    onMedia();
    // Le mode clair/sombre change les valeurs : on relit les tokens
    const onTheme = new MutationObserver(() => { clearTokens(); onScroll(); });
    onTheme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-site-theme'] });

    document.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    desktopOnly.addEventListener('change', onMedia);
    window.addEventListener('scroll', onScroll, { passive: true });
    // Les tailles fluides (--text-display-*) dépendent de la largeur : on relit les tokens
    const onResize = () => { clearTokens(); onScroll(); };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frame);
      onTheme.disconnect();
      clearTokens();
      document.documentElement.classList.remove('is-inspecting');
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
      desktopOnly.removeEventListener('change', onMedia);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      pinnedRef.current = false;
      lastLeaf.current = null;
      setPinned(false);
      setInfo(null);
    };
  }, [active]);

  if (!active) return null;

  return createPortal(
    <div data-inspector-ui className="inspector">
      {info && <Overlay info={info} pinned={pinned} />}
      <div className="inspector-hint" aria-live="polite">
        <span className="inspector-hint-dot" />
        {pinned
          ? 'Élément épinglé · clic pour relâcher'
          : 'Mode inspection · survolez un élément · clic pour épingler'}
        <kbd>Échap</kbd>
      </div>
    </div>,
    document.body,
  );
}

// Place la fiche sous l'élément, sinon au-dessus, à droite, à gauche, sinon dans le coin
function placePanel(rect, height) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampLeft = x => Math.min(Math.max(8, x), vw - PANEL_WIDTH - 8);
  const clampTop = y => Math.min(Math.max(SAFE_TOP, y), vh - SAFE_BOTTOM - height);

  const below = rect.bottom + 30; // laisse la place à l'étiquette de dimensions
  if (below + height <= vh - SAFE_BOTTOM) return { top: below, left: clampLeft(rect.left) };
  const above = rect.top - 10 - height;
  if (above >= SAFE_TOP) return { top: above, left: clampLeft(rect.left) };
  if (rect.right + 12 + PANEL_WIDTH <= vw - 8) return { top: clampTop(rect.top), left: rect.right + 12 };
  if (rect.left - 12 - PANEL_WIDTH >= 8) return { top: clampTop(rect.top), left: rect.left - 12 - PANEL_WIDTH };
  return { top: vh - SAFE_BOTTOM - height, left: vw - PANEL_WIDTH - 16 };
}

function Overlay({ info, pinned }) {
  const { rect, padding: [pt, pr, pb, pl], name, parent, rows, source, offGrid } = info;
  const panelRef = useRef(null);
  const strip = style => <div className="inspector-pad" style={style} />;

  // Positionné après rendu : la hauteur de la fiche dépend de ses lignes
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const { top, left } = placePanel(rect, panel.offsetHeight);
    panel.style.top = `${top}px`;
    panel.style.left = `${left}px`;
  });

  return (
    <>
      <div className="inspector-box" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}>
        {pt > 0 && strip({ top: 0, left: 0, right: 0, height: pt })}
        {pb > 0 && strip({ bottom: 0, left: 0, right: 0, height: pb })}
        {pl > 0 && strip({ top: pt, bottom: pb, left: 0, width: pl })}
        {pr > 0 && strip({ top: pt, bottom: pb, right: 0, width: pr })}
        <span className="inspector-size">{Math.round(rect.width)} × {Math.round(rect.height)}</span>
      </div>
      <div ref={panelRef} className="inspector-panel">
        <div className="inspector-panel-head">
          <span className="inspector-name">
            {parent && <span className="inspector-parent">{parent} ›</span>}
            {name}
          </span>
          <span className="inspector-head-end">
            {pinned && <PushPinOutlined sx={{ fontSize: 14 }} />}
            <span className={`inspector-source inspector-source--${source.toLowerCase()}`}>{source}</span>
          </span>
        </div>
        {rows.map(row => {
          const token = row.swatch ? row.swatch.token : row.token;
          const missing = !token && !row.decorative;
          return (
            <div key={row.label} className="inspector-row">
              <span className="inspector-label">{row.label}</span>
              <span className="inspector-value">
                {row.prefix && <span>{row.prefix}</span>}
                {row.swatch && <span className="inspector-swatch" style={{ background: row.swatch.value }} />}
                {row.gradient && <span className="inspector-swatch" style={{ background: row.gradient }} />}
                {token
                  ? <code className="inspector-token">{row.raw ? token : short(token)}</code>
                  : <code className={missing ? 'inspector-off' : undefined}>{row.swatch ? row.swatch.value : row.text}</code>}
                {token && row.text && !row.swatch && <span className="inspector-raw">{row.text}</span>}
              </span>
            </div>
          );
        })}
        {!rows.length && <div className="inspector-row inspector-empty">Aucun style propre</div>}
        <div className={`inspector-foot${offGrid ? ' is-off' : ''}`}>
          {offGrid ? `${offGrid} valeur${offGrid > 1 ? 's' : ''} hors token` : 'Toutes les valeurs viennent des tokens'}
        </div>
      </div>
    </>
  );
}
