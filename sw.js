/* Service worker: guarda o app no aparelho para abrir sem internet.
   O app abre SEMPRE da cópia guardada: na hora, com ou sem internet, com sinal bom ou ruim.
   A cópia só troca quando a versão nova foi baixada inteira (install), para nunca misturar arquivos de duas versões. */
const CACHE = 'auditoria-v1.9.0';
const SHELL = ['./', 'index.html', 'app.js', 'config.js', 'app-v141.webmanifest', 'icons/selo2-192.png', 'icons/selo2-512.png', 'icons/shopping-logo.png', 'icons/selo2-apple-180.png'];
const FONTES = 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => {
    // opcionais: guardados à parte, não travam a instalação
    c.add('xlsx.full.min.js').catch(() => {});             // leitor de Excel
    fetch(FONTES, { mode: 'no-cors' }).then(r => c.put(FONTES, r)).catch(() => {});
    return c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // apaga só as cópias antigas deste app (o Auditoria em Loja guarda a dele no mesmo endereço)
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('auditoria-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Resposta boa para guardar: completa e do próprio endereço pedido (não a página de login de um Wi-Fi) */
const guardavel = res => !!res && (res.type === 'opaque' || (res.status === 200 && !res.redirected));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // chamadas à planilha (POST) vão direto
  const url = new URL(req.url);
  if (url.pathname.endsWith('version.json')) return;      // sempre da rede
  const externo = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'].includes(url.hostname);
  if (url.origin !== location.origin && !externo) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let guardado = await cache.match(req, { ignoreSearch: !externo });
    if (!guardado && req.mode === 'navigate') guardado = await cache.match('index.html');
    const rede = () => fetch(req, externo ? undefined : { cache: 'no-cache' }).then(res => {
      if (guardavel(res)) { const copia = res.clone(); e.waitUntil(cache.put(req, copia).catch(() => {})); }
      return res;
    });
    if (!guardado) return rede();
    // o config.js não faz parte da versão: se mudar, a cópia é renovada por trás
    if (url.pathname.endsWith('/config.js')) e.waitUntil(rede().catch(() => {}));
    return guardado;
  })());
});
