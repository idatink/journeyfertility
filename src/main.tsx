import { createRoot } from 'react-dom/client';
import App from './site/App';
import './styles/index.css';
import './site/tokens.css';
import './site/system.css';
import './site/art.css';
import './site/site.css';
import { startAnalytics } from './app/lib/analytics';

startAnalytics();

createRoot(document.getElementById('root')!).render(<App />);
