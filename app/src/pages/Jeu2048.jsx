import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import MailOutlined from '@mui/icons-material/MailOutlined';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import AstryxPage from '../layouts/AstryxPage';
import Game2048 from '../components/Game2048/Game2048';
import Leaderboard2048 from '../components/Game2048/Leaderboard2048';
import { fetchBoard, rememberOwnerKey } from '../components/Game2048/useGame2048';
import { readChallenge } from '../components/Game2048/challenge';
import { formatScore } from '../components/Game2048/format';
import usePageMeta from '../hooks/usePageMeta';
import { CONTACT } from '../data/home';
import { trackEvent } from '../utils/analytics';
import './Jeu2048.css';

// Page « 2048 » (2026-12-28) : un jeu ouvert à tous les visiteurs, avec un classement partagé.
// Le serveur rejoue chaque partie avant de l'enregistrer (api/game.js).
const REFRESH_MS = 30000; // le classement se met à jour seul pendant qu'on joue

export default function Jeu2048() {
  usePageMeta(
    '2048 · Thomas Reynier, Product Designer',
    'Une partie de 2048 sur le portfolio de Thomas Reynier, avec le classement des visiteurs.',
  );
  const [board, setBoard] = useState(undefined);
  const owner = board?.owner;
  // Arrivée par le lien d'un collègue (/2048?defi=<score>) : son score remplace le record de Thomas comme objectif
  const [challenge] = useState(readChallenge);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (readChallenge()) trackEvent.gameOpen('challenge');
    rememberOwnerKey();
    let alive = true;
    const load = () => fetchBoard().then(data => { if (alive) setBoard(data); });
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const onSubmitted = useCallback(data => {
    setBoard(data);
    trackEvent.gameScore?.(data.score);
  }, []);

  return (
    <AstryxPage>
      <div className="jeu2048">
        <section className="ax-container jeu2048-play">
          <div className="jeu2048-intro">
            <VStack gap={3}>
              <p className="section-label">Pause</p>
              <Heading level={1} type="display-2">2048<span className="d-sq" aria-hidden="true" /></Heading>
              <p className="jeu2048-lead">
                Faites glisser les tuiles. Deux tuiles identiques fusionnent. Visez 2048, puis la tête du classement.
              </p>
              {/* Le meilleur score de Thomas, joué sur le site (api/game.js, GAME_OWNER_KEY) ; rien tant qu'il n'a pas joué */}
              {challenge && (
                <p className="jeu2048-target">
                  <span>On vous défie : <strong>{formatScore(challenge)} points</strong> à battre.</span>
                </p>
              )}
              {!challenge && owner && !owner.you && (
                <p className="jeu2048-target">
                  <span>À battre : mon record, <strong>{formatScore(owner.score)} points</strong>.</span>
                </p>
              )}
            </VStack>
          </div>
          <div className="jeu2048-game"><Game2048 onSubmitted={onSubmitted} challenge={challenge} /></div>
          <div className="jeu2048-ranking"><Leaderboard2048 data={board} /></div>
        </section>

        <section className="ax-container jeu2048-end">
          <VStack gap={3}>
            <Heading level={2} type="display-3">Une question sur mon travail ?</Heading>
            <Text color="secondary">Je réponds à chaque message.</Text>
            <HStack gap={2} wrap="wrap">
              <Button label="Me contacter" variant="primary" href={CONTACT.mailto} icon={<MailOutlined sx={{ fontSize: 16 }} />} onClick={() => trackEvent.contactClick('2048')} />
              <RouterLink to="/#projets" className="jeu2048-link">Voir mes projets<ArrowForwardRounded aria-hidden="true" /></RouterLink>
            </HStack>
          </VStack>
        </section>
      </div>
    </AstryxPage>
  );
}
