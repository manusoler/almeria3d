import { casaMeson } from './casa-meson.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { paseoNaranjito } from './paseo-naranjito.js'
import { walkingPath } from './paseos.js'
import { solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'

const barrio='Altamira',hour=11.76
const cal=0xffeed2
function mesas(world,p,yaw){
  let libre
  forecourt(world,[...p(0,0),yaw],site=>{
    // Completar la franja entre la acera y los portales retranqueados.
    if(site.city.survey){
      const borde=[[.164,1.286],[-9.272,2.251],[-17.879,3.074]]
      solado(site,[[-17.879,-.095],[.164,-.095],...borde],0xd4bea5,M.paving,.052,3.717)
      ribbon(site,borde,.147,0x927969,M.granito,.067)
    }
    // Conservar el árbol entre las dos hileras y el paso por el lado
    // del escaparate. El camarero y los peatones comparten esta acera.
    libre=mesaCalle(site,-1.988,4.14,Math.PI/2,0,null,0x793731,.036)
    mesaCalle(site,-6.875,4.14,Math.PI/2,1,null,0x793731,.036)
    for(const u of [-2.129,-5.875])site.city.fixture(p(u,.284),site.y+3.208,.327)
    site.at(-8.757,2.904,-.615,()=>{
      const {m}=site
      m.box(0,.758,0,.625,1.015,.057,0x242623,M.iroko)
      for(const s of [-1,1]){
        m.box(s*.327,.638,0,.052,1.282,.076,0xa35b3e,M.iroko)
        m.tube([s*.327,1.191,0],[s*.327,-.047,-.431],.032,.032,0x90472b,M.iroko,5)
      }
      for(const [j,t] of ['MENÚ','BRASA','TAPAS'].entries()){
        letters(m,t,[0,1.103-j*.318,.041],[1,0],.523,.183,cal)
        m.box(0,.973-j*.318,.045,.346,.012,.013,0xd78f62,M.plaster)
      }
    })
    site.prop(-8.669,2.785,.346,1.287)
    if(!site.city.survey)site.tree(-4.318,5.135,'tree',5.551)
  },19,142)
  return libre
}

function destino(t,parada){
  if(!t || !parada)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=parada
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoMeson(world){
  const {city}=world,real=city.survey
  const casa=casaMeson(city)
  if(!casa)return
  const {p,yaw,bar,local,portal}=casa
  yield
  const seat=mesas(world,p,yaw)
  const zona=paseoBarrio(city,barrio,hour)
  const nombre=real?'Doctor Giménez Canga Argüelles':'Tirso de Molina'
  const cruce=real?[p(12.578,-4.04),p(8.456,-4.04),p(4.035,-4.04)]:
    [p(11.942,-5.491),p(6.498,-5.491),p(2.416,-5.491)]
  const salida=real?[588.86,-6.13]:p(11.916,-1.422)
  const v=zona.vista('AceraMeson',nombre+' desde Altamira',salida,p(-.528,-6.438),-.156,[cruce[1],cruce[0]])
  const acceso=p(1.954,-4.84),esquina=p(1.385,1.836),entrada=p(-2.516,1.714)
  const medio=p(-6.991,1.675),pelu=p(-11.096,1.748)
  const desde=[cruce[1],cruce[2],acceso,p(1.623,-.423)]
  if(portal){
    const t=zona.llegar({description:nombre+', 18',access:acceso,face:portal.face,pitch:-.196},desde.slice(0,2))
    destino(portal,t)
  }
  const inicio=zona.vista('EsquinaMeson','La esquina del Mesón en Altamira',esquina,p(-5.824,.158),-.224,desde,
    {aliases:['Altamira y el Mesón','La esquina de Altamira']})
  const d=zona.vista('ElBrasero','El Brasero de Juan en Altamira',entrada,p(-3.693,.277),-.183,
    [...desde,esquina],{aliases:bar.nombres})
  destino(bar,d)
  const fin=zona.vista('Medrano','Medrano Peluqueros en Altamira, 35',pelu,p(-11.84,.077),-.168,
    [...desde,esquina,entrada,medio],{aliases:['Peluquería Medrano','Altamira 35']})
  destino(local,fin)
  zona.vista('CafeBrasero','Un café en El Brasero de Juan',seat.cafe.stand,p(-3.711,.29),.061,
    [...desde,esquina,entrada],{seat,activityInfo:{group:'cafe',icon:'cafe',venue:'Altamira · El Brasero de Juan',
      aliases:'terraza bar desayuno tapas El Mesón',hint:'Siéntate entre la esquina y el árbol, frente al Mesón.'}})
  if(!v || !fin)return
  const r=walkingPath(salida)
  r.leg(nombre,...cruce,...desde.slice(2))
  r.leg('Calle Altamira',esquina,entrada,medio,pelu)
  const ruta=v.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoMeson',
    from:nombre,to:'Altamira, 35',aliases:'Medrano terraza El Brasero de Juan El Mesón',
    hint:'Cruza frente al Mesón y sigue la acera de Altamira hasta el escaparate de Medrano.'}
  yield
  const frutas=paseoNaranjito(world,zona,inicio,hour)
  if(frutas)yield* zona.enlazar([ruta,frutas.ruta],[cruce,...frutas.cruces])
  else yield* zona.enlazar(ruta,[cruce])
}
