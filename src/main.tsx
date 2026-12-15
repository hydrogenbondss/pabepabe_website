import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// Opt-in, tab-scoped access to the PB14 asset review utility.
// The flag survives client-side navigation from the preview landing page to a product page.
if (typeof window !== 'undefined') {
  const modelReviewParam = new URLSearchParams(window.location.search).get('modelReview');
  try {
    if (modelReviewParam === '1') {
      window.sessionStorage.setItem('pabepabe:pb14-model-review', '1');
    } else if (modelReviewParam === '0') {
      window.sessionStorage.removeItem('pabepabe:pb14-model-review');
    }
  } catch {
    // The viewer remains unavailable when session storage is blocked.
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
