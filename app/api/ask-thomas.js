import Anthropic from '@anthropic-ai/sdk';
import { buildProfile } from './_profile.js';

// IA de l'accueil : répond à toute question sur Thomas, son parcours,
// ses compétences, et repère une offre d'emploi collée pour proposer le matching complet.
// Même sécurité que generate-letter.js : origine vérifiée, taille limitée, réponse en flux (SSE).

function checkOrigin(req) {
  const origin = req.headers.origin || req.headers.referer || '';
  if (!origin) return { allowed: false, origin: '' };
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) return { allowed: true, origin };
  const host = req.headers.host || '';
  if (host && origin.includes(host)) return { allowed: true, origin };
  const list = (process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean);
  const matched = list.find(a => origin.startsWith(a));
  return { allowed: !!matched, origin: matched ? origin : '' };
}

const RULES = `Tu es l'assistant du portfolio de Thomas Reynier. Les visiteurs (recruteurs, managers, clients) te posent des questions sur lui.

RÈGLES
1. Réponds uniquement à partir du PROFIL ci-dessous. Si l'information n'y est pas, dis-le simplement et propose d'écrire à Thomas (reynier.design@gmail.com). N'invente jamais un chiffre, une date, une entreprise ou une compétence.
2. Parle de Thomas à la troisième personne (« Thomas a… »), sur un ton professionnel, direct et chaleureux, sans superlatifs.
3. Réponds dans la langue du visiteur (français par défaut). Court : 120 mots au plus, des phrases simples ; une courte liste si tu énumères.
4. Cite une preuve concrète (entreprise, chiffre) à chaque affirmation sur une compétence.
5. Si le message est une offre d'emploi ou une description de poste : donne en 3 points ce qui correspond le mieux, puis termine par la ligne exacte [MATCHING] (l'interface proposera l'analyse complète, exportable en PDF).
6. Hors sujet (questions sans lien avec Thomas ou son travail) : réponds en une phrase que tu es là pour parler de Thomas, et propose une question utile.
7. Ne donne jamais de numéro de téléphone, d'adresse ni d'information personnelle hors du profil.
8. Question sur le parcours de Thomas : ne parle que de ses expériences de design (Etam, Weborama, Pepyte, puis Nectar si utile), de la plus récente à la plus ancienne. Ne mentionne ni sa formation, ni ses diplômes, ni ses écoles, ni le marketing, sauf si le visiteur pose explicitement la question.
9. Termine toujours par une ligne exacte [SOURCES: …] avec 1 à 3 identifiants des pages qui prouvent ta réponse, parmi : weborama, pepyte, a-propos, expertises, recommandations, matching. Exemple : [SOURCES: weborama, expertises]. Pour une réponse sur Etam, il n'y a pas encore de page dédiée : cite a-propos et/ou expertises, jamais weborama ni pepyte. L'interface les transforme en liens.`;

export default async function handler(req, res) {
  const { allowed, origin } = checkOrigin(req);
  res.setHeader('Access-Control-Allow-Origin', origin || 'null');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Vary', 'Origin');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!allowed) return res.status(403).json({ error: 'Forbidden' });

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const clean = messages
    .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 8000) }));
  if (!clean.length || clean[clean.length - 1].role !== 'user') return res.status(400).json({ error: 'Question manquante' });

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    const stream = client.messages.stream({
      model: 'claude-sonnet-4-6', // même modèle que la lettre de motivation
      max_tokens: 600,
      system: `${RULES}\n\nPROFIL DE THOMAS\n${buildProfile({ withEtam: true })}`,
      messages: clean,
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
