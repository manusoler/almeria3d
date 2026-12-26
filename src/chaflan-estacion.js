import { arbol } from './arbolado.js'
import { balconesEstacion } from './balcones-estacion.js'
import { giroRambla, lateral, rambla, tramo } from './ejes-centro.js'
import { replantear, sobreZocalo } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { along, pose, smooth } from './math.js'
import { M } from './mesh.js'
import { portalesEstacion } from './portales-estacion.js'
import { paving, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'

// La manzana comparte bajo hasta Picos y Maestro Padilla. Retirar sólo
// la esquina delantera hasta la vertical de los pisos de la Estación.
// El corte queda antes de Adesso, que conserva su lugar en la Rambla.
export function chaflanEstacion(world,b){
  if(!b?.plinth || b.levels!==2 || contorno(b).length!==10)return
  const {city}=world,altos=sobreZocalo(city,b)
  const bloque=altos.find(t=>Math.hypot(t.cx-353.5,t.cz-238.26)<.12)
  const atico=altos.find(t=>Math.hypot(t.cx-354.05,t.cz-242.86)<.12)
  if(!bloque || !atico || contorno(bloque).length!==17 || contorno(atico).length!==17)return
  const fila=b.facades?.get(9),tiendas=b.facades?.get(0)
  if(fila?.length!==3 || tiendas?.length!==1 || tiendas[0].title!=='Adesso')return
  const [farmacia,chester,alacena]=fila
  if(farmacia.kind!=='pharmacy' || chester.title!=='Chester Café' || alacena.title!=='La Alacena de los Sánchez')return

  const p=contorno(b),d=35.854,origen=along(p[0],p[1],d/frente(p,0).w)
  const y=city.land.base(b.cx,b.cz)
  replantear(city,b,[origen,...p.slice(1,9),along(p[9],p[8],.0385),rambla(42.64,231.45),
    rambla(35.4,239.1),rambla(34.56,265.56)])
  // Cambia la posición del centro de la parcela, pero todos los vuelos
  // y los cuatro patios deben seguir a la misma cota absoluta.
  const cambio=y-city.land.base(b.cx,b.cz)
  b.height+=cambio
  for(const t of altos){
    t.minHeight+=cambio
    t.height+=cambio
  }
  const adesso=tiendas[0]
  colocar(adesso,b,0,adesso.l-d,adesso.r-d)
  portalesEstacion(city,b,farmacia,chester,alacena)
  balconesEstacion(bloque,atico)
  acera(world)
}

// La acera salva la junta sobre el giro de la Rambla y vuelve a la
// rasante del siguiente portal al terminar la finca por el este.
function rasante(site){
  const base=site.h
  const h=(x,z)=>{
    const giro=smooth(-22.14,-18.36,x)*smooth(-12.536,-15.267,x)*smooth(3.54,0,Math.abs(z+8.82))
    const fin=smooth(21.148,23.43,x)*smooth(-16.624,-15.391,z)
    return base(x,z)+.072*giro-.186*fin
  }
  return {...site,h,on:(x,z,t)=>[x,h(x,z)+t,z]}
}

function acera(world){
  // Recortar las copas de los árboles de la franja de estacionamiento.
  for(const t of world.city.features.scan(357,216,384,235)){
    if(t.type!=='tree' || Math.abs(tramo(t.x,t.z)-226)>.36)continue
    const u=lateral(t.x,t.z)
    if(u>50 && u<71)Object.assign(t,{copa:'ficus',poda:true,alcorque:true,
      height:4.633,anchoCopa:1.524,yaw:giroRambla,y:world.city.land.base(t.x,t.z)+.094})
  }
  forecourt(world,[...rambla(47,245),giroRambla],site=>{
    const losas=rasante(site),gris=0x79787a,rojo=0xba8273
    const borde=[[-21.06,-17.976],[23.43,-17.976],[23.43,-16.624],[23.43,-15.391],[23.43,-13.278],[-4.156,-13.278],
      [-11.29,-5.684],[-12.082,20.701],[-21.06,20.701]]
    paving(losas,borde,gris,M.paving,.139,3.396,[],1.168)
    surface(losas,borde,.139)
    // La franja de botones deja un triángulo de losa rojiza al llegar
    // al chaflán y continúa paralela a los dos frentes de los bajos.
    const encuentro=[[-21.06,-17.976],[23.43,-17.976],[23.43,-16.88],
      [-11.279,-16.88],[-12.571,-7.114],[-16.104,-8.31],[-16.624,20.701],[-21.06,20.701]]
    paving(losas,encuentro,rojo,M.tile,.153,2.978,[],1.171)
    paving(losas,[[-21.06,-10.217],[-12.79,-7.453],[-11.402,-17.976],[-10.877,-17.976],
      [-12.356,-6.754],[-21.06,-9.665]],0xdb8d7a,M.tactile,.172,.074,[],1.118)
    jardinera(site,-20.061,-15.733)
    for(let i=0;i<2;i++)mesaCalle(site,-17.166,1.595+3.475*i,Math.PI,i,i===1,0x443938,.178)
  },33,211)
}

function jardinera({m,h,prop,rng},x,z){
  const y=h(x,z)+.147
  m.post(x,y,z,.458,.327,0x46423c,M.metal,12,.754)
  m.post(x,y+.427,z,.067,.767,0x373a38,M.metal,12)
  m.post(x,y+.485,z,.027,.689,0x67513b,M.dirt,12)
  m.at(pose(x,y+.35,z),()=>arbol(m,{copa:'bola',height:1.886,anchoCopa:.726},rng,true))
  for(let i=0;i<13;i++){
    const u=x+.535*Math.cos(i*2.4),v=z+.535*Math.sin(i*2.4)
    m.ellipsoid(u,y+.554,v,.132,.107,.177,i%4?0x789534:0xcd5f73,M.grass,5,3)
  }
  prop(x,z,.678,2.094)
}
