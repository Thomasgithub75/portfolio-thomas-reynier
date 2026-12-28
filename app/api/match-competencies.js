import Anthropic from '@anthropic-ai/sdk';

// Liste compacte pour le prompt ; les preuves complètes restent côté site (src/data/competencies.js).
// Revue du 2026-12-28 : l'IA relève chaque exigence de l'offre et la relie à une compétence, ou à rien.
// Les exigences sans compétence s'affichent telles quelles : le recruteur voit aussi ce qui manque.
const COMPETENCY_LIST = [
  { id: 'ux-research',               label: 'Recherche utilisateur',           keywords: 'recherche utilisateur, ux research, entretiens, interviews, discovery, questionnaire' },
  { id: 'user-tests',                label: 'Tests utilisateurs',              keywords: 'tests utilisateurs, user testing, tests modérés, usability, validation de prototypes' },
  { id: 'workshops',                 label: "Animation d'ateliers",            keywords: 'atelier, workshop, facilitation, co-construction, co-création' },
  { id: 'benchmark',                 label: 'Benchmark',                       keywords: 'benchmark, veille, analyse concurrentielle' },
  { id: 'ux-flows',                  label: 'Conception de parcours',          keywords: 'parcours utilisateur, user flow, ux design, ui design, prototypage, maquettes, refonte' },
  { id: 'design-system',             label: 'Design system',                   keywords: 'design system, composants, atomic design, tokens, variables, bibliothèque, gouvernance, multimarque' },
  { id: 'dev-collaboration',         label: 'Collaboration avec les développeurs', keywords: 'développeurs, handoff, specs, front, intégration, agile, livraison' },
  { id: 'ai-usage',                  label: "Intégration de l'IA dans le design", keywords: 'ia, ai, ia générative, llm, claude, figma make, automatisation, agents, prompts' },
  { id: 'zero-to-one',               label: 'Conception de 0 à 1',             keywords: 'from scratch, nouveau produit, founding designer, mvp, lancement' },
  { id: 'mobile-first',              label: 'Design mobile et multi-supports', keywords: 'mobile, mobile-first, application mobile, responsive, app' },
  { id: 'prioritization',            label: 'Priorisation produit',            keywords: 'priorisation, roadmap, backlog, arbitrage, valeur, impact' },
  { id: 'documentation',             label: 'Documentation et specs',          keywords: 'documentation, specs, zeroheight, storybook, guidelines' },
  { id: 'product-vision',            label: 'Vision produit',                  keywords: 'vision produit, stratégie produit, product thinking' },
  { id: 'ux-writing',                label: 'UX writing',                      keywords: 'ux writing, microcopy, wording, content design' },
  { id: 'stakeholder-communication', label: 'Alignement des équipes',          keywords: 'parties prenantes, stakeholders, présentation, alignement, conduite du changement, accompagnement' },
  { id: 'experience',                label: "Années d'expérience",             keywords: "4 ans de product design (SaaS B2B), puis Design System Manager depuis juillet 2026. Ne relier que si l'offre demande 5 ans ou moins" },
  { id: 'tools',                     label: 'Outils',                          keywords: 'Figma, Figma Make, Zeroheight, Storybook, Supernova, Jira, Notion, Claude Code, Mobbin, Bitbucket, GitHub. Ne relier que si les outils demandés sont dans cette liste' },
  { id: 'languages',                 label: 'Langues',                         keywords: 'français natif, anglais professionnel. Ne relier que si ces niveaux suffisent' },
];
const IDS = new Set(COMPETENCY_LIST.map(c => c.id));

// La réponse peut arriver entourée de ```json : on garde l'objet seul
function parseJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('No JSON');
  return JSON.parse(text.slice(start, end + 1));
}

function checkOrigin(req) {
  const origin = req.headers.origin || req.headers.referer || '';
  if (!origin) return { allowed: false, origin: '' };
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) return { allowed: true, origin };
  const host = req.headers.host || '';
  if (host && origin.includes(host)) return { allowed: true, origin };
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean);
  const matched = allowed.find(a => origin.startsWith(a));
  return { allowed: !!matched, origin: matched ? origin : '' };
}

export default async function handler(req, res) {
  const { allowed, origin } = checkOrigin(req);
  res.setHeader('Access-Control-Allow-Origin', origin || 'null');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!allowed) return res.status(403).json({ error: 'Forbidden' });

  const { offre } = req.body;
  if (!offre || offre.trim().length < 50) {
    return res.status(400).json({ error: 'Offre trop courte' });
  }
  if (offre.length > 12000) {
    return res.status(400).json({ error: 'Offre trop longue' });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const competencyListText = COMPETENCY_LIST
    .map(c => `- ${c.id} : ${c.label} (mots-clés : ${c.keywords})`)
    .join('\n');

  try {
    // Modèle actuel ; si l'API le refuse, l'ancien prend le relais pour que l'outil reste disponible
    const ask = model => client.messages.create({
      model,
      max_tokens: 1200,
      messages: [{
        role: 'user',
        content: `Tu analyses une offre d'emploi pour le portfolio de Thomas Reynier, Product Designer et Design System Manager.

Compétences de Thomas qui ont une preuve dans son portfolio (id : libellé, mots-clés) :
${competencyListText}

Offre d'emploi :
---
${offre}
---

Relève les exigences de l'offre : compétences, missions clés, expérience, outils, langues. Ignore le salaire, les avantages, la présentation de l'entreprise et les qualités générales (curiosité, esprit d'équipe…).
Pour chaque exigence, donne l'id de la compétence qui y répond, ou null si aucune compétence de la liste n'y répond vraiment. Sois honnête : en cas de doute, null.

Retourne UNIQUEMENT un objet JSON valide, sans markdown :
{
  "entreprise": "nom de l'entreprise, ou null",
  "poste": "intitulé du poste, ou null",
  "exigences": [
    { "texte": "l'exigence, reformulée en français en moins de 90 caractères", "id": "id ou null" }
  ]
}

Règles :
- Entre 4 et 10 exigences, les plus importantes d'abord
- Une exigence = une idée ; deux exigences peuvent avoir le même id
- N'utilise que les ids de la liste`,
      }],
    });
    let model = 'claude-sonnet-5-5';
    let message;
    try {
      message = await ask(model);
    } catch (err) {
      if (err?.status !== 404 && err?.status !== 400) throw err;
      model = 'claude-sonnet-4-6';
      message = await ask(model);
    }
    res.setHeader('X-Model', model);

    const json = parseJson(message.content[0].text);
    if (!Array.isArray(json.exigences)) throw new Error('Invalid response shape');
    const exigences = json.exigences
      .filter(e => e && typeof e.texte === 'string' && e.texte.trim())
      .slice(0, 10)
      .map(e => ({ texte: e.texte.trim().slice(0, 140), id: IDS.has(e.id) ? e.id : null }));
    return res.status(200).json({
      entreprise: typeof json.entreprise === 'string' ? json.entreprise : null,
      poste: typeof json.poste === 'string' ? json.poste : null,
      exigences,
    });
  } catch (err) {
    const isProd = process.env.NODE_ENV === 'production';
    return res.status(500).json({ error: isProd ? 'Erreur serveur' : err.message });
  }
}
