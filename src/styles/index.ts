// Global styles of the site, imported once by the client entry. The build turns them into the
// stylesheet linked by every pre-rendered page, with the fonts served from the site itself.

// Self-hosted fonts (ADR 004). Each file declares `font-display: swap`.
import '@fontsource-variable/playfair/opsz.css';
import '@fontsource-variable/playfair/opsz-italic.css';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource-variable/red-hat-mono/wght.css';

// Tokens first: the base styles depend on them.
import './tokens.css';
import './base.css';
