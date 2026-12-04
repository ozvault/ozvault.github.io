// Offline support. Online: loads the newest files. Offline or slow: uses the saved copy.
const PREFIX="rschecklist-",CACHE=PREFIX+"v-ozvault-tracker-compact-streaks-3";
const FILES=["./","index.html","app.js","defaults.js","styles.css","cloud.js","config.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PREFIX)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.registration.scope))return;
  const net=fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(r,res.clone())}return res});
  const saved=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved);
  e.respondWith(Promise.race([net,slow.then(m=>m||net)]).catch(()=>saved().then(m=>m||Response.error())));
  e.waitUntil(net.catch(()=>{}))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window"}).then(w=>w.length?w[0].focus():clients.openWindow("./")))});
