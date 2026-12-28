import { IconButton } from '@astryxdesign/core/IconButton';
import { Text } from '@astryxdesign/core/Text';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/Layout';
import MailOutlined from '@mui/icons-material/MailOutlined';
import LinkedIn from '@mui/icons-material/LinkedIn';
import FileDownloadOutlined from '@mui/icons-material/FileDownloadOutlined';
import SportsEsportsOutlined from '@mui/icons-material/SportsEsportsOutlined';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { trackEvent } from '../utils/analytics';
import { CONTACT } from '../data/home';

// Footer Astryx — à placer dans un <Theme> (voir AstryxPage)
export default function Footer() {
  const { pathname } = useLocation();
  const open = (url, track) => { track?.(); window.open(url, '_blank', 'noopener'); };
  return (
    <footer className="ax-container ax-footer" data-ds="Footer">
      <Divider />
      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
        <Text type="supporting">© 2026 Thomas Reynier · Product Designer · Paris</Text>
        <HStack gap={1} vAlign="center">
          {/* En toutes lettres : sur téléphone, une icône seule ne dit pas qu'il y a un jeu */}
          {pathname !== '/2048' && (
            <RouterLink to="/2048" className="ax-footer-game" onClick={() => trackEvent.gameOpen('footer')}>
              <SportsEsportsOutlined sx={{ fontSize: 18 }} aria-hidden="true" />Jouer à 2048
            </RouterLink>
          )}
          <IconButton label="Email" tooltip={CONTACT.email} icon={<MailOutlined sx={{ fontSize: 18 }} />} variant="ghost" onClick={() => { trackEvent.contactClick('footer'); window.location.href = CONTACT.mailto; }} />
          <IconButton label="LinkedIn" tooltip="Voir mon profil LinkedIn" icon={<LinkedIn sx={{ fontSize: 18 }} />} variant="ghost" onClick={() => open(CONTACT.linkedin, () => trackEvent.linkedinClick('footer'))} />
          <IconButton label="Télécharger mon CV (PDF)" tooltip="Télécharger mon CV (PDF)" icon={<FileDownloadOutlined sx={{ fontSize: 18 }} />} variant="ghost" onClick={() => open(CONTACT.cv, trackEvent.cvDownload)} />
        </HStack>
      </HStack>
    </footer>
  );
}
