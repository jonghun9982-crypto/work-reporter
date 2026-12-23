var V='work-reporter-v35';
var FILES=['./','index.html','css/style.css?v=35','js/ga.js?v=17','js/store.js?v=35','js/anim.js?v=17','js/docx.js?v=17','js/report.js?v=17','js/app.js?v=35','manifest.json?v=17','icon-180.png?v=32','favicon-32.png?v=32','favicon.svg?v=32','js/cloudsync.js?v=32','js/wr-cloud.js?v=35','js/drawer.js?v=32','js/gate.js?v=35','js/settings.js?v=32'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
  if(new URL(e.request.url).origin!==self.location.origin)return; // v14: 웹 글꼴 등 다른 주소는 브라우저에 맡김
  e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(V).then(function(c){c.put(e.request,cp)});return r}).catch(function(){return caches.match(e.request,{ignoreSearch:false}).then(function(m){return m||caches.match('index.html')})}))});
