import { createRoot, hydrateRoot } from 'react-dom/client';
import { normalizePathname } from './config/routes';
import App, { isInquiry } from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const hasSsrContent = container.firstElementChild !== null && !container.innerHTML.includes('<!--ssr-html-->');

if (hasSsrContent) {
  const path = normalizePathname(window.location.pathname);
  if (isInquiry(path)) {
    void import('./routes/Inquiries').then(({ default: Forms }) =>
      hydrateRoot(container, <App initialPath={path} Forms={Forms} />),
    );
  } else if (path !== '/') {
    void import('./routes/Interior').then(({ default: Interior }) =>
      hydrateRoot(container, <App initialPath={path} Interior={Interior} />),
    );
  } else {
    hydrateRoot(container, <App initialPath={path} />);
  }
} else {
  createRoot(container).render(<App />);
}
