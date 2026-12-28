import { useState, useRef, useEffect } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Link } from '@astryxdesign/core/Link';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import CheckRounded from '@mui/icons-material/CheckRounded';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import WorkOutline from "@mui/icons-material/WorkOutlineOutlined";
import AstryxPage from '../layouts/AstryxPage';
import usePageMeta from '../hooks/usePageMeta';
import { readOffer } from '../components/DropOffer/readOffer';
import { COMPETENCIES } from '../data/competencies';
import { MATCHING_EXAMPLES as EXAMPLES } from '../data/matching';
import { CONTACT } from '../data/home';
import './JobMatcher.css';

// Matching IA (revue du 2026-12-28) : chaque exigence de l'offre face à une preuve écrite par Thomas,
// et la liste de ce que l'offre demande sans preuve dans le portfolio. Pas de pourcentage.
// Impression (export PDF) : les éléments .no-print, la barre de navigation et le pied de page sont masqués.

function RouterAnchor({ href, ...props }) {
  return <RouterLink to={href} {...props} />;
}

const STEPS = ["Lecture de l'offre", 'Repérage des exigences', 'Choix des preuves'];

// Regroupe les exigences par compétence ; celles sans preuve forment la liste des écarts
function buildResult(exigences) {
  const covered = [];
  const gaps = [];
  for (const e of exigences) {
    const comp = e.id && COMPETENCIES.find(c => c.id === e.id);
    if (!comp) { gaps.push(e.texte); continue; }
    const group = covered.find(g => g.comp.id === comp.id);
    if (group) group.exigences.push(e.texte);
    else covered.push({ comp, exigences: [e.texte] });
  }
  return { covered, gaps, total: exigences.length, coveredCount: exigences.length - gaps.length };
}

// Initiales de l'entreprise ; sans nom d'entreprise, une icône neutre
function CompanyMark({ name }) {
  const initials = (name || '').replace(/[^\p{L}\p{N} ]/gu, '').trim().slice(0, 2).toUpperCase();
  return <span className="jm-logo" aria-hidden="true">{initials || <WorkOutline sx={{ fontSize: 24 }} />}</span>;
}

export default function JobMatcher() {
  const location = useLocation();
  const navigate = useNavigate();
  const [offre, setOffre] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState(null); // 'short' | 'server' | 'file'
  const [result, setResult] = useState(null);
  const [meta, setMeta] = useState(null);
  const resultsRef = useRef(null);
  const fileRef = useRef(null);

  usePageMeta(
    'Matching IA · Thomas Reynier',
    "Collez une offre d'emploi : l'IA met chaque exigence face à une preuve tirée des études de Thomas Reynier, et montre ce qui manque.",
  );

  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Offre transmise par une autre page (dépôt d'un PDF sur le site, accueil de /proposition) : analysée tout de suite
  useEffect(() => {
    const incoming = location.state?.offre;
    if (!incoming) return;
    setOffre(incoming);
    navigate(location.pathname, { replace: true, state: null });
    handleAnalyse(null, incoming);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  // Étapes affichées pendant l'attente
  useEffect(() => {
    if (!loading) return;
    setStep(0);
    const t1 = setTimeout(() => setStep(1), 900);
    const t2 = setTimeout(() => setStep(2), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [loading]);

  async function handleAnalyse(e, text = offre) {
    if (e?.preventDefault) e.preventDefault();
    if (text.trim().length < 50) { setError('short'); return; }
    setError(null);
    setLoading(true);
    setResult(null);
    setMeta(null);
    try {
      const res = await fetch('/api/match-competencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offre: text }),
      });
      if (!res.ok) throw new Error('Erreur serveur');
      const data = await res.json();
      if (!Array.isArray(data.exigences)) throw new Error('Réponse invalide');
      setMeta({ entreprise: data.entreprise, poste: data.poste });
      setResult(buildResult(data.exigences));
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    } catch {
      setError('server');
    } finally {
      setLoading(false);
    }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    setError(null);
    try {
      const text = await readOffer({ files: [file], getData: () => '' });
      setOffre(text);
      handleAnalyse(null, text);
    } catch {
      setError('file');
    } finally {
      setReading(false);
    }
  }

  function tryExample(text) {
    setOffre(text);
    handleAnalyse(null, text);
  }

  const today = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const status = error === 'short'
    ? { type: 'error', message: "Collez l'offre complète : intitulé, missions et profil recherché." }
    : error === 'file'
      ? { type: 'error', message: 'Ce fichier ne se lit pas. Déposez un PDF avec du texte, ou collez l’offre.' }
      : undefined;
  const subject = meta?.poste
    ? `Échange : ${meta.poste}${meta.entreprise ? ` chez ${meta.entreprise}` : ''}`
    : 'Échange suite au matching IA';
  const mailto = `${CONTACT.mailto}?subject=${encodeURIComponent(subject)}`;

  return (
    <AstryxPage>
      <div className="jm-page">
        {/* ── En-tête : masqué à l'impression ── */}
        <div className="jm-header no-print">
          <div className="container">
            <VStack gap={3}>
              <Link as={RouterAnchor} href="/#fonctionnalite-ia" color="secondary" isStandalone>
                <HStack gap={1} vAlign="center"><ArrowBack sx={{ fontSize: 14 }} />Retour</HStack>
              </Link>
              <p className="section-label">Matching IA</p>
              <Heading level={1} type="display-2">Collez une offre : l'IA montre ce qui correspond<span className="jm-sq" /></Heading>
              <p className="jm-intro">
                Chaque exigence de l'offre face à une preuve tirée de mes études, et ce que l'offre demande que mon portfolio ne montre pas. Résultat à exporter en PDF.
              </p>
            </VStack>
          </div>
        </div>

        {/* ── Formulaire : masqué à l'impression ── */}
        <div className="container no-print jm-form">
          <form onSubmit={handleAnalyse}>
            <VStack gap={4}>
              <TextArea
                label="Votre offre d'emploi"
                value={offre}
                onChange={value => { setOffre(value); setError(null); }}
                placeholder="Collez l'offre complète : intitulé, missions, profil recherché…"
                rows={10}
                status={status}
                statusVariant="detached"
              />
              <div className="jm-examples">
                <span>Pas d'offre sous la main ? Essayez :</span>
                {EXAMPLES.map(ex => (
                  <button key={ex.label} type="button" className="jm-chip" onClick={() => tryExample(ex.text)} disabled={loading}>
                    {ex.label}
                  </button>
                ))}
              </div>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Button
                  type="submit"
                  label={loading ? 'Analyse en cours…' : "Lancer l'analyse"}
                  variant="primary"
                  size="lg"
                  isLoading={loading}
                  isDisabled={offre.trim().length < 10 || reading}
                  icon={<AutoAwesomeOutlined sx={{ fontSize: 16 }} />}
                />
                <Button
                  label={reading ? 'Lecture du fichier…' : 'Importer un PDF'}
                  variant="secondary"
                  size="lg"
                  isLoading={reading}
                  isDisabled={loading}
                  icon={<UploadFileOutlined sx={{ fontSize: 16 }} />}
                  onClick={() => fileRef.current?.click()}
                />
                <input ref={fileRef} type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" hidden onChange={handleFile} />
              </HStack>
              <p className="jm-trust">
                <LockOutlined aria-hidden="true" />
                L'IA choisit parmi des preuves que j'ai écrites, elle n'en rédige aucune. Votre offre n'est pas enregistrée.
              </p>

              {loading && (
                <ol className="jm-steps" aria-live="polite">
                  {STEPS.map((label, i) => (
                    <li key={label} className={i < step ? 'is-done' : i === step ? 'is-current' : ''}>
                      <span className="jm-step-dot">{i < step && <CheckRounded aria-hidden="true" />}</span>
                      {label}
                    </li>
                  ))}
                </ol>
              )}

              {error === 'server' && (
                <div className="jm-error" role="alert">
                  <Text weight="semibold">L'analyse n'a pas abouti. Réessayez dans quelques secondes.</Text>
                  <Text type="supporting">En attendant, mes études et mon CV montrent les mêmes preuves.</Text>
                  <HStack gap={2} wrap="wrap">
                    <Button label="Voir mes études" variant="secondary" size="sm" href="/#projets" />
                    <Button label="Mon CV (PDF)" variant="secondary" size="sm" href={CONTACT.cv} target="_blank" icon={<FileDownloadOutlined sx={{ fontSize: 14 }} />} />
                  </HStack>
                </div>
              )}
            </VStack>
          </form>
        </div>

        {/* ── Résultats : visibles à l'écran et dans le PDF ── */}
        {result && (
          <div ref={resultsRef} className="container jm-results">
            <VStack gap={5}>
              <div className="no-print"><Divider /></div>

              {/* Offre × Thomas */}
              <Card padding={6}>
                <div className="jm-match">
                  <HStack gap={3} vAlign="center">
                    <CompanyMark name={meta?.entreprise} />
                    <VStack gap={0.5}>
                      <Text type="label" color="secondary">Offre analysée</Text>
                      <Text size="lg" weight="bold">{meta?.poste || 'Poste non précisé'}</Text>
                      <Text type="supporting">{meta?.entreprise || 'Entreprise non précisée'}</Text>
                    </VStack>
                  </HStack>
                  <span className="jm-times" aria-hidden="true">×</span>
                  <HStack gap={3} vAlign="center">
                    <img className="jm-avatar" src="/images/profile-thumb.jpg" alt="" />
                    <VStack gap={0.5}>
                      <Text type="label" color="secondary">Candidat</Text>
                      <Text size="lg" weight="bold">Thomas Reynier</Text>
                      <Text type="supporting">Design System Manager · Product Designer · Paris</Text>
                    </VStack>
                  </HStack>
                </div>
              </Card>

              {/* Bilan + export PDF */}
              <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
                <VStack gap={0.5}>
                  <Heading level={2}>
                    {result.coveredCount} exigence{result.coveredCount > 1 ? 's' : ''} sur {result.total} couverte{result.coveredCount > 1 ? 's' : ''} par une preuve
                  </Heading>
                  <Text type="supporting">Analyse du {today} · thomas-reynier.fr/fonctionnalite-ia</Text>
                </VStack>
                <div className="no-print">
                  <Button label="Exporter en PDF" variant="secondary" size="sm" icon={<PrintOutlined sx={{ fontSize: 16 }} />} onClick={() => window.print()} />
                </div>
              </HStack>

              {/* Exigences couvertes */}
              <VStack gap={4}>
                {result.covered.map(({ comp, exigences }, idx) => (
                  <div key={comp.id} className="jm-card">
                    <Card padding={0}>
                      <div className="jm-card-head">
                        <span className="jm-num">{idx + 1}</span>
                        <div>
                          <p className="jm-req-label">Dans l'offre</p>
                          {exigences.map(t => <p key={t} className="jm-req">« {t} »</p>)}
                        </div>
                      </div>
                      {comp.projects.slice(0, 2).map(proj => (
                        <div key={proj.name} className="jm-proof">
                          <Divider />
                          <VStack gap={2} padding={5}>
                            <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
                              <HStack gap={2} vAlign="center">
                                <img className={`jm-proj-logo${proj.isCv ? ' is-round' : ''}${proj.framed ? ' is-framed' : ''}`} src={proj.logo} alt="" />
                                <Text weight="bold" size="sm">{proj.name}</Text>
                                {proj.tag && <span className="jm-tag">{proj.tag}</span>}
                              </HStack>
                              <span className="no-print">
                                {proj.locked
                                  ? <Badge label="Présentée en entretien" icon={<LockOutlined sx={{ fontSize: 12 }} />} />
                                  : proj.url && (
                                    <Link href={proj.url} target="_blank" isStandalone size="sm" weight="semibold">
                                      <HStack gap={1} vAlign="center">{proj.isCv ? 'Ouvrir le CV' : "Voir dans l'étude"}<ArrowForward sx={{ fontSize: 12 }} /></HStack>
                                    </Link>
                                  )}
                              </span>
                            </HStack>
                            <p className="jm-proof-text">{proj.proof}</p>
                            <p className="print-url">
                              {proj.locked ? 'Présentée en entretien' : proj.url ? `thomas-reynier.fr${proj.url}` : ''}
                            </p>
                          </VStack>
                        </div>
                      ))}
                    </Card>
                  </div>
                ))}
              </VStack>

              {/* Écarts : ce que l'offre demande sans preuve dans le portfolio */}
              {result.gaps.length > 0 && (
                <div className="jm-gaps jm-card">
                  <Heading level={3}>Ce que l'offre demande et que mon portfolio ne montre pas</Heading>
                  <ul>
                    {result.gaps.map(t => <li key={t}>{t}</li>)}
                  </ul>
                  <Text type="supporting">Ces points ne figurent pas dans mes études. On peut en parler en entretien.</Text>
                </div>
              )}

              {/* Contact : masqué à l'impression */}
              <div className="jm-cta no-print">
                <VStack gap={1}>
                  <Text weight="bold">La suite se passe en entretien</Text>
                  <Text type="supporting">Je vous présente chaque preuve en détail, et on parle aussi de ce qui manque. Prenons 30 minutes.</Text>
                </VStack>
                <Button label="Planifier un échange" variant="primary" href={mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} />
              </div>
            </VStack>
          </div>
        )}
      </div>
    </AstryxPage>
  );
}
