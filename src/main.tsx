import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { startPerformanceGovernor } from './lib/performance';

const legacy = new Set(['speed','scan','exposure','audit','contact','questions','demo','investigation','leadership','founder','field-ticket','licenses','approvals','sample-sheet','work']);
const routeLegacyAnchor = () => {
  if (legacy.has(window.location.hash.slice(1)) && window.location.pathname === '/') {
    window.location.replace('/?design=classic' + window.location.hash);
    return true;
  }
  return false;
};
if (!routeLegacyAnchor()) {
  startPerformanceGovernor();
  window.addEventListener('hashchange', routeLegacyAnchor);
  createRoot(document.getElementById('root')!).render(<App />);
}
