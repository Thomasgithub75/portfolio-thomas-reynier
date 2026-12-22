import { createContext } from 'react';

// Contexte du site (versions A et C) :
// - home : l'accueil de la version en cours, '/' (A) ou '/proposition-3' (C) ; sert aux ancres et au logo ;
// - openSpotlight : ouvre la recherche centrale.
// - askAI(question) : ouvre la recherche et pose la question à l'IA.
export const SiteContext = createContext({ home: '/', openSpotlight: () => {}, askAI: () => {} });
