// Deja la web lista en docs/ (GitHub Pages): un solo guion, nombres con huella para que el navegador no vuelva a bajar lo que ya tiene.
import esbuild from 'esbuild'
import fs from 'node:fs'
import crypto from 'node:crypto'
import './gen/creditos.mjs'
const DEV = process.argv.includes('--dev'); const D = DEV ? 'gen/salida/web/' : 'docs/'
fs.rmSync(D, { recursive: true, force: true }); for (const d of ['', 'm', 't', 'p', 'l']) fs.mkdirSync(D + d, { recursive: true })
const h = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8)
const pone = (n, b) => { const [, a, x] = /^([^.]+)(\..*)$/.exec(n); return DEV ? n : `${a}.${h(b)}${x}` }
const mapa = {}; for (const d of ['m', 't', 'p']) { const o = 'web/pub/' + d; if (!fs.existsSync(o)) continue; for (const f of fs.readdirSync(o).sort()) { if (f === 'indice.json') continue; const b = fs.readFileSync(`${o}/${f}`); const n = pone(f, b); if (n !== f) mapa[f] = n; fs.writeFileSync(`${D}${d}/${n}`, b) } }
{ // el índice va aparte, con su propia huella: cambia si cambia cualquier fichero de datos
  const i = JSON.parse(fs.readFileSync('web/pub/m/indice.json')); if (!i.rebote) throw new Error('indice.json sin «rebote»: gen/todo.mjs no ha acabado; espera a que diga «hecho» y repite'); const b = JSON.stringify(i); const n = pone('indice.json', b + JSON.stringify(mapa)); if (n !== 'indice.json') mapa['indice.json'] = n; fs.writeFileSync(D + 'm/' + n, b) }
for (const [d, n, w] of [['josefin-sans', 'josefin', 600], ['oleo-script', 'oleo', 400]]) fs.copyFileSync(`node_modules/@fontsource/${d}/files/${d}-latin-${w}-normal.woff2`, `${D}l/${n}.woff2`)
fs.copyFileSync('web/icono.svg', D + 'icono.svg'); fs.writeFileSync(D + '.nojekyll', ''); fs.writeFileSync(D + 'robots.txt', 'User-agent: *\nDisallow: /\n')
const ob = await esbuild.build({ entryPoints: ['web/src/obrero.js'], bundle: true, format: 'iife', minify: !DEV, target: ['safari15', 'chrome96', 'firefox100'], write: false, legalComments: 'none' }); const nO = pone('obrero.js', ob.outputFiles[0].contents); fs.writeFileSync(D + nO, ob.outputFiles[0].contents)
const js = await esbuild.build({ entryPoints: ['web/src/main.js'], bundle: true, format: 'esm', minify: !DEV, target: ['safari15', 'chrome96', 'firefox100'], write: false, legalComments: 'none', banner: { js: `window.OBRERO=${JSON.stringify(nO)};window.HUELLA=${JSON.stringify(mapa)};` } }); const nJ = pone('main.js', js.outputFiles[0].contents); fs.writeFileSync(D + nJ, js.outputFiles[0].contents)
const css = (await esbuild.transform(fs.readFileSync('web/estilo.css', 'utf8'), { loader: 'css', minify: !DEV })).code; const nC = pone('estilo.css', css); fs.writeFileSync(D + nC, css)
fs.writeFileSync(D + 'index.html', fs.readFileSync('web/index.html', 'utf8').replace('src="main.js"', `src="${nJ}"`).replace('href="estilo.css"', `href="${nC}"`))
let t = 0; let n = 0; const suma = d => { for (const f of fs.readdirSync(d)) { const s = fs.statSync(d + f); if (s.isDirectory()) suma(d + f + '/'); else { t += s.size; n++ } } }; suma(D); console.log(D, n, 'ficheros,', (t / 1e6).toFixed(1), 'MB; guion', (js.outputFiles[0].contents.length / 1024) | 0, 'KB')
