import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { VStack, HStack } from '@astryxdesign/core/Layout';
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined';
import AstryxPage from '../layouts/AstryxPage';
import { TileRow } from '../components/Game2048/Tile2048';
import usePageMeta from '../hooks/usePageMeta';
import { trackEvent } from '../utils/analytics';
import './NotFound.css';

// Adresse inconnue (2026-12-28) : avant, l'écran restait vide.
export default function NotFound() {
  const navigate = useNavigate();
  usePageMeta('Page introuvable · Thomas Reynier', 'Cette page n’existe pas.');

  // Vercel sert index.html avec un code 200 pour toute adresse : on demande aux moteurs de ne pas la référencer
  useEffect(() => {
    window.scrollTo(0, 0);
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex';
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);

  return (
    <AstryxPage>
      <section className="ax-container not-found" data-ds="NotFound">
        <VStack gap={6}>
          <TileRow values={[4, 0, 4]} size="lg" />
          <VStack gap={3}>
            <p className="section-label">Erreur 404</p>
            <Heading level={1} type="display-2">Cette page n’existe pas. Le jeu, si<span className="d-sq" aria-hidden="true" /></Heading>
            <Text color="secondary">Le lien est peut-être ancien, ou l’adresse mal recopiée.</Text>
          </VStack>
          <HStack gap={2} wrap="wrap">
            <Button label="Retour à l’accueil" variant="primary" size="lg" onClick={() => navigate('/')} />
            <Button label="Jouer à 2048" variant="secondary" size="lg" icon={<SportsEsportsOutlined sx={{ fontSize: 18 }} />} onClick={() => { trackEvent.gameOpen('not_found'); navigate('/2048'); }} />
          </HStack>
        </VStack>
      </section>
    </AstryxPage>
  );
}
