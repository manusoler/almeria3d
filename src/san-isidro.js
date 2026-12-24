import { nuevaTrees } from './arboleda.js'
import { civicSquare } from './centro-vecinal.js'
import { churreria } from './churreria.js'
import { nuevaFountains } from './fuentes-nueva.js'
import { playGardens } from './juegos-nueva.js'
import { connectNueva } from './paseo-nueva.js'
import { ribbon, settleGarden, walkway } from './suelo.js'
import { forecourt } from './forecourt.js'
import { along, distance } from './math.js'
import { M } from './mesh.js'
import { districtView } from './parcelas.js'

export function* nuevaParks(world,plan){
  const {city}=world,first=city.streetProps.length
  if(plan.hub)civicSquare(world,plan)
  yield
  yield* nuevaFountains(world,plan)
  yield* playGardens(world,plan)
  yield
  if(plan.kiosk)churreria(world,plan)
  settleGarden(city,first)
  nuevaViews(city,plan)
  yield* connectNueva(city,plan)
  for(const [i,{points,width}] of (plan.trails||[]).entries()){
    const origin=along(points[0],points.at(-1),.5)
    const radius=Math.max(...points.map(p=>distance(origin,p)))+6
    forecourt(world,[...origin,0],site=>{
      const path=points.map(([x,z])=>[x-site.x,z-site.z])
      const h=.032+.009*(i%3)
      walkway(site,path,width+.287,0xac5534,M.paving,h)
      ribbon(site,path,width,0xefd6ae,M.tile,h+.008)
    },radius,326)
    yield
  }
  const plants=city.streetProps.length
  yield* nuevaTrees(world,plan)
  settleGarden(city,plants)
}

function nuevaViews(city,plan){
  const {rink,angles}=plan
  if(!rink && !plan.main)return
  if(rink){
    const {access,face}=rink
    angles.push({key:'Ocho',description:'El Ocho · Parque de San Isidro',access,face,pitch:.073},
      {key:'Monopatin',description:'Patinar en El Ocho',access,face,pitch:.073,skate:rink,
        activityInfo:{group:'games',icon:'skate',venue:'San Isidro · Nueva Andalucía',
          hint:'Salta en las rampas y combina trucos. Puedes soltar la guía y patinar libremente.',
          aliases:'tabla monopatín skatepark ollie kickflip'}})
  }
  if(plan.padre)angles.push({key:'Conservatorio',description:'Conservatorio Julián Arcas',
    access:city.survey?[1008.34,54.374]:[1014.43,54.554],
    carAccess:city.entrances.get(49)?.carAccess,
    face:city.survey?[1005.176,63.918]:[1012.351,69.173],pitch:city.survey?-.303:-.192})
  if(plan.school && plan.west)angles.push({key:'SanIsidro',description:'Paseo de San Isidro',
    access:city.survey?[994.3,-71.26]:[1004.501,-95.32],face:plan.west.slice(0,2),pitch:.035})
  // La vía más próxima a estos rincones cae en un paso o en la
  // glorieta de Santiago. Usar el mismo acceso libre para el GPS y la visita.
  const parking=city.survey?{Colegio:[1019.4,43.67],Estanque:[1275.54,-99.5]}:
    {Juegos:[1118.64,-100.5],Ocho:[1060.9,-98.6],SanIsidro:[1020.6,-89.4]}
  for(const view of angles){
    const p=parking[view.key==='Monopatin'?'Ocho':view.key]
    if(p)view.carAccess=p
  }
  const main=plan.main||{access:rink.access,face:rink.face,pitch:.073}
  districtView(city,'Nueva Andalucía',plan.main?'Plaza de Nueva Andalucía':'Parque de San Isidro',main.access,main.face,main.pitch,{
    carAccess:main.carAccess,roomId:49,
    aliases:'Centro vecinal Vida homenaje madres parque San Isidro esfera estanque El Ocho skatepark monopatín patinar patinaje pirámide juegos fuentes columpios Padre Méndez Santiago churros churrería quiosco kiosco Luis Marín terraza café Conservatorio Julián Arcas sala de audiciones dirigir cuarteto batuta CEPR colegio Mar de Alborán rayuela patio pistas Nuestra Señora de Montserrat iglesia parroquia reloj vidrieras CEIP Adela Díaz Colegio Cooperativa Ciudad de Almería El Alcázar Juzgados pasarelas Ciudad de la Justicia',
    angles})
}
