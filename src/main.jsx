import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Registar o Service Worker (só depois do "npm run build", para não atrapalhar no "npm run dev")
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register('./sw.js');
}

// O Chrome pode avisar que a app é instalável ANTES de o React arrancar.
// Por isso apanhamos o aviso já aqui e guardamo-lo em window.pedidoInstalacao.
window.pedidoInstalacao = null;
window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  window.pedidoInstalacao = e;
});

createRoot(document.getElementById('root')).render(<App />);
