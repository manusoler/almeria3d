import { esquinaCanga } from './canga-arguelles.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { escaparates } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { flame, inmobiliaria, portalRambla, tristan } from './locales-neyra.js'
import { M } from './mesh.js'
import { paving, surface } from './suelo.js'
import { ventana } from './ventanas.js'

const cal=0xfff7e6,rojo=0xba5642,miel=0xd3ad84,bronce=0x5b463b,vidrio=0x445661

// Los miradores que destaca el plano son cuerpos con su propia huella.
// Acristalar también los cantos, sin añadir un segundo vuelo a la fachada.
function galeria({m,w,nivel,top,plantas,detalle,semilla},cerco,faja){
  const n=Math.max(1,Math.round(w/1.211)),d=w/n,h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,cerco,M.metal)
  for(let i=0;i<plantas;i++){
    const y=nivel+h*i
    m.box(0,y+.397,.035,w,.794,.143,faja,M.plaster)
    m.box(0,y+h-.139,.052,w,.278,.171,faja,M.plaster)
    if(!detalle){
      paño(m,0,y+h*.581,.02,w,h-1.159,vidrio,M.window)
      continue
    }
    for(let j=0;j<n;j++){
      const x=d*(j+.5-n*.5),cerrada=(semilla+i*7+j)%9
      paño(m,x,y+.256+h/2,.032,d-.072,h-1.182,vidrio,M.window)
      if(cerrada<3){
        const alto=(h-1.198)*[.319,.68,.982][cerrada]
        paño(m,x,y+h-.334-alto*.5,.051,d-.081,alto,0xcbc4b5,M.shutter)
      }
    }
    m.box(0,y+1.27,.064,w,.047,.067,cerco,M.metal)
    for(const s of [-1,1])m.box(s*(w-.094)/2,y+h*.5,.056,.103,h,.182,cerco,M.metal)
  }
}

const blanco=d=>galeria(d,cal,0xe6e1d6)
const marron=d=>galeria(d,bronce,miel)

function ladrillo({m,nivel,top,w,plantas,detalle,i}){
  const h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,rojo,M.plaster)
  if(w<1.6 || ![2,6,10,26].includes(i))return
  const n=w>5?2:1
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5)
      ventana(m,x,y+h*.516,.064,Math.min(w/n*.637,1.868),h*.539,cal,vidrio,detalle)
      if(detalle && (i+j*3+k)%4===0)paño(m,x,y+h*.647,.159,Math.min(w/n*.582,1.718),h*.243,cal,M.shutter)
    }
    m.box(0,y+.033,.049,w,.085,.136,0x96432f)
  }
}

function bajos({m,w,nivel,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xb7aa9c,M.marble)
  m.box(0,top-.084,.063,w,.167,.244,cal,M.marble)
  if(filas)return escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const h=top-y-.315
  paño(m,0,y+h/2,.045,w-.348,h,0x28272a,M.metal)
  for(let i=0;i<5;i++){
    const d=(w-.605)/5,x=(i-2)*d
    paño(m,x,y+h*.511,.073,d-.057,h-.736,vidrio,M.window)
    if(detalle)for(const v of [.321,.377])paño(m,x,y+h/2+v,.095,d-.06,.032,cal)
  }
}

function esquinas(city,finca){
  const b=finca(483,-4.76),alto=finca(482.55,-4.31)
  const puerta=b?.facades?.get(2)?.find(t=>t.number==='1' && t.kind==='door')
  if(!puerta || alto?.minHeight!==b.height || contorno(alto).length!==28 || puerta.l<12.97)return
  // El plano separa los vuelos del cuerpo principal. Una cota común evita
  // que desciendan medio metro sobre el rótulo al llegar a la esquina.
  b.plinth=true
  alto.datum=[b.cx,b.cz]
  alto.levels=4
  b.frentesCentro=[,bajos,bajos]
  puerta.modelo=portalRambla
  alta(city,b,2,1.017,7.648,'studio','Tristán Peluqueros','1',tristan,puerta.street)
  alta(city,b,2,16.807,22.991,'office','Centro Inmobiliaria','1',inmobiliaria,puerta.street)
  alto.frentesCentro=contorno(alto).map((_,i)=>i<12 || i>22?ladrillo:undefined)
  for(const [x,z] of [[470.01,-13.03],[489.11,3.17],[476.98,-3.14],[468.95,-7.33]]){
    const t=finca(x,z)
    if(t?.minHeight!==b.height)continue
    t.datum=alto.datum
    t.levels=alto.levels
    t.frentesCentro=contorno(t).map(()=>blanco)
  }
}

// El 80 ocupa dos alturas de cornisa. Las ventanas pequeñas están en
// las paredes lisas, entre las cajas acristaladas con perfiles de bronce.
function losas({m,i,w,nivel,top,y,detalle,filas,plantas,semilla,b}){
  const n=plantas-1,h=(top-nivel)/n
  paño(m,0,(y+top)/2,0,w,top-y,miel)
  paño(m,0,(nivel+y)/2,.014,w,nivel-y,0xb49b82,M.marble)
  if(!filas && w>1.17){
    const h=nivel-y-.359
    paño(m,0,y+h/2,.041,w-.244,h,bronce,M.metal)
    const hojas=Math.max(1,Math.round(w/1.26)),paso=(w-.365)/hojas
    for(let k=0;k<hojas;k++)paño(m,(k+.5-hojas/2)*paso,y+h/2,.068,paso-.062,h-.278,vidrio,M.window)
    m.box(0,nivel-.904,.083,w-.286,.064,.071,bronce,M.metal)
  }
  m.box(0,nivel-.137,.146,w,.267,.372,cal,M.marble)
  if(w<2.39)return
  const central=b.height>32,ancho=central?1.137:Math.min(1.862,w*.64)
  for(let j=0;j<n;j++){
    const x=central?-.47:0,v=nivel+h*j
    ventana(m,x,v+h*.506,.044,ancho,central?1.663:1.324,bronce,vidrio,detalle)
    if(detalle && central)m.box(x+.967,v+1.623,.054,.237,.813,.114,0xb89777,M.shutter)
    if(!central && (j+semilla+i)%5<3)paño(m,x,v+h*.593,.127,ancho-.119,.594,0xddcdb3,M.shutter)
  }
  m.box(0,top-.112,.063,w,.224,.233,0x9e785c)
}

function accesoOchenta(world,finca){
  const {city}=world,torre=finca(488.82,-19.43),portal=finca(485.51,-19.15),bajo=finca(481.29,-13.83)
  const t=portal?.facades?.get(3)?.find(t=>t.number==='80' && t.kind==='door')
  if(!t || !bajo || !torre || contorno(torre).length!==15 || contorno(bajo).length!==8)return
  torre.frentesCentro=[]
  for(const i of [7,8,9,10,14])torre.frentesCentro[i]=losas
  portal.frentesCentro=[,,,losas]
  t.modelo=portalRambla
  bajo.frentesCentro=[,losas,losas,losas]
  alta(city,bajo,2,.157,frente(contorno(bajo),2).w-.111,'store','Flame','80',flame,t.street)
  for(const [x,z] of [[484.92,-23.37],[475.41,-14.57]]){
    const b=finca(x,z)
    if(b?.minHeight)b.frentesCentro=contorno(b).map(()=>marron)
  }
  // La acera llega al límite de parcela. El portal está nueve metros
  // más adentro, en el quiebro entre el bloque de diez plantas y el de seis.
  forecourt(world,[...rambla(34,-44.39),giroRambla],site=>{
    const forma=[[-.023,-11.296],[8.698,-11.296],[8.698,1.935],[4.448,1.935],[4.448,10.279],[-.023,10.279]]
    paving(site,forma,0xd1b7a1,M.paving,.044,4.217,[],1.471)
    surface(site,forma,.044)
    for(const v of [-1.12,1.299])site.patch(4.282,v,8.514,.212,0x886454,M.marble,.058,3.37)
    for(const u of [1.341,3.877,6.412])site.patch(u,.093,.149,2.214,0xac8873,M.marble,.057)
  },17,212)
}

export function* profesorNeyra(world){
  const finca=fincasCentro(world.city)
  esquinas(world.city,finca)
  accesoOchenta(world,finca)
  yield
  esquinaCanga(world.city,finca(499.7,-28.7))
  yield
}
