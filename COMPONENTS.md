# Composants — Index

> Référence des composants du site. Mis à jour à chaque nouveau composant.
> Claude lit ce fichier avant de créer ou modifier un composant.
> Tous sont documentés avec démo sur la page `/design-system`.

---

## Design system : Astryx

Le site est construit avec **Astryx** (`@astryxdesign/core`), thème « portfolio » aux couleurs du site : `app/src/theme/astryxTheme.js`. C'est la seule source des tokens : couleurs en paires `[clair, sombre]`, espacements `--spacing-*` (grille de 4 px), tailles du CSS maison `--text-*`, rayons, ombres. Le thème est posé une fois pour tout le site (`App.jsx`) ; le CSS maison utilise les mêmes tokens que les composants Astryx, et aucune couleur, taille ou marge n'y est écrite en dur (seuls 0 et le filet de 1 px).

Documentation d'un composant : `npx astryx component <Nom>` (dans `app/`).

| Composant Astryx | Usage sur le site |
|---|---|
| Button, IconButton | Actions, liens de contact, footer |
| Badge | Rôles, tags projet, catégories d'outils |
| ToggleButton, ToggleButtonGroup | Filtres de compétences (accueil), ton de la lettre |
| Switch | Options on/off (lettre) |
| TextInput, TextArea | Matching IA, lettre, écrans d'accès |
| Card, Section, Grid | Cartes projet, témoignages, sections teintées |
| Heading, Text, Link | Toute la typographie de l'interface |
| Avatar, Blockquote, Divider, Tooltip, CodeBlock | Témoignages, séparateurs, page design system |
| VStack, HStack | Mise en page interne des composants |

## Composants maison

| Composant | Fichier | Rôle |
|---|---|---|
| AstryxPage | `app/src/layouts/AstryxPage.jsx` | Gabarit de toutes les pages : Navbar + contenu + Footer |
| Navbar | `app/src/layouts/Navbar.jsx` | Barre du haut (recherche, Inspecter, clair/sombre) et barre flottante en verre |
| Footer | `app/src/layouts/Footer.jsx` | Copyright + jeu 2048, email, LinkedIn, CV (Astryx) |
| CaseLayout, CaseHeader, CaseCta, OtherProjects | `app/src/layouts/CaseLayout.jsx` | Gabarit des études de cas ; `Step`, `Quote`, `MissionBanner`, `IllustrationItem` = styles éditoriaux (classes `case-*` de `global.css`) |
| ProjectCard | `app/src/components/ProjectCard/` | Carte d'étude de cas cliquable avec animation au survol |
| AccessGate | `app/src/components/AccessGate/` | Écran de code des pages privées |
| StreamingText | `app/src/components/StreamingText/` | Sous-titre du hero tapé comme une réponse de LLM |
| Intro | `app/src/components/Intro/` | Écran d'arrivée « prompt → réponse » |
| Inspector | `app/src/components/Inspector/` | Mode inspection (bouton Inspecter, ordinateur seulement) : nom du composant et token de chaque valeur, lus dans les règles CSS qui s'appliquent ; signale une valeur hors token |
| Tile2048, TileRow | `app/src/components/Game2048/Tile2048.jsx` | Tuile du jeu et rangée décorative de tuiles (accueil, page introuvable), sans charger le jeu |
| GameTeaser | `app/src/components/GameTeaser/` | Ligne « Une pause ? » de l'accueil, entre les témoignages et le contact, avec le record de Thomas |
| NotFound | `app/src/pages/NotFound.jsx` | Page 404 : retour à l'accueil ou partie de 2048 |
| Game2048 | `app/src/components/Game2048/Game2048.jsx` | Jeu 2048 de la page `/2048` : grille aux couleurs « Affiche » (tokens `--color-game-tile-*`), tuiles qui glissent, clavier et glissé du doigt, fin de partie avec prénom et entreprise facultatifs. Logique dans `app/shared/game2048.js`, partagée avec l'API. « Défier un collègue » (`challenge.js`) partage `/2048?defi=<score>` ; l'aperçu de ce lien (LinkedIn, Slack) vient de `2048.html`, écrit au build par `vite.config.js` |
| Leaderboard2048 | `app/src/components/Game2048/Leaderboard2048.jsx` | Classement en deux vues (SegmentedControl) : les 10 meilleurs joueurs ou les 10 meilleures entreprises, puis la ligne du visiteur s'il est plus loin. Le joueur de Thomas porte la mention « (l'auteur) » |
| Logo, Toast, Spotlight, AskSelection, DropOffer | `app/src/components/` | Logo et glyphe, message « Copié », recherche ⌘K, bulle de sélection, dépôt d'offre |
| AskAnswer, CountUp | `app/src/components/` | Réponse de l'IA avec ses sources ; chiffres clés qui défilent une fois à l'écran |
| Ambiance (`.d-ambiance`) | `app/src/styles/global.css` | Grille de points + halo rouge (hero, études, contact, en-tête du design system) |

## Icônes

Uniquement `@mui/icons-material`, import par icône (`import LinkedIn from '@mui/icons-material/LinkedIn'`).

## Nommer un composant pour l'Inspector

Chaque composant maison porte `data-ds="Nom"` sur son élément racine (ex. `data-ds="ProjectCard"`, `data-ds="Navbar / barre flottante"`). Les composants Astryx sont reconnus par leurs classes `astryx-*`. Un motif éditorial sans composant React (ex. `.result-list`) se nomme dans `CLASS_NAMES` (`components/Inspector/Inspector.jsx`).
