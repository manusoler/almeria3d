import { navarroVeintiocho } from './casa-optica.js'
import { esquinaVeracruz } from './esquina-veracruz.js'
import { replantear } from './fincas.js'
import { contorno, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { along, offset } from './math.js'
import { M } from './mesh.js'
import { portalVeintiseis, sanPatrick, tempo } from './san-patrick.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xe6d7bf,cerco=0x9b907e,vidrio=0x45535d

function lonja({m,w,y,top}){
  paño(m,0,(y+top)/2,0,w,top-y,crema,M.marble,[0,0,w/3,(top-y)/3])
  m.box(0,top-.073,.186,w,.14,.459,cerco,M.marble)
}

function viviendas({m,nivel,top,w,plantas,detalle}){
  // La entreplanta está a ras con los tres locales. El vuelo empieza
  // por encima de esa primera fila de ventanas estrechas con reja.
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,crema,M.marble,[0,0,w/3,(top-nivel)/3])
  const d=w/4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*d
    ventana(m,x,nivel+h*.496,.037,d-.472,h*.607,cerco,vidrio,detalle,3)
    paño(m,x,nivel+h*.408,.233,d-.349,h*.471,0x584f41,M.rail,[0,0,2.13,1.31])
  }
  const fondo=.697,v=nivel+h
  m.box(0,v+.055,fondo*.5,w,.263,fondo+.14,cal,M.marble)
  for(const s of [-1,1])m.box(s*(w/2-.133),(v+top)/2,fondo*.5,.271,top-v,fondo+.113,crema,M.marble)
  for(let j=1;j<plantas;j++){
    const bajo=nivel+h*j
    m.box(0,bajo+.464,fondo-.061,w,.87,.237,crema,M.marble)
    m.box(0,bajo+h-.142,fondo*.5,w,.287,fondo+.158,cal,M.marble)
    for(let i=0;i<4;i++){
      const x=d*(i-1.5),abajo=bajo+.917,alto=h-1.215
      const color=i===0 || i===3?0x766654:cerco
      ventana(m,x,abajo+alto*.5,fondo-.117,d-.368,alto,color,vidrio,detalle,3)
      if(!detalle)continue
      const t=(i+3*j)%7
      if(t<4){
        const persiana=(alto-.067)*[.221,.482,.76,1][t]
        paño(m,x,abajo+alto-.04-persiana*.5,fondo,d-.486,persiana,0xe6ded0,M.shutter)
      }
      m.box(x,bajo+.846,fondo+.036,d-.031,.106,.114,cal,M.marble)
    }
  }
}

function atico({m,w,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  for(let i=-1;i<=1;i++)ventana(m,w*.302*i,y+1.556,.029,w*.245,1.684,cerco,vidrio,detalle)
  m.box(0,top-.129,.099,w,.262,.275,cal,M.marble)
}

// El extracto comparte un único bajo entre parte del 26 y del 28.
// Reunir los dos cuerpos superiores del 26 y reservar la casa antigua
// hasta el muro de la óptica que hace esquina con Obispo Orberá.
export function navarroVeintiseis(city,finca,torre){
  const b=finca(246.13,36.3),t=finca(242.3,36.53),esquina=finca(270.2,34.9)
  const fila=b?.facades?.get(2)
  const e=city.net.names.get('Calle Navarro Rodrigo')?.edges.find(e=>e.luzEnFachada)
  if(!t?.datum || !torre?.datum || !e || !b?.plinth || fila?.length!==3 ||
    !esquina || esquina.minHeight || contorno(esquina).length!==8)return
  const [ropa,portal,novias]=fila
  if(ropa.title!=='Tempo' || portal.number!=='26' || novias.title!=='San Patrick')return
  const a=Math.atan2(-e.dz,-e.dx),p=(u,v)=>offset(e.b,u,v,a)
  const este=p(59.9,4.259),oeste=p(46.68,4.126),fondo=p(47.01,24.02)
  const bloque=[fondo,p(59.92,24.08),este,oeste]
  replantear(city,b,bloque)
  b.levels=1
  b.height=3.539
  b.frentesCentro=[,,lonja]
  Object.assign(colocar(ropa,b,2,.073,5.193),{number:'26',modelo:tempo})
  colocar(portal,b,2,5.244,7.36).modelo=portalVeintiseis
  Object.assign(colocar(novias,b,2,7.427,13.153),{number:'26',modelo:sanPatrick})
  replantear(city,t,bloque)
  Object.assign(t,{minHeight:b.height,height:b.height+21.384,levels:7,frentesCentro:[,,viviendas]})
  t.holes=[[p(51.64,20.27),p(51.84,14.46),p(54.96,14.84),p(54.88,20.55)]]
  replantear(city,torre,[p(46.86,15.48),p(50.28,15.47),p(50.28,13.7),p(55.74,13.98),
    p(55.65,6.58),p(46.71,6.56)])
  const minHeight=t.height+city.land.base(b.cx,b.cz)-city.land.base(torre.cx,torre.cz)
  Object.assign(torre,{datum:undefined,minHeight,height:minHeight+3.073,levels:1,frentesCentro:[,,,,atico]})
  navarroVeintiocho(city,p,este,esquina)
  if(!esquina.plinth && esquina.facades?.get(0)?.[0]?.modelo)esquinaVeracruz(city,esquina,p)
  return [along(oeste,fondo,.575),oeste]
}
