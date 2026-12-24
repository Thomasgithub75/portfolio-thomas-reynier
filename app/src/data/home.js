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
  { num: '4', label: "ans d'expérience" }, // source : travail/chiffres-cles.md
  { num: '+10', label: 'produits SaaS, e‑commerce & retail' },
  { num: '3', label: "entreprises accompagnées vers l'IA" },
];

// Ordre : du plus récent au plus ancien.
// Études de cas (audit du 2026-12-24) : le résultat en titre (repris du titre de chaque étude), l'entreprise en légende,
// les dates du CV, la durée de lecture de l'étude. Vignette = visuel de tête de l'étude.
export const PROJECTS = [
  {
    href: '/case/weborama', thumb: '/images/card-weborama.webp', logo: '/images/logo-weborama.svg',
    role: 'Design System Manager', roleVariant: 'teal', duration: '17 mois', dates: 'janv.\u00a02025 – mai\u00a02026', readingTime: '4 min', name: 'Weborama',
    title: '−80\u00a0% de composants pour 4 applications SaaS',
    desc: 'Audit de 974 composants, un design system en Atomic Design, puis des prototypes IA 100\u00a0% conformes.',
    tags: ['UX Research', 'Design System', 'Design IA'],
  },
  {
    href: '/case/pepyte', thumb: '/images/card-pepyte.webp', logo: '/images/logo-pepyte.svg',
    role: 'Product Designer', roleVariant: 'purple', duration: '26 mois', dates: 'déc.\u00a02022 – janv.\u00a02025', readingTime: '4 min', name: 'Pepyte',
    title: '12 critères de matching définis avec 15 recruteurs',
    desc: '10 entretiens, des formulaires plus simples à remplir, puis un parcours de matching testé avec les recruteurs.',
    tags: ['UX Research', 'Design System', 'Design IA'],
  },
];

// Mission Etam en cours : bandeau sous les études, sans lien vers une étude. Texte du CV public seulement.
export const UPCOMING_PROJECT = {
  logo: '/images/logo-etam.svg', logoInvert: true, role: 'Design System Manager', date: 'Depuis juil.\u00a02026', name: 'Etam',
  desc: '3 marques de mode, un seul design system, et 20+ skills IA pour l’équipe design.',
  note: 'Étude en préparation : je la présente en entretien.',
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
// framed : logo carré sombre, entouré d'un liseré en mode sombre pour ne pas se fondre dans la carte
const ETAM = { logo: '/images/logo-etam-square.svg', name: 'Etam', framed: true };

// Preuves des 4 expertises (réécrites le 2026-12-24 selon les règles de rédaction de Thomas) :
// une phrase courte, le résultat quand il existe, uniquement des faits des études liées ou du CV public.
// **texte** = chiffre ou résultat mis en gras. url avec #ancre = la partie de l'étude qui le prouve.
export const SKILL_PROJECTS = {
  'UX Research': [
    { ...PEPYTE, url: '/case/pepyte#recherche', desc: '**10\u00a0entretiens** et des ateliers : **15\u00a0recruteurs** impliqués' },
    { ...WEBORAMA, url: '/case/weborama#ux-design', desc: 'Benchmark et analyse des prototypes : **100\u00a0%** des propositions acceptées' },
  ],
  'Product Design': [
    { ...ETAM, desc: 'Co-conception des maquettes du nouveau site des **3\u00a0marques**' },
    { ...PEPYTE, url: '/case/pepyte#formulaires', desc: 'Les nouvelles fonctionnalités, des formulaires au matching, testées avec les recruteurs' },
    { ...WEBORAMA, url: '/case/weborama#ux-design', desc: 'Une nouvelle application SaaS, avec **3\u00a0écrans\u00a0en\u00a0moins** sans perte de fonction' },
  ],
  'Design System': [
    { ...ETAM, desc: 'Un design system commun aux **3\u00a0marques**, et sa gouvernance' },
    { ...WEBORAMA, url: '/case/weborama#design-system-unifie', desc: "Un design system commun à **4\u00a0applications\u00a0SaaS**, puis un second, connecté à l'IA, pour un nouveau produit" },
    { ...PEPYTE, desc: 'Création du design system, en Atomic Design', url: '/case/pepyte' },
  ],
  'IA & automatisation': [
    { ...ETAM, desc: "Un process IA de **20+\u00a0skills** et une plateforme IA pour l'équipe design" },
    { ...WEBORAMA, url: '/case/weborama#ia-ready', desc: 'Process IA Ready : **100\u00a0%** des prototypes générés conformes au design system' },
    { logo: '/images/logo-portfolio.svg', name: 'Ce portfolio', framed: true, url: '/fonctionnalite-ia', desc: 'Un matching IA qui relie une offre à mes preuves, codé avec Claude Code' },
  ],
};

export const AI_METHOD = [
  { title: 'Cadrer', text: "J'écris l'objectif et les contraintes avant de solliciter l'IA." },
  { title: 'Documenter', text: "L'IA lit le design system et ses règles, au lieu de deviner." },
  { title: 'Proposer à côté', text: "L'IA travaille sur des copies : rien ne change sans ma validation." },
  { title: 'Vérifier', text: "Je contrôle chaque résultat, et je dis ce qui n'a pas été vérifié." },
];
// Preuve de la méthode : le témoignage de Weborama, avec son autrice (lien vers la section Recommandations)
export const AI_METHOD_PROOF = {
  avatar: '/images/avatar-donia.png', url: '#recommandations',
  quote: "«\u00a0Faire de l'IA un véritable allié stratégique\u00a0»",
  author: 'Donia Ben Ghorbal', role: 'Lead Product Designer · Weborama',
};

export const CORE_SKILLS = ['UX Research', 'Product Design', 'Design System', 'IA & automatisation'];

// Outils affichés par usage, dans cet ordre
export const TOOL_GROUPS = [
  { cat: 'design', label: 'Outils design' },
  { cat: 'dev', label: 'Outils code et IA' },
  { cat: 'pm', label: 'Outils de gestion' },
];

// Logos : icônes officielles des outils (favicons), rangées dans public/images/tools/
export const TOOLS = [
  { name: 'Figma', cat: 'design', logo: '/images/tools/figma.png' }, { name: 'Figma Make', cat: 'design', logo: '/images/tools/figma.png' }, { name: 'Lovable', cat: 'design', logo: '/images/tools/lovable.png' },
  { name: 'Zeroheight', cat: 'design', logo: '/images/tools/zeroheight.png' }, { name: 'Supernova', cat: 'design', logo: '/images/tools/supernova.png' }, { name: 'Storybook', cat: 'design', logo: '/images/tools/storybook.png' },
  { name: 'Mobbin', cat: 'design', logo: '/images/tools/mobbin.png' }, { name: 'Astryx', cat: 'design', logo: '/images/tools/astryx.png' }, { name: 'Claude Design', cat: 'design', logo: '/images/tools/claude.png' },
  { name: 'Replit', cat: 'dev', logo: '/images/tools/replit.png' }, { name: 'VSCode', cat: 'dev', logo: '/images/tools/vscode.png' }, { name: 'Claude Code', cat: 'dev', logo: '/images/tools/claude.png' }, { name: 'Orca', cat: 'dev', logo: '/images/tools/orca.png' }, { name: 'Dia', cat: 'dev', logo: '/images/tools/dia.png' },
  { name: 'Supabase', cat: 'dev', logo: '/images/tools/supabase.png' }, { name: 'Vercel', cat: 'dev', logo: '/images/tools/vercel.png' }, { name: 'GitHub', cat: 'dev', logo: '/images/tools/github.svg' }, { name: 'Bitbucket', cat: 'dev', logo: '/images/tools/bitbucket.png' },
  { name: 'Jira', cat: 'pm', logo: '/images/tools/jira.png' }, { name: 'Notion', cat: 'pm', logo: '/images/tools/notion.png' },
];

export const TESTIMONIALS = [
  {
    logo: '/images/logo-pepyte.svg', company: 'Pepyte', featured: true,
    keyquote: "« Une augmentation importante de la satisfaction des utilisateurs clients et de l'efficacité des processus de recrutement. »",
    quote: "Thomas a grandement amélioré notre plateforme de recrutement. Il a su comprendre les besoins des utilisateurs. Il a également collaboré efficacement avec notre équipe de développement. Nous avons obtenu **une augmentation importante de la satisfaction des utilisateurs clients et de l'efficacité des processus de recrutement**.",
    caseHref: '/case/pepyte', caseLabel: "Voir l'étude Pepyte",
    avatar: '/images/avatar-alexis.png', name: 'Alexis Vaysse', role: 'Co-CEO & Co-Founder · Pepyte', li: 'https://fr.linkedin.com/in/alexis-vaysse',
  },
  {
    logo: '/images/logo-pepyte.svg', company: 'Pepyte',
    keyquote: '« Une capacité de travail impressionnante à une positivité contagieuse. »',
    quote: "Thomas est un Product Designer motivé, combinant **une capacité de travail impressionnante à une positivité contagieuse**. Son dévouement et son optimisme inspirent toute l'équipe, rendant chaque projet non seulement réalisable, mais aussi agréable. Fortement recommandé !",
    caseHref: '/case/pepyte', caseLabel: "Voir l'étude Pepyte",
    avatar: '/images/avatar-antoine.png', name: 'Antoine Girard', role: 'Co-CEO & Co-Founder · Pepyte', li: 'https://www.linkedin.com/in/antoine-girard-202561143/',
  },
  {
    logo: '/images/logo-weborama.svg', company: 'Weborama',
    keyquote: "« Faire de l'IA un véritable allié stratégique. »",
    quote: "En tant que Product Designer, Thomas a su **faire de l'IA un véritable allié stratégique**, l'intégrant avec maîtrise dans ses méthodes de conception pour créer des produits plus intelligents, optimiser les parcours utilisateurs et renforcer durablement la performance des produits Weborama.",
    caseHref: '/case/weborama', caseLabel: "Voir l'étude Weborama",
    avatar: '/images/avatar-donia.png', name: 'Donia Ben Ghorbal', role: 'Lead Product Designer · Weborama', li: 'https://www.linkedin.com/in/donia-benghorbal-750ba1143/',
  },
];

export const CONTACT = {
  email: 'reynier.design@gmail.com',
  mailto: 'mailto:reynier.design@gmail.com',
  linkedin: 'https://www.linkedin.com/in/thomas-reynier-product-design/',
  // Page des recommandations reçues sur LinkedIn (lisible une fois connecté)
  linkedinRecommendations: 'https://www.linkedin.com/in/thomas-reynier-product-design/details/recommendations/',
  cv: '/cv/CV_Thomas_Reynier_2026.pdf',
};
