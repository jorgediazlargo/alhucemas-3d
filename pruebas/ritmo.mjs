// ¿Sube y baja el detalle como debe? node pruebas/ritmo.mjs -> tarjetas de mentira que aguantan más o menos puntos
import { Ritmo } from '../web/src/ritmo.js'
let mal = 0; const di = (n, bien, d) => { console.log(bien ? '  bien ' : '  MAL  ', n, d); if (!bien) mal++ }
const corre = (cada, seg, esc0 = 0.72) => { let esc = esc0; let subidas = 0; const pasos = [esc0]; const med = new Ritmo(() => { if (esc >= 0.99 || med.tope) return; const a = esc; esc = Math.min(1, esc * 1.14); subidas++; pasos.push(+esc.toFixed(2)); return () => { esc = a; pasos.push(+a.toFixed(2)) } }, () => { esc = Math.max(0.6, esc * 0.88); pasos.push(+esc.toFixed(2)) }); let lentas = 0; for (let t = 0, i = 0; t < seg * 1000; i++) { const c = cada(esc, i, t); const ms = c && i % c === 0 ? 33.4 : 16.7; if (ms > 30 && t > seg * 500) lentas++; t += ms; med.apunta(ms) } return { esc: +esc.toFixed(2), subidas, pasos, lentas } }
let r = corre(e => e > 0.75 ? 12 : 0, 120); di('no llega a 0,82: vuelve a 0,72 y se queda', r.esc === 0.72 && r.subidas === 1 && r.lentas === 0, JSON.stringify(r))
r = corre(() => 0, 120); di('va sobrada: llega a todos los puntos', r.esc === 1, JSON.stringify(r))
r = corre((e, i) => 400, 120); di('un tirón suelto cada 7 s no la baja', r.esc === 1, JSON.stringify(r))
r = corre(e => e > 0.9 ? 12 : 0, 120); di('aguanta 0,82 y no 0,94: se queda en 0,82', r.esc === 0.82 && r.lentas === 0, JSON.stringify(r))
r = corre((e, i, t) => e > 0.75 && t > 60000 ? 12 : 0, 150); di('lo que subió deja de aguantar en otro sitio: baja', r.esc <= 0.83 && r.subidas <= 3, JSON.stringify(r))
r = corre(e => e > 0.65 ? 5 : 0, 60); di('desde el principio no llega: baja', r.esc < 0.66 && r.lentas === 0, JSON.stringify(r))
r = corre(e => e > 0.65 ? 13 : 0, 60); di('no llega por poco y sin parar (Miramar): baja', r.esc < 0.66 && r.lentas === 0 && r.subidas === 0, JSON.stringify(r))
{ let n = 0; let fuerte = 0; const m = new Ritmo(() => {}, s => { n++; if (!s) fuerte++ }); for (let i = 0; i < 1800; i++) m.apunta(i % 13 ? 16.7 : 33.4); di('si nada lo arregla, sólo pide bajadas suaves', n > 2 && !fuerte, `${n} suaves`) }
console.log(mal ? '\n' + mal + ' MAL' : '\nTodo bien'); process.exit(mal ? 1 : 0)
