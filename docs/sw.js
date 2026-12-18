const version='eod-130'
const files=['./','index.html','audio.js','art.js','makarov.webp','mp5.webp','ak74.webp','m4a1.webp','svd.webp','goods.webp','rare.webp','cases.webp','loot.js','scavenge.js','searchView.js','search.css','grid.js','packing.js','packing.css','stats.js','report.js','app.js','chapters.js','wealth.js','locker.js','locker.css','operator.webp','outfit.webp','saves.js','identity.js','identity.css','deployment.webp','updates.js','hideout.js','hideout.css','bunker.webp','expansion.webp','workshops.webp','sites.webp','tactical.js','tactical.css','sectors.webp','combat.js','combat.css','hostiles.webp','arenas.webp','carbine.webp','sidearm.webp','debrief.js','debrief.webp','gear.js','fieldGear.js','events.js','encounters.js','encounters.webp','encounters.css','base.js','relics.js','market.js','operations.js','patches.js','operator.js','maps.js','game.js','factions.js','contacts.webp','modes.js','collection.js','gallery.js','world.js','medicine.js','field.js','patrol.js','field.css','field0.webp','field1.webp','field2.webp','ridge.js','ridge.css','ridge.webp','style.css','manifest.webmanifest','0.jpg','1.jpg','2.jpg','180.png','192.png','512.png']
self.oninstall=e=>e.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))
  await self.skipWaiting()
})())
self.onmessage=e=>{
  if(e.data==='build')(e.ports[0]||e.source)?.postMessage({build:version})
}
self.onactivate=e=>e.waitUntil(Promise.all([
  self.clients.claim(),
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('eod-')&&k!==version).map(k=>caches.delete(k))))
]))
self.onfetch=e=>{
  if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope)){
    e.respondWith(caches.open(version).then(async cache=>(await cache.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
  }
}
