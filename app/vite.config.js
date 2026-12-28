import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const MOCK_LETTER = `Votre offre pour ce poste de **Product Designer IA** retient mon attention : les enjeux que vous décrivez autour de la structuration de l'expérience produit et de l'intégration de l'IA dans le process design correspondent exactement à ce que je pratique depuis plus de deux ans.

Chez **Weborama**, j'ai piloté en autonomie le design de quatre applications SaaS B2B dans un contexte d'intelligence artificielle sémantique. J'ai construit le Design System de zéro, de la définition des tokens à la documentation Zeroheight et l'intégration Storybook, tout en menant en parallèle la recherche utilisateur : benchmark concurrentiel, entretiens avec les POs et les équipes métier, tests modérés. C'est cette double capacité, structurer le socle et comprendre les usages, qui m'a permis d'être Founding Designer IA sur un nouveau produit SaaS, de la phase discovery jusqu'au livrable développé.

[KPI_START]**Exigence** : Designer capable de structurer un Design System et de piloter la recherche · **Ma réponse** : Design System déployé sur 4 applications (−80% de composants via Atomic Design) · UX Research complète sur chaque projet (entretiens, tests, heatmaps)[KPI_END]

Avant Weborama, chez **Pepyte** pendant deux ans, j'ai conçu le Design System d'une HR Tech SaaS de A à Z, animé des ateliers de co-construction avec les équipes produit et commerciales, conduit 10 entretiens recruteurs pour auditer la fonctionnalité de matching, et livré des prototypes testables directement utilisés en tests modérés.

L'IA n'est pas une appétence dans ma pratique : c'est une méthode installée. J'utilise **Figma Make**, **Claude Code** et des MCP servers pour accélérer chaque phase du process design, de la génération de variants à la livraison de code. Mon portfolio React a été entièrement piloté via Claude Code, sans écrire une ligne de code manuellement.

Dans l'attente d'un échange pour vous présenter mes études de cas en détail.`;

function mockApiPlugin() {
  return {
    name: 'mock-api',
    configureServer(server) {
      server.middlewares.use('/api/match-competencies', (req, res) => {
        if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }
        if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          entreprise: 'Acme Studio',
          poste: 'Product Designer Senior',
          domaine: 'acme.com',
          matched: ['ux-research', 'design-system', 'ai-usage', 'ux-flows', 'dev-collaboration', 'zero-to-one'],
        }));
      });

      // IA de l'accueil (api/ask-thomas.js) : réponse factice en local, sans clé API
      server.middlewares.use('/api/ask-thomas', (req, res) => {
        if (req.method !== 'POST') { res.writeHead(405); res.end(); return; }
        let body = '';
        req.on('data', c => { body += c; });
        req.on('end', () => {
          let last = '';
          try { const m = JSON.parse(body).messages || []; last = (m[m.length - 1] || {}).content || ''; } catch { /* corps illisible */ }
          const isOffer = last.length > 300;
          const slow = last.includes('#lent');
          const answer = isOffer
            ? "Réponse factice (local). Trois points forts pour cette offre :\n- **Design system** : −80 % de composants chez Weborama.\n- **IA** : un Design System lu par Figma Make chez Weborama.\n- **Recherche** : 10 entretiens recruteurs chez Pepyte.\n[MATCHING]\n[SOURCES: weborama, pepyte]"
            : "Réponse factice (local). Thomas est Product Designer à Paris, spécialisé en design system et en IA. Il a conçu des design systems chez Weborama et Pepyte.\n[SOURCES: weborama, a-propos]";
          res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
          if (slow) return; // « #lent » dans la question : ne répond jamais, pour tester la solution de repli (8 s)
          let i = 0;
          const t = setInterval(() => {
            if (i >= answer.length) { res.write('data: [DONE]\n\n'); clearInterval(t); res.end(); return; }
            res.write(`data: ${JSON.stringify({ text: answer.slice(i, i + 5) })}\n\n`);
            i += 5;
          }, 16);
          // res, pas req : la requête se ferme dès que son corps est lu (Node 24), ce qui couperait la réponse
          res.on('close', () => clearInterval(t));
        });
      });

      server.middlewares.use('/api/generate-letter', (req, res) => {
        if (req.method === 'OPTIONS') {
          res.writeHead(200); res.end(); return;
        }
        if (req.method !== 'POST') {
          res.writeHead(405); res.end(); return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        });

        const words = MOCK_LETTER.split('');
        let i = 0;
        const interval = setInterval(() => {
          if (i >= words.length) {
            res.write('data: [DONE]\n\n');
            clearInterval(interval);
            res.end();
            return;
          }
          const chunk = words.slice(i, i + 6).join('');
          res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
          i += 6;
        }, 18);

        req.on('close', () => clearInterval(interval));
      });
    },
  };
}

// Classement 2048 (api/game.js) : en local, la vraie fonction tourne, avec une mémoire à la place de la base
function gameApiPlugin() {
  return {
    name: 'game-api',
    configureServer(server) {
      server.middlewares.use('/api/game', async (req, res) => {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
        req.url = req.originalUrl;
        res.status = code => { res.statusCode = code; return res; };
        res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return res; };
        const { default: handler } = await server.ssrLoadModule('/api/game.js');
        await handler(req, res);
      });
    },
  };
}

// Aperçu de /2048 quand on partage le lien (LinkedIn, Slack, messageries) : ces robots ne lancent pas React et ne lisent
// que le HTML. Au build, on écrit dist/2048.html : la même page qu'index.html, avec ses propres balises de partage.
// vercel.json envoie /2048 vers ce fichier. Titre et description de l'accueil restent : usePageMeta s'en sert de base.
const GAME_META = {
  'og:url': 'https://thomas-reynier.fr/2048',
  'og:title': 'Une partie de 2048 ?',
  'og:description': 'Jouez sur le portfolio de Thomas Reynier, et faites entrer votre entreprise au classement.',
  'og:image': 'https://thomas-reynier.fr/og-2048.jpg',
  'og:image:alt': 'Grille du jeu 2048 aux couleurs du portfolio de Thomas Reynier',
  'twitter:title': 'Une partie de 2048 ?',
  'twitter:description': 'Jouez sur le portfolio de Thomas Reynier, et faites entrer votre entreprise au classement.',
  'twitter:image': 'https://thomas-reynier.fr/og-2048.jpg',
};

function gameSharePlugin() {
  let outDir;
  return {
    name: 'game-share',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() {
      let html = readFileSync(resolve(outDir, 'index.html'), 'utf8');
      for (const [key, value] of Object.entries(GAME_META)) {
        const tag = new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*"`);
        if (!tag.test(html)) throw new Error(`Balise ${key} absente d'index.html`);
        html = html.replace(tag, `$1${value}"`);
      }
      writeFileSync(resolve(outDir, '2048.html'), html);
    },
  };
}

export default defineConfig({
  plugins: [react(), mockApiPlugin(), gameApiPlugin(), gameSharePlugin()],
})
