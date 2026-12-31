import { alazan } from './edificio-alazan.js'
import { escaparates } from './escaparates-centro.js'
import { paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { nacar, preston, salonCanga } from './locales-canga.js'
import { portalRambla } from './locales-neyra.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { galeriaClara, ladrillo, piedra, salmón } from './miradores-rambla.js'
import { ventana } from './ventanas.js'

const cal=0xefe9dd,barro=0xaa654e,gris=0x524749
const calle='Calle Doctor Giménez Canga-Argüelles'

function bajos({m,w,y,top,nivel,cota,filas,semilla,detalle},color=0xc4b3a5){
  paño(m,0,(y+top)/2,.019,w,top-y,color,M.marble,[0,0,w/3,(top-y)/3])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,top-.084,.133,w+.018,.196,.296,cal,M.marble)
}

// Los dos tramos del rótulo de la cafetería no representan dos
// comercios. El paño del 14 y el lateral del salón no crean otra ficha.
function costado(modelo,l,r,despues=bajos){
  return o=>{
    const {w,cota,detalle,nivel,m,filas=[]}=o,x=(l+r-w)*.5,y=cota(x)
    const libres=[...filas,{l,r}].sort((a,b)=>a.l-b.l)
    despues({...o,filas:libres})
    m.at(pose(x,y,0,0),()=>modelo(m,{},r-l,nivel-y-.064,detalle))
  }
}

function amarilla(o){
  const {m,w,nivel,top,detalle}=o
  bajos(o)
  const h=(top-nivel)/2
  for(let k=0;k<2;k++){
    const y=nivel+h*k
    paño(m,0,y+h/2,.067,w,h,0xd7b7a0)
    for(const i of [-1,0,1]){
      const x=w*i*.307
      ventana(m,x,y+h*.532,.11,w*(i?.208:.139),h*.516,gris,0x596573,detalle,2)
      if(!detalle)continue
      m.box(x,y+.718,.25,w*.212,.166,.421,cal,M.marble)
      if(i)paño(m,x,y+h*.688,.223,w*.19,h*.182,cal,M.shutter)
    }
  }
}

function chaflan(o){
  const {m,w,base,top}=o
  ladrillo(o,0xd99677,M.buffBrick)
  const alto=top-base
  if(o.detalle && w>3)for(const x of [-w*.477,w*.477])
    paño(m,x,base+alto*.5,.087,.072,alto,cal,M.marble)
}

function carpinteria(o){
  const {m,w,base,top,plantas,detalle}=o,h=(top-base)/plantas
  paño(m,0,(top+base)/2,.037,w,top-base,barro,M.brick,[0,0,w/3,(top-base)/3])
  for(let i=0;i<plantas;i++){
    const y=base+h*i
    ventana(m,0,y+h*.516,.075,w*.868,h*.727,cal,0x494950,detalle,3)
    if(detalle && i%4!==2){
      const f=h*(i%3===0?.296:.644)
      paño(m,0,y+h*.852-f/2,.188,w*.831,f,cal,M.shutter)
    }
    m.box(0,y+.379,.086,w,.459,.221,cal,M.marble)
  }
}

function frentes(b,caras,dibuja){
  if(!b)return
  const p=b.frentesCentro??=[]
  for(const i of caras)p[i]=dibuja
}

// Las partes de un mismo bloque pueden compartir centro. Distinguir
// siempre el zócalo de las viviendas y de los miradores volados.
function planta(finca,x,z,caras,modelo=bajos){
  const b=finca(x,z)
  if(!b || b.minHeight || b.plinth)return
  b.levels=Math.max(1,Math.round(b.height/3.1))
  if(b.levels===1)b.plinth=true
  frentes(b,caras,modelo)
  if(b.facades)for(const fila of b.facades.values())
    for(const t of fila)if(t.kind==='door')t.modelo=portalRambla
  return b
}

export function* bloquesCanga(city,locales){
  const finca=fincasCentro(city)
  function piso(x,z,caras,modelo=ladrillo){
    const t=city.blocks.cell(x,z).find(t=>t.minHeight && Math.hypot(t.cx-x,t.cz-z)<.1)
    if(!t || t.modelo || t.modelled || t.datum)return
    t.levels=Math.max(1,Math.round((t.height-t.minHeight)/3.1))
    frentes(t,caras,modelo)
  }

  locales.alazan=alazan(city,finca)
  const once=planta(finca,577.785,-28.805,[2])
  if(once){
    const t=alta(city,once,2,4.112,9.264,'store','Perfumería Nácar','13',nacar,calle)
    if(t){
      t.nombres=['Nácar','Droguería Nácar']
      t.detalleDireccion='Rótulo antiguo'
      locales.nacar=t
    }
    piso(575.34,-19.115,[7,9],carpinteria)
    piso(576.575,-28.875,[11],salmón)
  }
  const nueve=planta(finca,562.325,-30.69,[1,2])
  if(nueve){
    const t=alta(city,nueve,2,.284,8.802,'studio','Tristán Peluqueros · Canga','9',salonCanga,calle)
    if(t){
      t.nombres=['Tristán Peluqueros','Tristán Canga','Canga Argüelles 9','Padre Juan Aguilar 35']
      t.detalleDireccion='Esquina con Padre Juan Aguilar'
      locales.salon=t
      nueve.frentesCentro[1]=costado(salonCanga,5.94,11.917)
      const antigua=finca(483,-4.76)?.facades?.get(2)?.find(f=>f.title==='Tristán Peluqueros')
      if(antigua)antigua.detalleDireccion='Rótulo de López Neyra'
    }
    piso(561.95,-30.69,[1,3,5,7,9],piedra)
    piso(549.66,-30.055,[3],galeriaClara)
    piso(557.86,-25.83,[2],galeriaClara)
    piso(568.525,-20.33,[4],galeriaClara)
  }
  yield
  const siete=planta(finca,535.915,-49.78,[2,3])
  if(siete){
    piso(535.915,-49.78,[2,3,4,5,6,7],piedra)
    for(const [x,z,i] of [[540.03,-36.43,3],[533.9,-37.795,0],[529.36,-40.13,3],[524.44,-42.665,3]])
      piso(x,z,[i],carpinteria)
  }
  if(planta(finca,519.71,-55.905,[3]))piso(519.5,-55.565,[0,2,17],piedra)
  if(planta(finca,521.085,-16.285,[0,3]))piso(522.67,-16.895,[11,13],salmón)
  if(planta(finca,544.63,-8.81,[1,2,3]))piso(544.335,-9.43,[11,12,13,14],chaflan)
  yield
  const doce=planta(finca,552.54,-.875,[1])
  if(doce){
    const t=alta(city,doce,1,.112,3.456,'cafe','Café Preston','12',preston,calle)
    if(t){
      t.nombres=['Café Bar Preston','Cafetería Preston','Canga Argüelles 12']
      locales.preston=t
    }
    piso(554.385,-.875,[5,7,9],chaflan)
  }
  const catorce=planta(finca,561.88,4.365,[5],costado(preston,.114,3.834,amarilla))
  if(catorce)piso(565.115,-2.045,[0],salmón)
  if(planta(finca,569.145,8.805,[2]))piso(571.595,3.495,[9],carpinteria)
  yield
}
