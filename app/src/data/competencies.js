// Compétences × preuves, lues par le matching IA (/fonctionnalite-ia).
// L'IA choisit parmi ces preuves, elle n'en rédige aucune : chaque phrase vient d'une étude publiée,
// du CV public (Thomas/travail/cv.md) ou de travail/chiffres-cles.md.
// Revue du 2026-12-28 : retrait de ce qui n'avait pas de source (nom « Trésor », WCAG, Material/Carbon,
// « 11 champs », « 3 itérations »), ajout d'Etam (faits du CV public seulement) et des faits de profil.
// Ordre des preuves : la plus forte d'abord, l'outil n'en affiche que 2 par compétence.
// Les ids doivent rester alignés sur COMPETENCY_LIST dans api/match-competencies.js.

const ETAM = { name: 'Etam', logo: '/images/logo-etam-square.svg', locked: true, framed: true };
const NECTAR = { name: 'Nectar', logo: '/images/logo-nectar.svg', tag: 'Projet personnel' };
const PEPYTE = { name: 'Pepyte', logo: '/images/logo-pepyte.svg' };
const WEBORAMA = { name: 'Weborama', logo: '/images/logo-weborama.svg' };
// Étude protégée par un code, présentée en entretien
const SIGNATURE = { name: 'Pepyte · Probabilité de signature', logo: '/images/logo-pepyte.svg', locked: true };
const CV = { name: 'Mon CV', logo: '/images/profile-thumb.jpg', url: '/cv/CV_Thomas_Reynier_2026.pdf', isCv: true };

export const COMPETENCIES = [
  {
    id: 'ux-research',
    label: 'Recherche utilisateur',
    projects: [
      { ...PEPYTE, url: '/case/pepyte#recherche',
        proof: "J'ai mené 10 entretiens avec observation : chaque recruteur montrait son outil en conditions réelles. J'ai ensuite soumis les champs repérés à 15 recruteurs dans un questionnaire. Les 10 champs retenus viennent de leurs réponses, pas d'hypothèses internes." },
      { ...WEBORAMA, url: '/case/weborama#ux-design',
        proof: "Pour un nouvel outil IA, j'ai analysé les prototypes des équipes Produit et Commerciales et benchmarké les outils concurrents avant de concevoir le parcours. 100 % de mes propositions ont été acceptées." },
    ],
  },
  {
    id: 'user-tests',
    label: 'Tests utilisateurs',
    projects: [
      { ...PEPYTE, url: '/case/pepyte#parcours',
        proof: "J'ai testé le parcours de matching avec les recruteurs. Trois ajustements en sont sortis : un seuil assoupli, les critères de l'offre affichés à côté des résultats, et une liste plus lisible." },
      { ...WEBORAMA, url: '/case/weborama',
        proof: "J'ai animé des ateliers, des entretiens et des tests utilisateurs sur les parcours des applications SaaS de Weborama." },
    ],
  },
  {
    id: 'workshops',
    label: "Animation d'ateliers",
    projects: [
      { ...PEPYTE, url: '/case/pepyte#regles',
        proof: "En atelier, chaque recruteur a listé ses critères de matching puis les a classés : Essentiel, Important, Bonus, Red flag. J'en ai tiré une grille de 12 critères pondérés, dont 3 d'exclusion automatique." },
      { ...WEBORAMA, url: '/case/weborama#audit',
        proof: "En ateliers, 3 designers et 3 développeurs ont statué sur chacun des 974 composants : garder, fusionner ou supprimer. Ces sessions ont aussi aligné les équipes sur l'Atomic Design et les variables." },
    ],
  },
  {
    id: 'benchmark',
    label: 'Benchmark',
    projects: [
      { ...PEPYTE, url: '/case/pepyte#recherche',
        proof: "J'ai inventorié les 62 champs des 3 formulaires et benchmarké LinkedIn, Welcome to the Jungle et les ATS du marché. Les entretiens ont ensuite fait ressortir 18 nouveaux champs, dont 8 absents du benchmark." },
      { ...ETAM,
        proof: "J'ai créé un skill IA branché sur Mobbin : un benchmark d'écrans passe d'une demi-journée à 3 minutes." },
    ],
  },
  {
    id: 'ux-flows',
    label: 'Conception de parcours',
    projects: [
      { ...PEPYTE, url: '/case/pepyte#parcours',
        proof: "J'ai conçu le parcours de matching en 3 étapes : choisir l'offre, lire les candidats triés par score, ajouter ou rejeter depuis la liste. Le recruteur décide vite, sans interpréter." },
      { ...WEBORAMA, url: '/case/weborama#ux-design',
        proof: "J'ai conçu le parcours d'un nouvel outil IA avec les équipes : 3 écrans supprimés, sans perte de fonctionnalité. Autre exemple : un export de données vers des destinations externes, conçu en 2 étapes avec les templates du design system." },
      { ...SIGNATURE,
        proof: "J'ai refondu le dashboard de pilotage des headhunters pour qu'il réponde à une seule question : sur quelle offre agir maintenant. La priorité est calculée automatiquement et s'affiche avec un « % de signer »." },
    ],
  },
  {
    id: 'design-system',
    label: 'Design system',
    projects: [
      { ...ETAM,
        proof: "Je conçois le design system commun aux 3 marques du groupe Etam (Etam, Undiz, Maison 123), en Atomic Design avec des tokens multimarques. J'en assure la gouvernance, en lien étroit avec les développeurs." },
      { ...WEBORAMA, url: '/case/weborama#design-system-unifie',
        proof: "J'ai unifié le design system de 4 applications SaaS. Après l'audit de 974 composants, j'ai conçu un système en Atomic Design : 198 variables, 24 composants, 195 variants. Résultat : −80 % de composants, adopté par 100 % des designers et développeurs. J'ai ensuite créé un second design system, lu par l'IA, pour un nouvel outil." },
      { ...PEPYTE, url: '/case/pepyte',
        proof: "J'ai créé le design system de Pepyte en Atomic Design, et documenté ses fondations, sa taxonomie et ses variables." },
    ],
  },
  {
    id: 'dev-collaboration',
    label: 'Collaboration avec les développeurs',
    projects: [
      { ...WEBORAMA, url: '/case/weborama#audit',
        proof: "Les développeurs ont participé aux ateliers du design system dès l'audit : un composant validé ensemble est un composant adopté. Le système est documenté dans Zeroheight pour le design et dans Storybook pour le développement." },
      { ...ETAM,
        proof: "Je pilote la gouvernance du design system en lien étroit avec les développeurs. J'ai créé un plugin Figma qui exporte les composants et leur documentation en JSON, lus par les agents IA." },
      { ...PEPYTE, url: '/case/pepyte',
        proof: "J'ai travaillé avec les co-fondateurs et l'équipe de développement, de la recherche jusqu'au déploiement de la fonctionnalité de matching." },
    ],
  },
  {
    id: 'ai-usage',
    label: "Intégration de l'IA dans le design",
    projects: [
      { ...ETAM,
        proof: "J'ai créé 20+ skills IA (Claude Code) pour l'équipe design, du benchmark aux tickets Jira. La recette design passe de 2 h à environ 10 min, et j'accompagne l'équipe dans sa transition vers l'IA." },
      { ...WEBORAMA, url: '/case/weborama#ia-ready',
        proof: "J'ai écrit le design system sous forme de fichiers que Figma Make lit. 100 % des prototypes générés sont conformes au design system, et un prototype prend quelques heures au lieu de plusieurs jours." },
      { ...SIGNATURE,
        proof: "Sur la refonte du dashboard des headhunters, j'ai prototypé chaque piste en HTML avec Claude. Chaque prototype se testait dans le navigateur, avant la maquette Figma." },
    ],
  },
  {
    id: 'zero-to-one',
    label: 'Conception de 0 à 1',
    projects: [
      { ...WEBORAMA, url: '/case/weborama#ux-design',
        proof: "Founding Designer IA d'un nouvel outil SaaS : je l'ai conçu de la recherche UX au design system lu par l'IA. Point de départ : les prototypes des équipes Produit et Commerciales." },
      { ...NECTAR,
        proof: "J'ai mené seul un MVP SaaS B2B, des entretiens utilisateurs jusqu'au développement avec Claude Code, avec un design system de 50+ tokens." },
    ],
  },
  {
    id: 'mobile-first',
    label: 'Design mobile et multi-supports',
    projects: [
      { ...ETAM,
        proof: "Le design system du groupe Etam couvre les nouveaux sites, sur ordinateur et mobile, et les apps des 3 marques." },
      { ...NECTAR,
        proof: "J'ai conçu Nectar, un outil mobile-first de collecte et de priorisation d'insights terrain, de la recherche jusqu'au MVP." },
    ],
  },
  {
    id: 'prioritization',
    label: 'Priorisation produit',
    projects: [
      { ...PEPYTE, url: '/case/pepyte#recherche',
        proof: "J'ai réuni les 62 champs existants, le benchmark et les entretiens dans un questionnaire soumis à 15 recruteurs. Sur leurs réponses, 10 champs prioritaires ont été retenus." },
      { ...WEBORAMA, url: '/case/weborama#audit',
        proof: "Chaque composant des 4 bibliothèques a été tranché en atelier : garder, fusionner ou supprimer. On est passé de 974 composants à 195 variants." },
      { ...SIGNATURE,
        proof: "J'ai modélisé une priorité calculée depuis la position du candidat dans le pipeline, avec 5 arbitrages justifiés. Le plus contre-intuitif : priorité haute = probabilité basse, car « priorité » décrit une action à mener." },
    ],
  },
  {
    id: 'documentation',
    label: 'Documentation et specs',
    projects: [
      { ...WEBORAMA, url: '/case/weborama#ia-ready',
        proof: "J'ai documenté le design system dans Zeroheight (design) et Storybook (développement). Pour l'IA : 1 guide d'usage, 8 fiches composants et 4 collections de variables, lus par Figma Make." },
      { ...ETAM,
        proof: "J'ai créé un plugin Figma qui exporte les composants et leur documentation en JSON dans le repository du design system, pour les agents IA." },
    ],
  },
  {
    id: 'product-vision',
    label: 'Vision produit',
    projects: [
      { ...WEBORAMA, url: '/case/weborama#ux-design',
        proof: "Founding Designer IA d'un nouvel outil : j'ai transformé les prototypes des équipes Produit et Commerciales en un parcours validé. 100 % de mes propositions ont été acceptées." },
    ],
  },
  {
    id: 'ux-writing',
    label: 'UX writing',
    projects: [
      { ...SIGNATURE,
        proof: "J'ai choisi « X % de signer », le mot du quotidien des recruteurs, plutôt qu'un « score de conversion » ou un « indice de confiance ». Un mot compris sans explication." },
      { ...PEPYTE, url: '/case/pepyte#formulaires',
        proof: "J'ai revu la saisie des formulaires. Des pills remplacent les listes déroulantes quand il y a peu de choix, et des suggestions apparaissent sous les listes conservées." },
    ],
  },
  {
    id: 'stakeholder-communication',
    label: 'Alignement des équipes',
    projects: [
      { ...WEBORAMA, url: '/case/weborama#audit',
        proof: "J'ai aligné 3 designers et 3 développeurs sur l'Atomic Design et les variables, en ateliers. Le design system a été adopté par 100 % des designers et développeurs." },
      { ...PEPYTE, url: '/case/pepyte#regles',
        proof: "J'ai fait écrire les règles de matching par les recruteurs eux-mêmes. Le score affiché, ils le comprennent : c'est ce qui le rend utilisé." },
      { ...ETAM,
        proof: "J'accompagne l'équipe design du groupe dans sa transition vers l'IA." },
    ],
  },
  // Faits de profil : l'IA ne les retient que si l'offre les demande et que le fait y répond
  {
    id: 'experience',
    label: 'Expérience',
    projects: [
      { ...CV,
        proof: "4 ans de product design en startups et entreprises tech (SaaS B2B), puis Design System Manager du groupe Etam depuis juillet 2026." },
    ],
  },
  {
    id: 'tools',
    label: 'Outils',
    projects: [
      { ...CV,
        proof: "Figma, Figma Make, Zeroheight, Storybook, Supernova, Jira, Notion, Claude Code (skills, MCP), Mobbin, Bitbucket et GitHub." },
    ],
  },
  {
    id: 'languages',
    label: 'Langues',
    projects: [
      { ...CV, proof: "Français natif, anglais professionnel." },
    ],
  },
];
