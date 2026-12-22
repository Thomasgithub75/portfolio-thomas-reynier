import { createContext } from 'react';

// Vrai quand la page s'affiche dans le squelette de la proposition (/proposition) : AstryxPage n'y remet
// ni la Navbar, ni le footer, ni son propre thème, déjà fournis par le squelette.
export const ShellContext = createContext(false);
