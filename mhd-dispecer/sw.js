// Hra bez internetu: najprv sieť (vždy najnovšia verzia), bez signálu uložená kópia.
const K='mhdd-7',S=['./','index.html','manifest.webmanifest','ikona-192.png','ikona-512.png',...['data','siet','vozy','sim','udalosti','udalosti2','nahrada','cestujuci','prevadzka','mesto','odklon','velin','udalosti3','sluzba','hovory','hovory2','nasledky','nasledky2','vyluka','kresby','mapa','editor','ui','panel','rozsir','doplnky','sluzbaui','nasledkyui','vylukaui'].map(x=>x+'.js')];
self.addEventListener('install',e=>e.waitUntil(caches.open(K).then(c=>c.addAll(S.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mhdd-')&&x!==K).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const uloz=(q,o)=>{if(o.ok||o.type==='opaque'){const k=o.clone();caches.open(K).then(c=>c.put(q,k))}return o};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(q).then(m=>m||fetch(q).then(o=>uloz(q,o))));return}
 if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(new Promise((ok,zle)=>{let h=false;const z=()=>caches.match(q,{ignoreSearch:true}).then(m=>m||(q.mode==='navigate'?caches.match('index.html'):undefined)),t=setTimeout(()=>z().then(m=>{if(m&&!h){h=true;ok(m)}}),6000);
  fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache'}).then(o=>{clearTimeout(t);uloz(q,o);if(!h){h=true;ok(o)}}).catch(x=>{clearTimeout(t);z().then(m=>{if(!h){h=true;m?ok(m):zle(x)}})})}))});
