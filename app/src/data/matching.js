// Matching IA : offres d'exemple (page de l'outil et bouton « Essayer avec un exemple » de l'accueil)
// et extrait de résultat montré sur l'accueil. Les preuves de l'extrait reprennent src/data/competencies.js.

// Offres d'exemple, pour tester sans offre sous la main
export const MATCHING_EXAMPLES = [
  {
    label: 'Design System Manager',
    text: `Design System Manager (H/F) · CDI · Paris

Missions :
- Faire évoluer le design system commun à nos marques, sur le web et l'app (composants Figma, tokens, documentation)
- Travailler au quotidien avec les développeurs front sur la gouvernance des composants
- Présenter les évolutions aux équipes produit et animer la communauté des designers
- Mesurer l'adoption du design system
- Intégrer l'IA générative dans les process de l'équipe design

Profil :
- 4 ans d'expérience minimum en product design, dont un design system
- Maîtrise de Figma et de Storybook
- Connaissance du RGAA
- Anglais professionnel`,
  },
  {
    label: 'Product Designer SaaS B2B',
    text: `Product Designer Senior (H/F) · SaaS B2B · Paris ou télétravail

Missions :
- Mener la recherche utilisateur : entretiens, tests, analyse des données d'usage
- Concevoir les parcours de bout en bout, du wireframe au prototype
- Animer des ateliers avec les PM et les clients
- Contribuer au design system et documenter les specs pour les développeurs
- Prioriser les sujets avec le PM selon leur impact

Profil :
- 4 ans d'expérience en product design SaaS B2B
- Expérience en visualisation de données
- Maîtrise de Figma, Jira et Notion
- Anglais professionnel`,
  },
];

// Extrait d'un vrai résultat, pour l'offre d'exemple « Design System Manager »
export const MATCHING_PREVIEW = [
  { req: 'Faire évoluer le design system commun à nos marques', logo: '/images/logo-etam-square.svg', name: 'Etam',
    proof: 'Design system commun aux 3 marques du groupe, en Atomic Design et tokens multimarques' },
  { req: "Intégrer l'IA générative dans l'équipe design", logo: '/images/logo-etam-square.svg', name: 'Etam',
    proof: '20+ skills IA pour l’équipe design : la recette passe de 2 h à 10 min' },
  { req: 'Travailler au quotidien avec les développeurs front', logo: '/images/logo-weborama.svg', name: 'Weborama',
    proof: 'Développeurs associés dès l’audit : adopté par 100 % des designers et développeurs' },
];
