import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const legacy = new Set(['speed','scan','exposure','audit','contact','questions','demo','investigation','leadership','founder','field-ticket','licenses','approvals','sample-sheet','work']);
const anchor = window.location.hash.slice(1);
if (legacy.has(anchor) && window.location.pathname === '/') {
  window.location.replace('/?design=classic' + window.location.hash);
} else {
  createRoot(document.getElementById('root')!).render(<App />);
}

