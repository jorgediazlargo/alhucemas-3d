// El pulso de la web: mira cuánto tarda cada imagen, de 45 en 45, y sube o baja el detalle para que vaya fluida.
// `sube` y `baja` los pone main.js; `sube` devuelve cómo deshacerlo, o nada si ya no hay qué subir.
export class Ritmo {
  constructor (sube, baja) { this.sube = sube; this.baja = baja; this.t = []; this.js = 0; this.malo = 0; this.bueno = 0; this.flojo = 0; this.atras = []; this.tope = 0 }

  apunta (real) { this.t.push(real); if (this.t.length < 45) return
    const q = this.t.sort((a, b) => a - b); const o = this.ms = q[28]; const saltos = q.filter(t => t > 22 && t > q[20] * 1.6).length; this.t = []
    if (o > 25) { this.malo++; this.bueno = 0 } else if (saltos > 4) { this.malo += 0.5; this.bueno = 0 /* va bien casi siempre, pero se le escapa una imagen de cada diez: también cansa */ } else { this.malo = 0; if (o < 17.6 && saltos < 2) this.bueno++ }
    this.flojo = saltos > 1 ? this.flojo + 1 : Math.max(0, this.flojo - 0.34) // un tirón suelto lo da cualquier cosa; dos tandas con tirones después de subir es que no llega
    if (this.atras.length && (this.flojo >= 2 || this.malo >= 2)) { this.atras.pop()(); this.tope = 1; this.malo = this.bueno = this.flojo = 0 } // lo que se subió no lo aguanta: se vuelve a lo de antes y no se prueba más
    else if (this.malo >= 2 || this.flojo >= 3) { const suave = this.malo < 2; this.malo = this.flojo = 0; this.tope = 1; this.baja(suave) } /* suave: no llega por muy poco, una imagen perdida de cada doce, pero sin parar */ else if (this.bueno > 30) { const f = this.sube(); if (f) { this.atras.push(f); this.bueno = this.flojo = 0 } } }
}
