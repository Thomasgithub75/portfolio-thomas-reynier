// Contenu de la page d'accueil (pages/Home.jsx, version Astryx).
// pages/HomeClassic.jsx (ancienne version MUI, gardée pour revenir en arrière) a encore son propre contenu.

// Sous-titre du hero, tapé comme une réponse de LLM
export const HERO_SEGMENTS = [
  { text: 'UX' }, { text: ' · ', muted: true }, { text: 'Design System' }, { text: ' · ', muted: true }, { text: 'IA' },
];
// Deux corrections : une faute de frappe dans « Design », puis « Product » effacé au profit de « IA »
export const HERO_TYPOS = [{ at: 9, text: 'n' }, { at: 21, text: 'Product' }];

// Trois preuves concrètes, une par expertise (audit du 2026-11-28 : les anciens points répétaient « jusqu'à la livraison »)
export const HERO_POINTS = [
  { label: 'Design Systems', desc: 'refonte multi-marques chez Etam, Undiz et Maison 123' },
  { label: 'Parcours & interfaces', desc: 'entretiens utilisateurs, parcours SaaS et e-commerce' },
  { label: 'Intelligence artificielle', desc: '20+ skills Claude, du benchmark à la recette design' },
];

export const HERO_STATS = [
  { num: '5', label: "ans d'expérience" },
  { num: '+10', label: 'produits SaaS, e‑commerce & retail' },
  { num: '3', label: "entreprises accompagnées vers l'IA" },
];

// Ordre : du plus récent au plus ancien.
export const PROJECTS = [
  {
    href: '/case/weborama', thumb: '/images/thumb-weborama.webp', logo: '/images/logo-weborama.svg',
    role: 'Design System Manager', roleVariant: 'teal', duration: '17 mois', name: 'Weborama',
    desc: "4 applications SaaS, un seul design system : 80 % de composants en moins et des prototypes IA conformes.",
    tags: ['UX Research', 'Design System', 'Design IA'],
  },
  {
    href: '/case/pepyte', thumb: '/images/thumb-pepyte.webp', logo: '/images/logo-pepyte.svg',
    role: 'Product Designer', roleVariant: 'purple', duration: '26 mois', name: 'Pepyte',
    desc: "Un matching candidats conçu avec 15 recruteurs : 12 critères clairs et un score qu’ils comprennent.",
    tags: ['UX Research', 'Design System', 'Design IA'],
  },
];

// Étude Etam annoncée, pas encore publiée : texte du CV public seulement, aucun lien.
export const UPCOMING_PROJECT = {
  logo: '/images/logo-etam.svg', logoInvert: true, role: 'Design System Manager', date: 'En cours', name: 'Etam',
  desc: "3 marques de mode, un seul design system, et 20+ outils IA pour l’équipe design.",
};

export const LOCKED_PROJECT = {
  href: '/case/pepyte-signature', logo: '/images/logo-pepyte.svg', role: 'Présentée en entretien', date: 'Juin 2026',
  name: 'Mon nouveau process IA',
  desc: "Comment transformer un dashboard de pilotage aveugle en outil de décision — feature conçue de A à Z, de l'insight à la mise en production.",
  tags: ['Product Design', 'Logique métier', 'Prototypage'],
};

// Aperçu (factice) du résultat de matching, à droite de la section
export const MATCHING_PREVIEW = [
  { logo: '/images/logo-pepyte.svg', label: 'Recherche utilisateur', w: 170 },
  { logo: '/images/logo-weborama.svg', label: 'Design System', w: 140 },
  { logo: '/images/logo-nectar.svg', label: "Utilisation de l'IA", w: 110 },
];

export const MATCHING_STEPS = [
  "Collez votre offre d'emploi",
  "L'IA identifie nos points de matching",
  'Exportez le résultat en PDF.',
];

const PEPYTE = { logo: '/images/logo-pepyte.svg', name: 'Pepyte', url: '/case/pepyte' };
const WEBORAMA = { logo: '/images/logo-weborama.svg', name: 'Weborama', url: '/case/weborama' };
// Etam : pas d'étude publique, donc aucun lien. Uniquement les faits du CV public.
const ETAM = { logo: '/images/logo-etam-square.svg', name: 'Etam' };
const PROCESS_IA = { logo: '/images/logo-pepyte.svg', name: 'Mon nouveau process IA', url: '/case/pepyte-signature', locked: true };

export const SKILL_PROJECTS = {
  'UX Research': [{ ...PEPYTE, desc: '10 entretiens · JTBD · synthèse IA' }, { ...WEBORAMA, desc: 'Audit UX · tests · heatmaps' }],
  'Product Design': [{ ...ETAM, desc: 'Maquettes du nouveau site · replatforming' }, { ...PROCESS_IA, desc: 'Feature · Dashboard · Logique métier' }, { ...PEPYTE, desc: 'Refonte onboarding · mobile first' }, { ...WEBORAMA, desc: 'Nouveau SaaS AdTech de 0' }],
  'Design System': [{ ...ETAM, desc: 'DS commun à 3 marques · tokens multi-marques' }, { ...WEBORAMA, desc: 'DS commun à 4 applications SaaS · tokens · Storybook' }, { ...PEPYTE, desc: 'Audit & gouvernance DS existant' }],
  'IA & automatisation': [
    { ...ETAM, desc: 'Plateforme design IA · 20+ skills Claude Code · recette design de 2\u00a0h à 10\u00a0min' },
    { ...WEBORAMA, url: '/case/weborama#ia-ready', desc: 'Process IA Ready · 100\u00a0% des prototypes IA conformes au DS' },
    { logo: '/images/logo-portfolio.svg', name: 'Ce portfolio', url: '/fonctionnalite-ia', desc: 'Matching IA · codé avec Claude Code' },
  ],
  'Prototypage haute fidélité': [{ ...PROCESS_IA, desc: '4 prototypes HTML · itération rapide · IA' }, { ...PEPYTE, desc: 'Prototypes testables · Figma avancé' }],
  'Atomic Design': [{ ...WEBORAMA, desc: 'Architecture composants · Atomic' }],
  'Design to Code': [{ logo: '/images/logo-portfolio.svg', name: 'Portfolio', url: '/', desc: 'React · MUI · Design System' }],
  'IA générative': [{ ...PEPYTE, desc: 'Synthèse entretiens · research IA' }],
  'Entretiens utilisateurs': [{ ...PEPYTE, desc: '10 entretiens · JTBD · pain points' }, { ...WEBORAMA, desc: 'Entretiens équipes produit & sales' }],
  'Audit UX': [{ ...WEBORAMA, desc: 'Audit UX · heatmaps · tests utilisateurs' }, { ...PEPYTE, desc: 'Audit interface existante · quick wins' }],
  'Tests utilisateurs': [{ ...PEPYTE, desc: 'Tests modérés · validation hypothèses' }, { ...WEBORAMA, desc: 'Tests prototypes · itérations UX' }],
  'User flows & zoning': [{ ...PROCESS_IA, desc: 'Dashboard redesign · signal unique · pilotage' }, { ...PEPYTE, desc: 'Parcours onboarding complet · zoning' }],
};

// Méthodologie IA (2026-11-29, simplifiée le 2026-12-22) : les 4 étapes que Thomas applique au quotidien. Rien d'inventé : pas de chiffre ici.
export const AI_METHOD = [
  { title: 'Cadrer', text: "J'écris l'objectif et les contraintes avant de solliciter l'IA." },
  { title: 'Documenter', text: "L'IA lit le design system et ses règles, au lieu de deviner." },
  { title: 'Proposer à côté', text: "L'IA travaille sur des copies : rien ne change sans ma validation." },
  { title: 'Vérifier', text: "Je contrôle chaque résultat, et je dis ce qui n'a pas été vérifié." },
];
export const AI_METHOD_PROOFS = [
  { logo: '/images/logo-weborama.svg', name: 'Weborama', url: '#recommandations', desc: "«\u00a0Faire de l'IA un véritable allié stratégique\u00a0» · témoignage, Lead Product Designer" },
];

export const CORE_SKILLS = ['UX Research', 'Product Design', 'Design System', 'IA & automatisation'];
export const SEC_SKILLS = ['Prototypage haute fidélité', 'Atomic Design', 'Design to Code', 'Entretiens utilisateurs', 'Audit UX', 'Tests utilisateurs', 'User flows & zoning'];

// Logos : icônes officielles des outils (favicons), rangées dans public/images/tools/
export const TOOLS = [
  { name: 'Figma', cat: 'design', logo: '/images/tools/figma.png' }, { name: 'Figma Make', cat: 'design', logo: '/images/tools/figma.png' }, { name: 'Lovable', cat: 'design', logo: '/images/tools/lovable.png' },
  { name: 'Zeroheight', cat: 'design', logo: '/images/tools/zeroheight.png' }, { name: 'Supernova', cat: 'design', logo: '/images/tools/supernova.png' }, { name: 'Storybook', cat: 'design', logo: '/images/tools/storybook.png' },
  { name: 'Mobbin', cat: 'design', logo: '/images/tools/mobbin.png' }, { name: 'Astryx', cat: 'design', logo: '/images/tools/astryx.png' }, { name: 'Claude Design', cat: 'design', logo: '/images/tools/claude.png' },
  { name: 'Replit', cat: 'dev', logo: '/images/tools/replit.png' }, { name: 'VSCode', cat: 'dev', logo: '/images/tools/vscode.png' }, { name: 'Claude Code', cat: 'dev', logo: '/images/tools/claude.png' },
  { name: 'Supabase', cat: 'dev', logo: '/images/tools/supabase.png' }, { name: 'Vercel', cat: 'dev', logo: '/images/tools/vercel.png' }, { name: 'Bitbucket', cat: 'dev', logo: '/images/tools/bitbucket.png' },
  { name: 'Jira', cat: 'pm', logo: '/images/tools/jira.png' }, { name: 'Notion', cat: 'pm', logo: '/images/tools/notion.png' },
];

export const TESTIMONIALS = [
  {
    logo: '/images/logo-pepyte.svg', company: 'Pepyte', featured: true,
    keyquote: "« Une augmentation importante de la satisfaction des utilisateurs et de l'efficacité des processus de recrutement. »",
    quote: "Thomas a grandement amélioré notre plateforme de recrutement. Il a su comprendre les besoins des utilisateurs. Il a également collaboré efficacement avec notre équipe de développement. Nous avons obtenu une augmentation importante de la satisfaction des utilisateurs clients et de l'efficacité des processus de recrutement.",
    avatar: '/images/avatar-alexis.png', name: 'Alexis Vaysse', role: 'Co-CEO & Co-Founder · Pepyte', li: 'https://fr.linkedin.com/in/alexis-vaysse',
  },
  {
    logo: '/images/logo-pepyte.svg', company: 'Pepyte',
    keyquote: '« Une capacité de travail impressionnante à une positivité contagieuse. »',
    quote: "Thomas est un Product Designer motivé, combinant une capacité de travail impressionnante à une positivité contagieuse. Son dévouement et son optimisme inspirent toute l'équipe. Fortement recommandé !",
    avatar: '/images/avatar-antoine.png', name: 'Antoine Girard', role: 'Co-CEO & Co-Founder · Pepyte', li: 'https://www.linkedin.com/in/antoine-girard-202561143/',
  },
  {
    logo: '/images/logo-weborama.svg', company: 'Weborama',
    keyquote: "« Faire de l'IA un véritable allié stratégique. »",
    quote: "Thomas a su faire de l'IA un véritable allié stratégique, l'intégrant avec maîtrise dans ses méthodes de conception pour créer des produits plus intelligents et optimiser les parcours utilisateurs.",
    avatar: '/images/avatar-donia.png', name: 'Donia Ben Ghorbal', role: 'Lead Product Designer · Weborama', li: 'https://www.linkedin.com/in/donia-benghorbal-750ba1143/',
  },
];

export const CONTACT = {
  email: 'reynier.design@gmail.com',
  mailto: 'mailto:reynier.design@gmail.com',
  linkedin: 'https://www.linkedin.com/in/thomas-reynier-product-design/',
  cv: '/cv/CV_Thomas_Reynier_2026.pdf',
};
