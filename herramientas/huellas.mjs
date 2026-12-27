// huellas y árboles de los edificios singulares -> raw/huellas.json (local, metros)
import fs from 'node:fs';import path from 'node:path';import os from 'node:os'
const R=os.homedir()+'/alh/',o={},D=[['heroes',''],['objetos','']]
for(const[d]of D)for(const f of fs.existsSync(R+'repo/gen/'+d)?fs.readdirSync(R+'repo/gen/'+d):[]){if(!f.endsWith('.mjs'))continue;try{const m=await import(R+'repo/gen/'+d+'/'+f);if(m.id&&d==='heroes'&&m.variantes&&!Array.isArray(m.variantes)&&typeof m.variantes==='object')for(const v in m.variantes)o[m.id+':'+v]={h:[m.variantes[v].huella],a:[]};if(m.id&&d==='heroes')o[m.id]={h:m.huellas||(m.huella?[m.huella]:[]),a:Array.isArray(m.arboles)?m.arboles:[]}}catch(e){console.log('sin leer',f,e.message.slice(0,90))}}
fs.writeFileSync(R+'raw/huellas.json',JSON.stringify(o));console.log(Object.keys(o).length,'huellas')
