'use strict'
const prefix='road-journal-',id=prefix+'3af4e23b469fc9'
const base=self.registration.scope
const publicFiles=['./','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./app.webmanifest','./book-02bae8646cf9.bin']
const addresses=publicFiles.map(s=>new URL(s,base).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(id)
 await Promise.all(addresses.map(async url=>{
  if(!await c.match(url)){
   const r=await fetch(url,{cache:'reload',referrerPolicy:'no-referrer'})
   if(!r.ok)throw Error(r.status)
   await c.put(url,r)
  }
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==id)
 await Promise.all(old.map(k=>caches.delete(k)))
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(!u.href.startsWith(base)||e.request.method!=='GET')return
 const href=e.request.mode==='navigate'?addresses[0]:u.origin+u.pathname
 if(!addresses.includes(href))return
 e.respondWith((async()=>await (await caches.open(id)).match(href)||fetch(e.request))())
})
