// Hors connexion : on garde une copie des fichiers ; on prend la version en ligne quand il y a du réseau.
const CACHE="pepite-1798359788426";
const FICHIERS=["./","index.html","contenu.json","manifest.webmanifest","icone-192.png","icone-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("pepite-")&&n!==CACHE).map(n=>caches.delete(n)))));self.clients.claim();});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  if(e.request.url.startsWith("https://covers.openlibrary.org/")){ // couvertures : copie gardée d'abord (rapide et hors connexion)
    e.respondWith(caches.open("couvertures").then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}))));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{const copie=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copie));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
