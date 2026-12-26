import { escaparates } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { galeriaClara } from './miradores-rambla.js'

const gris=0x323132,cal=0xefe9dd

function peluqueria(m,t,w,h,detalle){
  const corte=h-.958
  paño(m,0,h/2-.155,.022,w,h+.322,gris,M.metal)
  paño(m,0,corte/2,.055,w-.212,corte-.103,0xd4cdc4,M.services,[.367,.753,.752,.997])
  letters(m,'VIDAL',[0,corte+.592,.081],[1,0],2.103,.627,cal,null,M.backlit)
  letters(m,'PELUQUEROS',[0,corte+.169,.082],[1,0],2.119,.221,cal)
  m.box(0,corte,.127,w,.119,.279,gris,M.metal)
  if(detalle){
    for(const x of [1.32-w/2,w/2-.073,.074-w/2])m.box(x,corte/2,.119,.089,corte,.189,gris,M.metal)
    m.box(1.134-w/2,1.121,.222,.047,.671,.091,cal,M.chrome)
    paño(m,.52,1.359,.078,w-1.583,.106,cal)
    // Tijeras cruzadas en la luna del salón.
    for(const s of [-1,1]){
      const x=.543+s*.148
      m.tube([x,1.763,.108],[x,1.763,.144],.119,.119,cal,M.chrome,12)
      m.tube([x,1.763,.141],[x,1.763,.155],.079,.079,gris,M.metal,12)
      m.tube([x,1.853,.133],[.543-s*.189,2.434,.136],.043,.009,cal,M.chrome,6)
    }
  }
  return true
}

function lonja({m,w,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xcac5b9,M.marble,[0,0,w/3,(top-y)/3])
  escaparates(m,w,cota,top,filas,semilla,detalle)
  m.box(0,top-.084,.133,w,.177,.379,cal,M.marble)
}

export function murcia99(city,finca,b,vidal){
  const pisos=finca(490.99,-463.02),c=finca(499.31,-466.95)
  // El otro local de Murcia 99 ha dejado de ser la librería. Dejar
  // su hueco con un escaparate sin rótulo y recuperar el portal central.
  colocar(vidal,b,3,.064,3.937)
  vidal.modelo=peluqueria
  b.facades.set(3,[vidal])
  alta(city,b,3,4.059,6.214,'door','','99',portalRambla,vidal.street)
  b.frentesCentro=[,,,lonja]
  b.levels=1
  if(pisos?.minHeight===b.height && contorno(pisos).length===11){
    b.plinth=true
    pisos.datum=[b.cx,b.cz]
    pisos.levels=3
    pisos.frentesCentro=[]
    pisos.frentesCentro[10]=galeriaClara
  }
  const fila=c?.facades?.get(0)
  if(fila?.length===2 && fila[0].number==='101' && fila[1].title==='Mini Market' && contorno(c).length===11){
    const [portal,local]=fila
    colocar(portal,c,0,.033,2.084)
    portal.modelo=portalRambla
    colocar(local,c,0,2.147,5.361)
    c.frentesCentro=['balcones','balcones']
  }
}
