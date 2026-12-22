import Anthropic from '@anthropic-ai/sdk';
import { buildProfile } from './_profile.js';

// Profil partagé (api/_profile.js) : la lettre est privée, elle peut citer Etam et le téléphone.
const THOMAS_PROFILE = buildProfile({ withEtam: true, withPhone: true });

const TON_INSTRUCTIONS = {
  equilibre: 'Ton équilibré, professionnel et direct. Phrases courtes. Pas de fioritures.',
  formel: 'Ton formel et structuré. Vocabulaire soutenu mais jamais pompeux.',
  concis: "Version très concise: 3 paragraphes maximum + 1 bloc KPI. Aller à l'essentiel.",
  engage: "Ton direct et engagé. Montrer une vraie compréhension du produit ou de la mission.",
};

// ── Origin validation ─────────────────────────────────────────────────────────
function getAllowedOrigins() {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);
}

function checkOrigin(req) {
  const origin = req.headers.origin || req.headers.referer || '';
  if (!origin) return { allowed: false, origin: '' };

  // Always allow local development
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
    return { allowed: true, origin };
  }

  // Allow same-host requests — covers all Vercel deployment URLs automatically
  // (preview, production, custom domain) without needing to list each one
  const host = req.headers.host || '';
  if (host && origin.includes(host)) {
    return { allowed: true, origin };
  }

  // Fallback: check against manually configured allowed origins
  const allowedOrigins = getAllowedOrigins();
  const matched = allowedOrigins.find(a => origin.startsWith(a));
  return { allowed: !!matched, origin: matched ? origin : '' };
}

// ── Handler ───────────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  const { allowed, origin } = checkOrigin(req);

  // Set CORS headers — only for the matched origin, never wildcard
  res.setHeader('Access-Control-Allow-Origin', origin || 'null');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  if (!allowed) return res.status(403).json({ error: 'Forbidden' });

  const { offre, ton = 'equilibre', entreprise = '', poste = '', contexte = '' } = req.body;

  if (!offre || offre.trim().length < 50) {
    return res.status(400).json({ error: 'Offre trop courte' });
  }
  if (offre.length > 12000) {
    return res.status(400).json({ error: 'Offre trop longue' });
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  const contexteBlock = contexte.trim()
    ? `\nCONTEXTE COMPLÉMENTAIRE (info trouvée sur l'entreprise à intégrer):\n${contexte.trim()}\n`
    : '';

  const cibleBlock = (entreprise || poste)
    ? `\nCIBLE: ${[entreprise, poste].filter(Boolean).join(' — ')}\n`
    : '';

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1400,
      messages: [{
        role: 'user',
        content: `Tu es Thomas Reynier. Rédige une lettre de motivation personnalisée pour cette offre d'emploi.

PROFIL DE THOMAS:
${THOMAS_PROFILE}
${cibleBlock}${contexteBlock}
INSTRUCTION DE TON: ${TON_INSTRUCTIONS[ton] || TON_INSTRUCTIONS.equilibre}

OFFRE D'EMPLOI:
${offre}

MÉTHODE D'ANALYSE:
1. Identifier chaque compétence, mission et qualité recherchée dans l'offre
2. Pour chacune, trouver l'expérience concrète de Thomas qui y répond directement
3. Structurer l'argumentation pour que le recruteur voie clairement: ce qu'il cherche → ce que Thomas a fait → la valeur apportée
4. Mobiliser l'ethos (crédibilité par les résultats), le logos (adéquation rationnelle), le pathos (connexion aux enjeux de l'entreprise)

STRUCTURE OBLIGATOIRE:
1. Accroche sur l'entreprise ou l'offre précisément (ce qui retient l'attention, jamais générique)
2. Expérience concrète (Etam, Weborama et/ou Pepyte, celle qui répond le mieux à la mission)
3. Bloc KPI — entre les marqueurs [KPI_START] et [KPI_END]
4. UX Research (si pertinent pour l'offre)
5. IA comme méthode installée (pas une appétence)
6. Conclusion courte et ouverte

RÈGLES STRICTES:
- Commence directement par l'accroche — jamais par "Je vous écris" ou "Suite à votre offre" ou "Madame, Monsieur"
- NE PAS inclure le header (nom, date, destinataire) — géré par l'interface
- NE PAS inclure la signature — gérée par l'interface
- Pas de tirets "—" dans le corps du texte: utiliser des virgules ou des deux-points
- Aucune affirmation générale: toujours appuyer sur une expérience concrète
- Jamais: "je suis passionné", "je suis motivé", "n'hésitez pas", superlatifs creux
- 5 à 6 paragraphes, doit tenir sur un A4
- Mettre en **gras** les éléments clés (entreprises, chiffres, compétences)
- Le bloc KPI contient: une exigence extraite de l'offre + la réponse de Thomas avec résultat chiffré
- Dernier paragraphe: conclusion ouverte courte (1-2 phrases max)`,
      }],
    });

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
        res.write(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    const isProd = process.env.NODE_ENV === 'production';
    res.write(`data: ${JSON.stringify({ error: isProd ? 'Erreur serveur' : err.message })}\n\n`);
    res.end();
  }
}
