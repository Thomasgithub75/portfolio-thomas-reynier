// Profil de Thomas, partagé par les fonctions serveur (lettre de motivation, IA de l'accueil).
// Le préfixe « _ » empêche Vercel d'en faire une fonction : c'est un simple module.
// Mise à jour du 2026-12-23 : la mission Etam reprend la fiche publique (app/content/etude-de-cas-etam.md, copiée depuis le dépôt « thomas »),
// sans les détails internes de l'étude non publiée.

const IDENTITE = `Thomas Reynier — Product Designer IA — Paris
Email : reynier.design@gmail.com
LinkedIn : linkedin.com/in/thomas-reynier-product-design
Disponibilité : à l'écoute, freelance et CDI`;

const TELEPHONE = 'Tél : 06 26 53 21 29';

const ETAM = `Etam — Design System Manager (freelance), depuis juillet 2026, mission en cours
Secteur : Groupe Etam (Etam, Undiz, Maison 123), retail mode multimarque, web, app et magasins
Interlocuteurs : les marques, les designers, les product managers et les développeurs
Rôle : responsable du design system de bout en bout (conception des composants, gouvernance, documentation) et de l'adoption de l'IA dans le process design

Contexte : replateforming des sites et des apps des 3 marques, qui demandait une base de composants commune déclinable par marque ; des équipes design et produit équipées en IA mais sans méthode ni outils partagés ; des équipes transverses (hors design) qui construisent leurs propres outils en vibecoding, sans cadre visuel.

Chantier 1 · Le Design System « Commun » pour le replateforming des 3 marques
- Création de l'ensemble des composants des nouveaux sites (desktop, mobile) et apps d'Etam, Undiz et Maison 123
- Atomic Design et tokens multi-marques (couleurs, typographies, espacements, rayons) : un seul socle, trois identités
- Co-construction avec les marques, les designers et les PM ; travail étroit avec les développeurs pour l'intégration
- DAT (recette design : conformité entre les maquettes et la pré-production)
- Gouvernance : validation des maquettes, contribution, journal du DS publié chaque vendredi
- Product design : participation à la création des maquettes du nouveau site (replateforming)
- Nouvelles features et parcours améliorés à partir des A/B tests, par exemple la sélection des tailles

Chantier 2 · Un design system lisible par l'IA
- Refonte des composants, des variables (tokens) et de la documentation
- Règles d'utilisation explicites (quand utiliser quel composant, combinaisons interdites) pour qu'une IA les applique correctement
- Plugin Figma sur mesure qui exporte en JSON les composants et leur documentation dans le repository du design system : les agents IA connaissent chaque composant, ses variantes, ses tokens et ses règles au lieu de deviner à partir d'images ; Figma reste la source, la doc lue par l'IA est toujours à jour
- Message : un design system documenté pour l'IA est aussi mieux documenté pour les humains

Chantier 3 · Skills Claude et automatisations pour l'équipe design (utilisation de l'IA au quotidien)
- Ateliers de recueil des besoins avec les designers : quelles tâches sont répétitives, longues ou sources d'erreurs
- Plus de 20 skills Claude Code créés à partir de ces besoins, sur tout le cycle de conception :
  · Découvrir : benchmark automatisé branché sur Mobbin, compte rendu pour l'idéation, aide à la décision à partir des études UX (A/B tests, interviews)
  · Idéer : idéation qui s'appuie sur toutes les études UX déjà menées et sur les règles du design system
  · Concevoir : maquettes conformes au DS à partir d'un benchmark, prototypes fidèles aux maquettes générés automatiquement
  · Contrôler : contrôle des maquettes (conformité au DS), DAT automatisée (maquette vs pré-prod)
  · Maintenir le DS : gestion et suivi du design system (adoption, évolutions)
  · Piloter : gestion des tickets Jira et des tâches du run
- Skills partagés dans un repository Git (Bitbucket) accessible à toute l'équipe design
- Les marques créent elles-mêmes leurs maquettes via des skills basés sur les composants du DS
- Accompagnement des équipes, en particulier des profils les moins à l'aise avec l'IA

Chantier 4 · Une plateforme design et un design system IA pour le transverse
- Nymphea DS : plateforme design IA qui centralise design system, études utilisateur, A/B tests, règles design et skills
- Un design system IA pour les équipes transverses qui construisent leurs outils en vibecodant (par exemple l'équipe Data) : leurs outils restent cohérents avec la marque sans passer par l'équipe design

Conduite du changement
- Projet présenté au responsable DSI et au lead designer : leur validation a donné la légitimité pour le déployer
- Chaque avancée présentée aux équipes ; accompagnement individuel des profils les moins à l'aise avec l'IA
- Validation en deux temps : le skill de pré-validation corrige les erreurs simples, puis Thomas valide
- Journal du DS chaque vendredi ; deux canaux dédiés, Design System et IA

Résultats
- Un design system commun à 3 marques, web et app
- DAT (contrôle maquette vs pré-prod) passée d'environ 2 h à ~10 min (9,6 min en moyenne sur 12 DAT)
- Benchmark (skill branché sur Mobbin) passé d'une demi-journée à 3 min
- 20+ skills, utilisés par 6 personnes : toute l'équipe design et UX (4 designers et 2 CRO)
- Le design system IA utilisé par des équipes transverses, dont l'équipe Data

Ce qu'il en retient
- Documenter pour l'IA force à expliciter des règles qui n'existaient que dans la tête des designers
- Une idéation IA n'a de valeur que si elle part de la mémoire de l'entreprise (études UX déjà menées, règles du DS)
- Les meilleures automatisations viennent des ateliers avec les équipes, pas de l'outil

Outils : Figma (variables, plugin sur mesure Figma vers JSON, FigJam), Claude Code (skills, plugins, MCP), Mobbin, Jira, Bitbucket
L'étude de cas Etam détaillée n'est pas encore publiée sur le site (« Étude en préparation ») : si on demande à la voir, le dire simplement.`;

const PARCOURS = `Weborama — Design System Manager (janvier 2025 à mai 2026, 17 mois)
Secteur : Adtech SaaS · Intelligence artificielle sémantique
- Design System commun pour 4 applications SaaS : audit de 974 composants, −80 % de composants (Atomic Design)
- 2 Design Systems livrés, 195 variants, 198 variables en 5 collections, adopté par 100 % des designers et développeurs, co-construit en 5 mois
- Founding Designer IA sur un nouveau produit SaaS B2B ; process « IA Ready » avec Figma Make, 100 % des prototypes conformes au DS
- UX Research : benchmark, entretiens POs et équipes métier, tests utilisateurs
- Stack : Figma, Figma Make, Zeroheight, Storybook

Pepyte — Product Designer (décembre 2022 – janvier 2025, 26 mois)
Secteur : HR Tech SaaS · recrutement
- Conception de la fonctionnalité de matching : 62 champs audités, 10 entretiens recruteurs, 15 recruteurs impliqués, 12 critères de matching définis
- Ateliers de co-construction, tests utilisateurs modérés, prototypes Figma
- Design System (Atomic Design)
- Stack : Figma, Supernova, Jira

Nectar — Founding Product Designer IA (avril 2026, projet personnel)
- Produit SaaS B2B mobile-first conçu de A à Z avec l'IA, de la discovery au MVP développé
- Stack : Figma Make, Claude Code, Supabase, Vercel

Portfolio thomas-reynier.fr (2026, projet personnel) : site React piloté via Claude Code, design system token-based

FORMATION
- Formation Product Design IA (UX, UI, HTML/CSS, web design) — Marcorel, 2022
- Licence Marketing — ISIFA, 2013

COMPÉTENCES
UX Research · Entretiens et tests utilisateurs · Animation d'ateliers · User flows · Prototypage haute fidélité
Design System · Atomic Design · Variables et tokens · Documentation pour l'IA · Figma · Figma Make · Zeroheight · Storybook
IA générative · Claude Code · skills et plugins · Supabase · Vercel

MÉTHODOLOGIE IA (4 étapes, appliquée au quotidien)
1. Cadrer : objectif, contraintes et livrable écrits avant de demander quoi que ce soit à l'IA
2. Documenter : l'IA lit le design system au lieu de deviner (composants nommés, règles et interdits écrits)
3. Proposer à côté : l'IA propose sur des copies posées à côté de l'original ; rien n'est remplacé sans validation
4. Vérifier : vérification par capture, script ou relecture, en disant aussi ce qui n'a pas été vérifié

LANGUES : français (natif), anglais (professionnel)

RECOMMANDATIONS
- Alexis Vaysse (Co-CEO, Pepyte) : « Une augmentation importante de la satisfaction des utilisateurs clients et de l'efficacité des processus de recrutement. »
- Antoine Girard (Co-CEO, Pepyte) : « Une capacité de travail impressionnante à une positivité contagieuse. »
- Donia Ben Ghorbal (Lead Product Designer, Weborama) : « Faire de l'IA un véritable allié stratégique. »`;

// withEtam : la mission Etam, au niveau de la fiche publique (voir le bloc ETAM ci-dessus).
export function buildProfile({ withEtam = false, withPhone = false } = {}) {
  return [IDENTITE + (withPhone ? `\n${TELEPHONE}` : ''), 'EXPÉRIENCES', withEtam ? ETAM : null, PARCOURS]
    .filter(Boolean)
    .join('\n\n');
}
