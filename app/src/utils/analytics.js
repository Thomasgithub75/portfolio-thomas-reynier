import { track } from '@vercel/analytics';

export const trackEvent = {
  contactClick: (source) => track('contact_click', { source }),
  cvDownload: () => track('cv_download'),
  linkedinClick: (source) => track('linkedin_click', { source }),
  caseStudyOpen: (project) => track('case_study_open', { project }),
  emailCopy: () => track('email_copy'),
  // source : home, footer, search, not_found, challenge
  gameOpen: (source) => track('game_open', { source }),
  gameShare: (method) => track('game_share', { method }),
  gameScore: (score) => track('game_score', { score }),
};
