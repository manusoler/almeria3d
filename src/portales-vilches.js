import { contorno, frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { facadeLabel, facadeOutline } from './portales.js'
import { portal } from './toros-calles.js'

// Las fichas se crean antes de dibujar cada casa. Al rectificar
// el vano, guardar el punto anterior para retomar la partida allí.
export function portalesVilches(city,locales,calle){
  function finca(x,z){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 &&
      !t.minHeight && !t.modelo && !t.modelled && !t.passages)
    if(b){
      b.outer??=facadeOutline(b)
      delete b.comercio
    }
    return b
  }
  function puerta(n,b,i,u,origen=b){
    if(!b)return
    const previa=[...(origen?.facades?.values()||[])].flat().find(t=>t.number===String(n))
    if(previa)previa.anterior={nombre:facadeLabel(previa),p:previa.wall}
    const c=frente(contorno(b),i).w/2+u
    const t=portal(b,n,i,u,origen)||alta(city,b,i,c-.586,c+.586,'door','',String(n),null,calle)
    if(t){
      // Distinguir Acosta de José María de Acosta y de Beata
      // Soledad Torres Acosta al buscar desde el otro lado de la ciudad.
      t.street=calle
      const nombre=facadeLabel(t)
      t.nombres=[nombre]
      if(t.anterior && t.anterior.nombre!==nombre)t.nombres.push(t.anterior.nombre)
      locales[n]=t
    }
  }
  return {finca,puerta}
}
