import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral';

// Identité « Glyphe » (direction D, choisie par Thomas le 2026-11-28) : tout vient du logo.
// - noir et blanc francs ; le mode sombre est l'inverse exact ;
// - le rouge du logo (#D35353) n'est qu'un accent : le carré (puces, fin des titres, page active, bouton principal) ;
// - coins arrondis du logo (22 %) sur ce qui se clique ; une seule surface en verre : la barre flottante (Navbar) ;
// - Bricolage Grotesque (titres, épaisse et ronde comme le trait du glyphe) + Instrument Sans (texte).
// Valeurs : paires [clair, sombre]. Les couleurs maison du site (styles/global.css) reprennent les mêmes valeurs.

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

    // Pastilles : toutes en gris neutre (une seule couleur d'accent sur le site)
    '--color-background-blue': [brand.soft, '#1C1C1C'],
    '--color-text-blue': [brand.ink, '#E5E5E5'],
    '--color-background-purple': [brand.soft, '#1C1C1C'],
    '--color-text-purple': [brand.ink, '#E5E5E5'],
    '--color-background-teal': [brand.soft, '#1C1C1C'],
    '--color-text-teal': [brand.ink, '#E5E5E5'],
    '--color-background-orange': [brand.soft, '#1C1C1C'],
    '--color-text-orange': [brand.ink, '#E5E5E5'],

    '--focus-outline-color': [brand.red, brand.red],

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
      'type:display-1': { fontSize: 'clamp(36px,8vw,64px)', fontWeight: '800', lineHeight: '0.98', letterSpacing: '-0.035em' },
      'type:display-2': { fontSize: 'clamp(30px,4.6vw,50px)', fontWeight: '800', lineHeight: '1.02', letterSpacing: '-0.03em' },
      'type:display-3': { fontSize: 'clamp(24px,3.4vw,34px)', fontWeight: '700', lineHeight: '1.1', letterSpacing: '-0.025em' },
    },
  },
});
