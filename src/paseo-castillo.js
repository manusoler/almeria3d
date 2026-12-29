import { pasoVela } from './fortress-plan.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const hora=11.441,barrio='Casco histórico'

// Los dos recintos comparten el paso por la Vela. Después de la
// portada del Homenaje hay dos ramales, la Pólvora y la Noria.
export function* paseoCastillo({suelo,poniente,entrada,n,ejePolvora}){
  const {city,p}=suelo,real=city.survey,{x,z}=entrada
  const zona=paseoBarrio(city,barrio,hora)
  // En el plano local el camino de la Alcazaba ya tiene un nodo a la puerta.
  const inicio=real?p(26.472,16.765):[-755,-118]
  const desde=real?[...pasoVela,[-748,-136],[-773,-140]]:[inicio]
  const umbral=p(x,z),fin=real?p(-11.821,23.818):p(-13.938,23.117)
  const r=walkingPath(inicio)
  const visita=(key,description,face,pitch,aliases)=>{
    const punto=zona.vista(key,description,r.points.at(-1),face,pitch,
      [...desde,...r.points.slice(0,-1)],{aliases})
    if(punto){
      punto.carAccess=real?[-581.82,6.53]:[-566,28]
      return punto
    }
  }
  const puerta=visita('PuertaCastillo','Alcazaba · Puerta del tercer recinto',umbral,-.173,
    ['Castillo cristiano','Alcazaba tercer recinto'])
  r.leg('Entrada del castillo',p(x+5,z),umbral,p(x-4.9,z),p(-1.6,18.86),fin)
  visita('Homenaje','Alcazaba · Torre del Homenaje',p(-2.01,5.113),real?-.293:-.283)
  r.leg('Patio de armas',p(-13.972,16.611))
  visita('PatioArmas','Alcazaba · Patio de armas',p(-27.736,11.876),-.118,['Aljibe del castillo'])
  const cruce=p(-23.517,16.396)
  r.leg('Silo del castillo',cruce)
  const silo=real?p(-26.561,17.891):p(-29.237,18.733)
  visita('SiloCastillo','Alcazaba · Reja del silo',silo,.22)
  const galeria=d=>p(...offset(poniente,0,d,ejePolvora))
  r.leg('Torre de la Pólvora',silo,p(-35.111,20.875))
  visita('TorrePolvora','Alcazaba · Torre de la Pólvora',p(...poniente),-.212)
  r.leg('Torre de la Pólvora',galeria(4.202),galeria(-1.197))
  visita('ArcosPolvora','Alcazaba · Los arcos de la Pólvora',p(-10.11,14.61),-.069)
  // El mirador se alcanza desde el cruce sin desandar la galería.
  const rama=walkingPath(cruce)
  const rellano=real?p(-18.083,7.011):p(-27.011,9.041)
  rama.leg('Torre de la Noria',rellano,n.subida[0])
  const bifurcacion=r.points.indexOf(cruce)
  const prefijo=r.points.slice(0,bifurcacion)
  const pie=zona.vista('NoriaCastillo','Alcazaba · Escalera de la Noria',n.subida[0],n.subida[3],
    -.29,[...desde,...prefijo,cruce,rellano])
  rama.leg('Escalera de la Noria',...n.subida.slice(1))
  const alto=zona.vista('AdarveNoria','Alcazaba · Desde la Noria',n.subida[3],
    p(-6.33,12),.226,[...desde,...prefijo,...rama.points.slice(0,-1)])
  if(!puerta || !alto || !pie)return
  alto.carAccess=pie.carAccess=puerta.carAccess
  const paseo=puerta.parkWalk=alto.parkWalk={
    points:[...r.points,...r.points.slice(bifurcacion,-1).reverse(),...rama.points.slice(1)],
    edges:[...r.edges,...r.edges.slice(bifurcacion).reverse(),...rama.edges],hour:hora,
    activity:'PaseoCastillo',from:'Puerta del tercer recinto',to:'Torre de la Noria',
    hint:'Cruza el patio de armas hasta los arcos de la Pólvora. Vuelve al silo para subir a la Noria.',
    aliases:'Alcazaba tercer recinto castillo cristiano patio armas Homenaje aljibe galería Pólvora adarve Noria'}
  yield* zona.enlazar(paseo)
}
