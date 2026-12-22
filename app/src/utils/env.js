// Où tourne le site : en local et sur les aperçus Vercel, on montre aussi les pages en préparation.
export const isPreviewHost = import.meta.env.DEV || !window.location.hostname.endsWith('thomas-reynier.fr');

// Page « À propos » : publiée (passages « À compléter » écrits le 2026-12-22).
export const ABOUT_READY = true;
export const showAbout = ABOUT_READY || isPreviewHost;
