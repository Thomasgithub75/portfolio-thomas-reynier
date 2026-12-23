// Profil de Thomas, partagé par les fonctions serveur (lettre de motivation, IA de l'accueil).
// Le préfixe « _ » empêche Vercel d'en faire une fonction : c'est un simple module.
// Mise à jour du 2026-12-22 : la mission Etam reprend le texte public du CV (app/content/cv.md), rien de plus.

const IDENTITE = `Thomas Reynier — Product Designer IA — Paris
Email : reynier.design@gmail.com
LinkedIn : linkedin.com/in/thomas-reynier-product-design
Disponibilité : à l'écoute, freelance et CDI`;

const TELEPHONE = 'Tél : 06 26 53 21 29';

const ETAM = `Etam — Design System Manager (freelance), depuis juillet 2026, mission en cours
Secteur : Groupe Etam (Etam, Undiz, Maison 123), retail mode multimarque, web, app et magasins
- Design System « Commun » pour le replateforming des 3 marques : composants des nouveaux sites et apps, en Atomic Design et tokens multi-marques
- Plugin Figma qui exporte composants et documentation en JSON pour les agents IA
- Gouvernance du DS et collaboration étroite avec les développeurs
- 20+ skills Claude Code, du benchmark (Mobbin) à la DAT automatisée et aux tickets Jira ; les marques créent leurs maquettes via des skills basés sur le DS
- Accompagnement de l'équipe dans la transition IA
- Indicateurs : DS commun à 3 marques ; DAT passée de 2 h à ~10 min ; benchmark d'une demi-journée à 3 min
- Outils : Figma, Claude Code (skills, MCP), Mobbin, Jira, Bitbucket`;

const PARCOURS = `Weborama — Design System Manager (janvier 2025 à mai 2026, 17 mois)
Secteur : Adtech SaaS · Intelligence artificielle sémantique
- Design System commun pour 4 applications SaaS : audit de 974 composants, −80 % de composants (Atomic Design)
- 2 Design Systems livrés, 195 variants, 175 variables en 5 collections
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
- Alexis Vaysse (Co-CEO, Pepyte) : « Une augmentation importante de la satisfaction des utilisateurs et de l'efficacité des processus de recrutement. »
- Antoine Girard (Co-CEO, Pepyte) : « Une capacité de travail impressionnante à une positivité contagieuse. »
- Donia Ben Ghorbal (Lead Product Designer, Weborama) : « Faire de l'IA un véritable allié stratégique. »`;

// withEtam : la mission Etam, au niveau du CV public (voir le bloc ETAM ci-dessus).
export function buildProfile({ withEtam = false, withPhone = false } = {}) {
  return [IDENTITE + (withPhone ? `\n${TELEPHONE}` : ''), 'EXPÉRIENCES', withEtam ? ETAM : null, PARCOURS]
    .filter(Boolean)
    .join('\n\n');
}
