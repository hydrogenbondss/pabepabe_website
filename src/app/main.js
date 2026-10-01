/**
 * Shared entry for every page: fonts, styles, chrome behaviour.
 * Page-specific entries (pages/*.js) import this first.
 */
import '@fontsource/archivo/400.css';
import '@fontsource/archivo/500.css';
import '@fontsource/archivo/600.css';
import '@fontsource/archivo/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';

import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/chrome.css';
import '../styles/commerce.css';
import '../styles/home.css';
import '../styles/commerce-brand-overrides.css';
import '../styles/shop-chat.css';

import { initOverlays } from './overlays.js';
import { initShopChat } from './shop-chat.js';
import { initCartDrawer } from './cart-drawer.js';
import { initSearch } from './search.js';
import { initAnnouncements } from './header.js';
import { initNewsletter } from './newsletter.js';
import { startStars } from '../components/star.js';

initOverlays();
initCartDrawer();
initSearch();
initAnnouncements();
initNewsletter();
initShopChat();

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
  document.documentElement.classList.toggle('reduce-motion', e.matches);
});

export { startStars };
