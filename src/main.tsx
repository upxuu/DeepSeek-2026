import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const countVisit = import.meta.env.PROD && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  && navigator.doNotTrack !== '1';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {countVisit && <iframe hidden title="访问统计" sandbox="allow-scripts" referrerPolicy="no-referrer" src="./visit.html" />}
  </StrictMode>,
);
