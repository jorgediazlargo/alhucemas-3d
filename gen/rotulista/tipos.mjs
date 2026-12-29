// Las letras de los rotulistas. Todas libres (SIL OFL); se escogieron mirando los letreros de las fotos 39, 47, 56, 75, 101, 108, 133, 141, 157 y 176.
import { GlobalFonts } from '@napi-rs/canvas'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
export const TIPO = { // clave: [paquete, nombre en el lienzo, peso, alfabeto]
  palo: ['bebas-neue', 'Bebas', 400], cursiva: ['lobster', 'Lobster', 400], fina: ['josefin-sans', 'Josefin', 600], romana: ['libre-baskerville', 'Basker', 700], deco: ['limelight', 'Lime', 400], pluma: ['oleo-script', 'Oleo', 400], maquina: ['special-elite', 'Elite', 400],
  bloque: ['staatliches', 'Staat', 400], egipcia: ['bevan', 'Bevan', 400], maciza: ['alfa-slab-one', 'AlfaS', 400], estrecha: ['league-gothic', 'LeagueG', 400], grotesca: ['oswald', 'Oswald', 700], negra: ['anton', 'Anton', 400], angulo: ['jockey-one', 'Jockey', 400], pincel: ['yellowtail', 'Yellowt', 400], redondilla: ['damion', 'Damion', 400], inglesa: ['playball', 'Playball', 400], veloz: ['racing-sans-one', 'Racing', 400], modernista: ['federo', 'Federo', 400],
  arabe: ['noto-kufi-arabic', 'Kufi', 600, 'arabic'], naskh: ['amiri', 'Amiri', 700, 'arabic'], ruqa: ['aref-ruqaa', 'Ruqaa', 700, 'arabic'], cartel: ['rakkas', 'Rakkas', 400, 'arabic'], gruesa: ['lalezar', 'Lalezar', 400, 'arabic']
}
export const ARABE = new Set(['arabe', 'naskh', 'ruqa', 'cartel', 'gruesa'])
const raiz = fileURLToPath(new URL('../../node_modules', import.meta.url))
export const fichero = k => { const [d, , w, s] = TIPO[k]; return `${raiz}/@fontsource/${d}/files/${d}-${s || 'latin'}-${w}-normal.woff2` }
let listo = false
export function fuentes () { // cada obrero tiene las suyas: si no se registran aquí, el lienzo pone la letra de libro que tenga a mano y no avisa
  if (listo) return; listo = true
  for (const k of Object.keys(TIPO)) { const p = fichero(k); if (!fs.existsSync(p)) throw new Error('falta la fuente ' + p + ': npm install'); GlobalFonts.registerFromPath(p, TIPO[k][1]) }
}
