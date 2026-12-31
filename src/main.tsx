import { createRoot } from 'react-dom/client';
import '@fontsource/be-vietnam-pro/400.css'; import '@fontsource/be-vietnam-pro/600.css'; import '@fontsource/be-vietnam-pro/700.css';
import './ui/style.css';
import { App } from './ui/App';
import { batDauAm } from './ui/am';
batDauAm();
createRoot(document.getElementById('root')!).render(<App />);
