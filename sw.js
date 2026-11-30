var V='work-reporter-v12';
var FILES=['./','index.html','css/style.css?v=12','js/store.js?v=12','js/anim.js?v=12','js/docx.js?v=12','js/report.js?v=12','js/app.js?v=12','manifest.json?v=12','icon-180.png?v=12'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(function(r){var cp=r.clone();caches.open(V).then(function(c){c.put(e.request,cp)});return r}).catch(function(){return caches.match(e.request,{ignoreSearch:false}).then(function(m){return m||caches.match('index.html')})}))});
