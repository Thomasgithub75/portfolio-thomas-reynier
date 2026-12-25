import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import ReplayOutlined from '@mui/icons-material/ReplayOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import AstryxPage from '../layouts/AstryxPage';
import Game2048 from '../components/Game2048/Game2048';
import { newGame, move, replay, bestTile, GOAL } from '../components/Game2048/engine';
import { useScores, formatScore } from '../components/Game2048/scores';
import usePageMeta from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';
import { CONTACT } from '../data/home';
import './Jeu.css';

// Jeu 2048 aux couleurs du site, avec le classement des recruteurs (api/scores.js).
// La partie en cours et le record personnel restent dans le navigateur (localStorage).

const GAME_KEY = 'jeu2048-partie';
const BEST_KEY = 'jeu2048-record';
const PLAYER_KEY = 'jeu2048-joueur';

const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* stockage indisponible */ } };

const freshGame = () => newGame(crypto.getRandomValues(new Int32Array(1))[0]);
function resumeGame() {
  const saved = read(GAME_KEY);
  const game = saved && Number.isInteger(saved.seed) && typeof saved.moves === 'string' ? replay(saved.seed, saved.moves) : null;
  return game && !game.over ? game : freshGame();
}

export default function Jeu() {
  usePageMeta('Jeu 2048 · Thomas Reynier', 'Quel est le score du meilleur recruteur ? Jouez au 2048 du design system et entrez au classement.');
  const [game, setGame] = useState(resumeGame);
  const [best, setBest] = useState(() => Number(read(BEST_KEY)) || 0);
  const [continued, setContinued] = useState(() => bestTile(game) >= GOAL); // a choisi de continuer après 2048
  const { board, publish } = useScores();
  const formRef = useRef(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { write(GAME_KEY, { seed: game.seed, moves: game.moves }); }, [game]);
  const record = Math.max(best, game.score);
  useEffect(() => { write(BEST_KEY, record); }, [record]);

  const onMove = useCallback(dir => setGame(g => move(g, dir)), []);
  const restart = () => { setBest(record); setContinued(false); setGame(freshGame()); };
  const toForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  };

  const won = bestTile(game) >= GOAL && !continued;
  const online = board.status === 'ready';
  const leader = board.top[0];

  return (
    <AstryxPage>
      <div className="ax-container jeu">
        <header className="jeu-head">
          <Heading level={1} type="display-2">Quel est le score du meilleur recruteur ?</Heading>
          <p className="jeu-answer" aria-live="polite">
            {leader
              ? <><b>{formatScore(leader.score)}</b><span>par {leader.name}{leader.company && `, ${leader.company}`}. À vous de faire mieux.</span></>
              : <span>{online ? 'Personne n’a encore joué : le premier score sera le meilleur.' : 'Fusionnez les tuiles, du token au design system.'}</span>}
          </p>
        </header>

        <div className="jeu-cols">
          <section aria-label="Partie">
            <div className="jeu-bar">
              <dl>
                <div><dt>Score</dt><dd>{formatScore(game.score)}</dd></div>
                <div><dt>Votre record</dt><dd>{formatScore(record)}</dd></div>
              </dl>
              <Button label="Recommencer" variant="secondary" icon={<ReplayOutlined sx={{ fontSize: 16 }} />} onClick={restart} />
            </div>
            <Game2048 game={game} onMove={onMove}>
              {(game.over || won) && (
                <>
                  <Heading level={2} type="display-3">{won ? 'Design system livré' : 'Plus aucun coup possible'}</Heading>
                  <Text>Votre score : <b>{formatScore(game.score)}</b></Text>
                  <HStack gap={2} wrap="wrap" hAlign="center">
                    {online && <Button label="Publier mon score" variant="primary" onClick={toForm} />}
                    {won && !game.over
                      ? <Button label="Continuer" variant="secondary" onClick={() => setContinued(true)} />
                      : <Button label="Rejouer" variant={online ? 'secondary' : 'primary'} onClick={restart} />}
                  </HStack>
                </>
              )}
            </Game2048>
            <p className="jeu-help">Flèches du clavier, ou glissez le doigt. Deux tuiles identiques fusionnent : un token devient une icône, puis un bouton, jusqu’au design system (2048).</p>
          </section>

          <section className="jeu-side" aria-labelledby="classement">
            <VStack gap={4}>
              <Heading level={2} type="display-3" id="classement">Classement</Heading>
              <Ranking board={board} />
              {online && <div ref={formRef}><PublishForm game={game} publish={publish} /></div>}
            </VStack>
            <div className="jeu-contact">
              <p>Entre deux parties, on parle de votre poste ?</p>
              <Button label="Me contacter" variant="secondary" icon={<MailOutlined sx={{ fontSize: 16 }} />} href={CONTACT.mailto} onClick={() => trackEvent.contactClick('jeu')} />
            </div>
          </section>
        </div>
      </div>
    </AstryxPage>
  );
}

function Ranking({ board }) {
  const { status, top, total } = board;
  if (status === 'loading') return <Text color="secondary">Chargement du classement…</Text>;
  if (status === 'off') return <Text color="secondary">Le classement en ligne ouvre bientôt. Votre record est gardé sur cet appareil.</Text>;
  if (status === 'error') return <Text color="secondary">Classement indisponible pour le moment. Vous pouvez quand même jouer.</Text>;
  if (!top.length) return <Text color="secondary">Aucun score publié. La première place est libre.</Text>;
  return (
    <VStack gap={2}>
      <ol className="jeu-rank">
        {top.map((p, i) => (
          <li key={`${p.name}|${p.company}`}>
            <span className="jeu-pos">{i + 1}</span>
            <span className="jeu-who"><b>{p.name}</b>{p.company && <small>{p.company}</small>}</span>
            <span className="jeu-pts">{formatScore(p.score)}</span>
          </li>
        ))}
      </ol>
      {total > top.length && <Text type="supporting">Les {top.length} meilleurs sur {total} joueurs.</Text>}
    </VStack>
  );
}

function PublishForm({ game, publish }) {
  const [player, setPlayer] = useState(() => ({ name: '', company: '', ...read(PLAYER_KEY) }));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const set = field => value => { setPlayer(p => ({ ...p, [field]: value })); setResult(null); };
  const status = field => (result?.error && (result.field || 'name') === field ? { type: 'error', message: result.error } : undefined);

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const data = await publish({ ...player, seed: game.seed, moves: game.moves });
    if (!data.error) { write(PLAYER_KEY, player); trackEvent.gameScore(data.score); }
    setResult(data);
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="jeu-form">
      <VStack gap={3}>
        <div className="jeu-fields">
          <TextInput label="Prénom" value={player.name} onChange={set('name')} status={status('name')} statusVariant="detached" />
          <TextInput label="Entreprise (facultatif)" value={player.company} onChange={set('company')} status={status('company')} statusVariant="detached" />
        </div>
        <HStack gap={3} vAlign="center" wrap="wrap">
          <Button type="submit" label={game.score ? `Publier ${formatScore(game.score)} points` : 'Publier mon score'} variant="primary" isLoading={busy} isDisabled={!game.score || player.name.trim().length < 2} />
          <span role="status" className="jeu-done">{result && !result.error && `${formatScore(result.score)} points envoyés. Votre meilleur score est à la place ${result.rank} du classement.`}</span>
        </HStack>
        <Text type="supporting">Prénom et entreprise seront visibles par tous. Pour les faire retirer, écrivez-moi.</Text>
      </VStack>
    </form>
  );
}
