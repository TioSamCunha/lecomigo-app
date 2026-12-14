#!/usr/bin/env python3
"""Gera web/sw.js com a lista de arquivos e uma versão nova a cada mudança.
Uso: python3 scripts/montar-sw.py web"""
import sys, os, hashlib, json
root = sys.argv[1]; files = []; hsh = hashlib.sha256()
for d, _, fs in os.walk(root):
    for f in sorted(fs):
        p = os.path.relpath(os.path.join(d, f), root).replace(os.sep, '/')
        if p == 'sw.js' or f.startswith('.'): continue
        files.append(p); hsh.update(p.encode()); hsh.update(open(os.path.join(d, f), 'rb').read())
files.sort(); v = hsh.hexdigest()[:12]
sw = """/* Lê Comigo: guarda o jogo no aparelho para abrir sem internet. Gerado por scripts/montar-sw.py */
const V='lecomigo-%s';
const FILES=['./',%s];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('lecomigo-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&res.ok&&res.type==='basic')c.put(r,res.clone());return res});
    if(hit){net.catch(()=>{});return hit}
    return net.catch(()=>r.mode==='navigate'?c.match('./'):Response.error())})))});
""" % (v, ','.join(json.dumps(f) for f in files))
open(os.path.join(root, 'sw.js'), 'w').write(sw)
print('sw.js', v, len(files), 'arquivos')
