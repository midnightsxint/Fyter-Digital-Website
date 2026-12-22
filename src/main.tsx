import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const hasSsrContent = container.firstElementChild !== null && !container.innerHTML.includes('<!--ssr-html-->');

if (hasSsrContent) {
  hydrateRoot(container, <App initialPath={window.location.pathname} />);
} else {
  createRoot(container).render(<App />);
}
