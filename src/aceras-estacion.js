import { confiteria } from './cafes-paseo.js'
import { chaflanEstacion } from './chaflan-estacion.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { pisosSobre } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { localesEstacion } from './locales-estacion.js'
import { M } from './mesh.js'
import { esquinaMarañon, policlinicaRambla } from './pares-rambla.js'
import { paving, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'
import { valeroRivera } from './valero-rivera.js'

// En el chaflán las hiladas giran siguiendo las tres divisiones de la
// fachada. Los ventanales de la planta baja llegan hasta la confitería.
function esquina({m,w,nivel,y,top,cota,filas,detalle,plantas}){
  const cal=0xeedbc9,granito=0xbe9b8c
  const alto=(top-nivel-.61)/(plantas-1),n=Math.max(1,Math.round(w/3.89)),d=w/n
  paño(m,0,(y+top)/2,0,w,top-y,cal,M.marble)
  m.box(0,nivel-.081,.087,w,.162,.209,granito,M.marble)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d,base=cota(x),h=nivel-base-.311
    if(!filas?.length){
      paño(m,x,base+(h-.317)/2,.068,d-.217,h+.317,0x495560,M.window)
      for(const s of [-1,1])m.box(x+s*d*.46,base+h/2,.095,.113,h+.423,.175,granito,M.marble)
    }
    for(let j=0;j<plantas-1;j++){
      const pie=nivel+alto*j
      paño(m,x,pie+alto*.5,.037,d,alto-.157,granito,M.marble)
      paño(m,x,pie+alto*.562,.063,d-.235,alto*.624,0x536572,M.window)
      m.box(x,pie+.158,.147,d,.316,.399,cal,M.marble)
      if(!detalle)continue
      for(const u of [-.25,0,.25])paño(m,x+d*u,pie+alto*.562,.085,.044,alto*.624,cal,M.metal)
      m.box(x,pie+alto*.245,.087,d,.109,.246,cal,M.marble)
      if((j+3*i)%3===1)paño(m,x,pie+alto*.719,.109,d-.235,alto*.303,cal,M.shutter)
    }
  }
  m.box(0,top-.24,.148,w,.483,.383,cal,M.marble)
}

function estacion(city,b){
  const tienda=b?.facades?.get(3)?.find(t=>t.title==='La Dulce Alianza')
  if(!tienda || b.plinth || contorno(b).length!==7)return
  tienda.modelo=confiteria
  b.levels=7
  b.height=22.663
  b.frentesCentro=[esquina,esquina,esquina,esquina,'galerias']
  b.dintelesCentro=Array(5).fill(city.land.base(...contorno(b)[0])+3.721)
  const p=[[37.32,195.4],[37.31,201.72],[44.07,208.47],[52.32,208.46],[52.32,211.47],[65.39,211.46],[65.37,195.4]]
  const t=pisosSobre(city,b,p.map(([u,v])=>rambla(u,v)),1,2.931)
  t.frentesCentro=['galerias','galerias','galerias']
  pisosSobre(city,t,[[49.3,201.6],[49.3,206.45],[53.59,206.45],[53.59,203.48],
    [55.88,203.48],[55.88,198.37],[52.3,198.37],[52.3,201.6]].map(([u,v])=>rambla(u,v)),1,2.415)
}

// El edificio hace un entrante en ángulo recto al norte y un gran
// chaflán al sur. Dar continuidad a la acera hasta ambos escaparates.
function explanada(site,contorno){
  paving(site,contorno,0xccb6a7,M.paving,.044,3.8,[],1.574)
  surface(site,contorno,.048)
}

export function* acerasEstacion(world){
  const {city}=world,finca=fincasCentro(city)
  const clinica=finca(386.7,180.77),cafe=finca(415.29,145.63)
  policlinicaRambla(city,clinica)
  esquinaMarañon(city,cafe)
  localesEstacion(city,clinica,cafe)
  estacion(city,finca(375.33,202.07))
  yield
  chaflanEstacion(world,finca(374.24,264.48))
  yield
  valeroRivera(city,finca)
  yield
  // La pendiente transversal del relieve atraviesa las mesas. Seguir
  // la bajada de la avenida con una franja nivelada bajo las sillas.
  const cota=v=>city.land.base(...rambla(20.3,v))
  const pendiente=(cota(144.305)-cota(132.305))/12
  city.land.platform(...rambla(30.562,138.305),1.228,4.562,giroRambla,3.795,cota(138.305)+.146,d=>d*pendiente)
  forecourt(world,[...rambla(39,126),giroRambla],site=>{
    explanada(site,[[-3.14,-16.13],[19.85,-16.13],[19.85,-8.04],[9.36,-8.04],
      [9.36,1.31],[17.511,1.31],[17.511,10.391],[-3.14,10.391]])
    for(let i=0;i<3;i++)mesaCalle(site,-8.438,8.856+i*3.449,Math.PI,i,i!==1,0x473d43)
  },28,224)
  forecourt(world,[...rambla(47.3,210),giroRambla],site=>{
    explanada(site,[[-11.558,-6.767],[-9.243,-6.767],[-2.871,.295],[18.243,.295],
      [18.243,5.313],[-11.558,5.313]])
  },20,217)
  yield
}
