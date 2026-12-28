import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

// Identité « Glyphe » (direction D, choisie par Thomas le 2026-11-28) : tout vient du logo.
// - noir et blanc francs ; le mode sombre est l'inverse exact ;
// - le rouge du logo (#D35353) n'est qu'un accent : le carré (puces, fin des titres, page active, bouton principal) ;
// - coins arrondis du logo (22 %) sur ce qui se clique ; une seule surface en verre : la barre flottante (Navbar) ;
// - Bricolage Grotesque (titres, épaisse et ronde comme le trait du glyphe) + Instrument Sans (texte).
// Valeurs : paires [clair, sombre]. Ce fichier est la seule source des tokens : le CSS maison les utilise aussi.

export const brand = {
  ink: '#0A0A0A',
  paper: '#FFFFFF',
  muted: '#555555',
  mutedDark: '#A3A3A3',
  soft: '#F4F4F4',
  softDark: '#161616',
  surfaceDark: '#0A0A0A',
  cardDark: '#121212',
  border: '#E6E6E6',
  borderDark: '#262626',
  red: '#D35353',
};

const SANS = '"Instrument Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const DISPLAY = '"Bricolage Grotesque", "Instrument Sans", -apple-system, sans-serif';

export const portfolioTheme = defineTheme({
  name: 'portfolio',
  extends: neutralTheme,

  // Polices chargées par index.html
  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: { family: 'Instrument Sans', fallbacks: SANS },
    heading: { family: 'Bricolage Grotesque', fallbacks: DISPLAY },
    code: { family: 'ui-monospace', fallbacks: '"SF Mono", Monaco, Consolas, monospace' },
  },

  tokens: {
    // Surfaces
    '--color-background-body': [brand.paper, brand.surfaceDark],
    '--color-background-surface': [brand.paper, brand.surfaceDark],
    '--color-background-card': [brand.paper, brand.cardDark],
    '--color-background-popover': [brand.paper, brand.cardDark],
    '--color-background-muted': [brand.soft, brand.softDark],
    '--color-background-inverted': [brand.ink, brand.paper],

    // Accent = l'encre (noir en clair, blanc en sombre) ; le rouge reste réservé au carré
    '--color-accent': [brand.ink, brand.paper],
    '--color-on-accent': [brand.paper, brand.ink],
    '--color-accent-muted': ['#0A0A0A0F', '#FFFFFF14'],

    // Texte et icônes
    '--color-text-primary': [brand.ink, '#F5F5F5'],
    '--color-text-secondary': [brand.muted, brand.mutedDark],
    '--color-text-disabled': ['#0A0A0A59', '#F5F5F559'],
    '--color-text-accent': [brand.ink, '#F5F5F5'],
    '--color-icon-primary': [brand.ink, '#F5F5F5'],
    '--color-icon-secondary': [brand.muted, brand.mutedDark],
    '--color-icon-accent': [brand.ink, '#F5F5F5'],

    // Bordures
    '--color-border': [brand.border, brand.borderDark],
    '--color-border-emphasized': ['#CFCFCF', '#3A3A3A'],
    // Sur fond inversé (bloc Contact de l'accueil) : texte, texte secondaire, filets, survol
    '--color-on-inverted': [brand.paper, brand.surfaceDark],
    '--color-on-inverted-secondary': ['#FFFFFF9E', '#0A0A0A9E'],
    '--color-on-inverted-border': ['#FFFFFF2E', '#0A0A0A2E'],
    '--color-on-inverted-hover': ['#FFFFFF0F', '#0A0A0A0F'],
    // Contour d'encre adouci : la carte « Résultat » des études
    '--color-border-accent': ['#0A0A0A8C', '#FFFFFF8C'],

    // Pastilles : toutes en gris neutre (une seule couleur d'accent sur le site)
    '--color-background-blue': [brand.soft, '#1C1C1C'],
    '--color-text-blue': [brand.ink, '#E5E5E5'],
    '--color-background-purple': [brand.soft, '#1C1C1C'],
    '--color-text-purple': [brand.ink, '#E5E5E5'],
    '--color-background-teal': [brand.soft, '#1C1C1C'],
    '--color-text-teal': [brand.ink, '#E5E5E5'],
    '--color-background-orange': [brand.soft, '#1C1C1C'],
    '--color-text-orange': [brand.ink, '#E5E5E5'],

    // Rouge du logo : réservé au carré (puces, fin des titres, bouton principal) et au contour de focus
    '--color-brand': [brand.red, brand.red],
    '--focus-outline-color': [brand.red, brand.red],

    // Encre et papier fixes : ce qui ne s'inverse pas avec le mode (logo sur la barre, fond blanc
    // des captures et des logos d'outils, bouton blanc de la barre flottante)
    '--color-ink': [brand.ink, brand.ink],
    '--color-paper': [brand.paper, brand.paper],

    // Verre sombre : la barre flottante et ce qui s'affiche au-dessus de la page (toast, bulle de
    // sélection, dépôt d'offre, fermeture de la lightbox). Sombre dans les deux modes.
    '--color-glass': ['#0A0A0AA8', '#1C1C1CB3'],
    '--color-glass-border': ['#FFFFFF24', '#FFFFFF29'],
    '--color-glass-hover': ['#FFFFFF1F', '#FFFFFF1F'],
    '--color-glass-divider': ['#FFFFFF38', '#FFFFFF38'],
    '--color-on-glass': [brand.paper, brand.paper],
    '--color-on-glass-secondary': ['#FFFFFFDB', '#FFFFFFDB'],

    // Voiles posés sur la page : léger (recherche), plein (lightbox, dépôt d'offre)
    '--color-scrim-soft': ['#0A0A0A2E', '#00000080'],
    '--color-scrim': ['#0A0A0A6B', '#000000A8'],

    // Pastille « À l'écoute »
    '--color-status-online': ['#22C55E', '#22C55E'],

    // Accent IA de l'écran d'arrivée (Intro) : violet, hors identité « Glyphe » — à trancher par Thomas
    '--color-ai': ['#8B5CF6', '#8B5CF6'],
    '--color-ai-light': ['#C084FC', '#C084FC'],

    // Mode inspection (Inspector) : bleu de sélection façon Figma, distinct de l'encre et du rouge inspectés
    '--color-inspector': ['#0D99FF', '#0D99FF'],
    '--color-inspector-padding': ['#50C87838', '#50C87838'],

    // Jeu 2048 (page /2048), palette « Affiche » choisie par Thomas le 2026-12-28 : aplats francs façon affiche
    // Bauhaus (jaune, orange, bleu, violet), puis l'encre et le rouge du logo pour 1024 et 2048. La couleur reste dans la grille.
    // Cases vides : --color-background-body sur un plateau --color-background-muted.
    // Texte (Game2048.css) : --color-text-primary sur 1-2, --color-ink sur 3-5, --color-paper sur 6-8,
    // --color-on-accent sur 9-10, --color-on-game-tile-11 sur 11. Contraste vérifié : 3:1 au moins (chiffres gras de 20 px et plus).
    '--color-game-tile-1': ['#F1EEE7', '#2B2925'],
    '--color-game-tile-2': ['#E5DFD2', '#3A372F'],
    '--color-game-tile-3': ['#FFD23F', '#FFD23F'],
    '--color-game-tile-4': ['#FFAA2B', '#FFAA2B'],
    '--color-game-tile-5': ['#FF7A2F', '#FF7A2F'],
    '--color-game-tile-6': ['#2E6BFF', '#2E6BFF'],
    '--color-game-tile-7': ['#1E40C8', '#4A6BFF'],
    '--color-game-tile-8': ['#7B4DFF', '#9B7BFF'],
    '--color-game-tile-9': ['#3A2A8C', '#C9B8FF'],
    '--color-game-tile-10': [brand.ink, brand.paper],
    '--color-game-tile-11': [brand.red, brand.red],
    '--color-on-game-tile-11': [brand.paper, brand.paper],
    // Voile de fin de partie, posé sur la grille : presque opaque pour que les chiffres ne gênent pas la lecture
    '--color-game-overlay': ['#FFFFFFF5', '#0A0A0AF5'],

    // Ombres
    '--shadow-soft': '0 2px 12px #00000014',
    '--shadow-raised': '0 12px 32px #0000000F',
    '--shadow-raised-hover': '0 14px 36px #00000014',
    '--shadow-overlay': '0 30px 80px #00000047',
    '--shadow-glass': 'inset 0 1px 0 #FFFFFF29, 0 12px 32px #00000038',

    // Espacements : la grille de 4 px d'Astryx (--spacing-0-5 à --spacing-12), complétée des pas
    // dont le site a besoin. Le nom suit la règle d'Astryx : n × 4 px (2-5 = 10 px, 36 = 144 px).
    '--spacing-2-5': '0.625rem',
    '--spacing-3-5': '0.875rem',
    '--spacing-14': '3.5rem',
    '--spacing-16': '4rem',
    '--spacing-20': '5rem',
    '--spacing-24': '6rem',
    '--spacing-28': '7rem',
    '--spacing-30': '7.5rem',
    '--spacing-36': '9rem',
    '--spacing-80': '20rem',
    '--spacing-120': '30rem',

    // Tailles de texte du CSS maison (hero, études de cas, barre, recherche…). Les composants
    // Astryx (Heading, Text) gardent leur propre échelle, réglée par typography.scale ci-dessus.
    '--text-2xs': '10px',
    '--text-xs': '11px',
    '--text-sm': '12px',
    '--text-md': '13px',
    '--text-base': '14px',
    '--text-lg': '15px',
    '--text-xl': '16px',
    '--text-2xl': '18px',
    '--text-3xl': '20px',
    '--text-4xl': '24px',
    '--text-5xl': '32px',
    '--text-6xl': '44px',
    // Titres d'affichage (Heading type display-1 à 3) : tokens d'Astryx, en tailles fluides selon la largeur d'écran
    '--text-display-1-size': 'clamp(36px,8vw,64px)',
    '--text-display-2-size': 'clamp(30px,4.6vw,50px)',
    '--text-display-3-size': 'clamp(24px,3.4vw,34px)',

    // Coins : ceux du logo (22 % d'un carré) ramenés aux tailles des composants
    '--radius-inner': '6px',
    '--radius-element': '11px',
    '--radius-container': '16px',
    '--radius-page': '28px',
  },

  components: {
    button: {
      base: { fontWeight: '600' },
      // Bouton principal : aplat d'encre ; le carré rouge est ajouté en CSS (global.css, .astryx-button[data-variant="primary"]::after)
      'variant:primary': { backgroundColor: 'var(--color-accent)', borderColor: 'transparent', color: 'var(--color-on-accent)' },
      'variant:secondary': { backgroundColor: 'transparent', borderColor: 'var(--color-text-primary)', color: 'var(--color-text-primary)' },
    },
    badge: {
      base: { borderRadius: '6px' },
    },
    heading: {
      'type:display-1': { fontSize: 'var(--text-display-1-size)', fontWeight: '800', lineHeight: '0.98', letterSpacing: '-0.035em' },
      'type:display-2': { fontSize: 'var(--text-display-2-size)', fontWeight: '800', lineHeight: '1.02', letterSpacing: '-0.03em' },
      'type:display-3': { fontSize: 'var(--text-display-3-size)', fontWeight: '700', lineHeight: '1.1', letterSpacing: '-0.025em' },
    },
  },
});
