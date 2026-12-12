// SERVICE WORKER — corre "por trás" da app, entre a app e a internet.
// Muda este número sempre que alterares os ficheiros, para forçar a atualização.
const VERSAO = 'pipocas-v3';

// Ficheiros guardados logo na instalação
const FICHEIROS_APP = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// 1) Instalação: guarda os ficheiros na cache
self.addEventListener('install', function (evento) {
  evento.waitUntil(
    caches.open(VERSAO).then(function (cache) {
      return cache.addAll(FICHEIROS_APP);
    })
  );
  self.skipWaiting();
});

// 2) Ativação: apaga as caches de versões antigas
self.addEventListener('activate', function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nomes) {
      const apagar = [];
      for (let i = 0; i < nomes.length; i++) {
        if (nomes[i] !== VERSAO) {
          apagar.push(caches.delete(nomes[i]));
        }
      }
      return Promise.all(apagar);
    })
  );
  self.clients.claim();
});

// 3) Cada pedido da app passa por aqui
self.addEventListener('fetch', function (evento) {
  // As pesquisas na API vão sempre à internet (não funcionam offline)
  if (evento.request.url.includes('api.tvmaze.com')) return;

  // A página em si: tenta a internet primeiro (para veres logo as novidades),
  // e só usa a cópia guardada se estiver offline
  if (evento.request.mode === 'navigate') {
    evento.respondWith(
      fetch(evento.request).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  // O resto: usa a cópia guardada; se não houver, vai à internet e guarda uma cópia.
  // (Assim o JS e o CSS que o Vite gera e os pósteres também ficam guardados.)
  evento.respondWith(
    caches.match(evento.request).then(function (guardada) {
      if (guardada) return guardada;

      return fetch(evento.request).then(function (resposta) {
        const copia = resposta.clone();
        caches.open(VERSAO).then(function (cache) {
          cache.put(evento.request, copia);
        });
        return resposta;
      });
    })
  );
});

// Quando se toca numa notificação, abre a app
self.addEventListener('notificationclick', function (evento) {
  evento.notification.close();
  evento.waitUntil(self.clients.openWindow('./'));
});
