// Prueba rápida del visor: copia docs/ una vez y rehace sólo el guion y las láminas de web/pub/t. node herramientas/visor_rapido.mjs salida
// Vale mientras no cambien la geometría ni los datos: entonces, gen/todo.mjs y build.mjs
import esbuild from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'
const D = process.argv[2]; if (!fs.existsSync(D)) fs.cpSync('docs', D, { recursive: true })
const viejo = fs.readdirSync('docs').find(f => /^main\..*js$/.test(f)); const cab = /^window\.OBRERO=.*?;window\.HUELLA=\{.*?\};/s.exec(fs.readFileSync('docs/' + viejo, 'utf8'))[0]; const H = JSON.parse(/HUELLA=(\{.*?\});/s.exec(cab)[1])
for (const f of fs.readdirSync('web/pub/t')) { if (!H[f]) H[f] = f; fs.copyFileSync('web/pub/t/' + f, path.join(D, 't', H[f])) }
const js = await esbuild.build({ entryPoints: ['web/src/main.js'], bundle: true, format: 'esm', target: ['safari15', 'chrome96', 'firefox100'], write: false, legalComments: 'none', banner: { js: cab.replace(/HUELLA=\{.*?\};/s, `HUELLA=${JSON.stringify(H)};`) } }); fs.writeFileSync(path.join(D, viejo), js.outputFiles[0].contents); console.log(D, 'listo')
