// Banco de fotos: enseña una pieza suelta con la luz del juego. window.foto(vista) dibuja una vez.
import * as T from 'three'
import { U, mTodo, mCopia, mHoja, mGente, genteDe } from '../web/src/material.js'
import { cifra, ponHuesos } from '../web/src/gente.glsl.js'
import { lee as leeHuesos } from '../web/src/huesos.js'
import { ponHora, creaCielo } from '../web/src/cielo.js'
import { Sombras } from '../web/src/sombras.js'
import '../web/src/rebote.js' // añade a U lo de la luz que rebota
import { cargaTexturas } from '../web/src/texturas.js'
import { abre, trae, separa, malla, geometria } from '../web/src/trozos.js'
import { ordena } from '../web/src/partes.js'
const Q = new URLSearchParams(location.search)
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement); r.autoClear = true
const e = new T.Scene(); const cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 8000)
await cargaTexturas(r, u => trae(u, false), Q.get('t') || 't/', false, n => n, await fetch('t/modelos.json').then(r => r.ok ? r.json() : null).catch(() => null))
const cab = separa(await abre('pieza.bin.gz')); e.add(creaCielo())
for (const [k, t] of [['tReb', new T.Data3DTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1)], ['tRebAlt', new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1)]]) if (U[k] && !U[k].value) { t.needsUpdate = true; U[k].value = t } // sin la luz de rebote del pueblo, un punto neutro
{ const l = cab.p.map(q => q.rig).filter(Boolean); if (l.length) ponHuesos(leeHuesos(await (await fetch('huesos.bin')).arrayBuffer()), l) }
if (Q.has('uT')) U.uT.value = +Q.get('uT')
for (const q of cab.p) {
  if (q.inst || q.hoja) { const g = geometria(q, true); const l = q.copias || [[0, 0, 0, 0, 1]]; const m = new T.InstancedMesh(g, q.hoja ? mHoja : q.rig ? genteDe(q.rig) : q.paso ? mGente : mCopia, l.length); g.setAttribute('aTinte', new T.InstancedBufferAttribute(new Float32Array(l.flatMap((c, i) => { const k = c[5] || [0.6, 0.1, 0.08, 0]; return q.rig ? [k[0], k[1], k[2], cifra(c[6] ?? i * 11 + 3, k[3] ? 1 : 0, (k[3] || 0) / 6.2831853)] : k })), 4)); l.forEach((c, i) => { m.setMatrixAt(i, new T.Matrix4().compose(new T.Vector3(c[0], c[1], c[2]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), c[3]), new T.Vector3(c[4], c[4], c[4]))) }); m.frustumCulled = false; e.add(m) } else { const m = malla(q, mTodo); const g = m.geometry; const i = g.index.array; const n = ordena(i, g.attributes.position.isInterleavedBufferAttribute ? g.attributes.position.data.array : g.attributes.position.array, 0, i.length); let a = 0; n.forEach((l, k) => { if (l) g.addGroup(a, l, k); a += l }); e.add(m) } // cada parte, con su programa (partes.js)
}
const s = new Sombras(r, false)
window.foto = v => { ponHora(v.hora || +Q.get('hora') || 10.5); s.actualiza(e, new T.Vector3(...(v.a || [0, 0, 0])), true); s.sucio = true; s.actualiza(e, new T.Vector3(...(v.a || [0, 0, 0])), true); cam.fov = v.fov || 50; cam.updateProjectionMatrix(); cam.position.set(...v.desde); cam.lookAt(...v.a); r.info.reset(); r.render(e, cam); return { tri: r.info.render.triangles, llamadas: r.info.render.calls, programas: r.info.programs.length } }
window.listo = true
