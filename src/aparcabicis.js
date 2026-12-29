import { along, clamp, distance, len2, mul, offset, pose, random, seedAt } from './math.js'
import { M, Mesh } from './mesh.js'
import { pathLevel } from './cycleways.js'
import { bicycle, bikeRack } from './bicycle.js'
import { parkedScooter, scooterColors } from './scooter-mesh.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { beachWalk } from './carmen-plan.js'

const alloy=0xb3b4b1,pitch=.944
const bicycleColors=[0x235975,0x555756,0xb73228,0x482f38,0xc45e19,0xe4ddca]
const at=(city,x,z)=>city.stepAt(x,z)??city.land.base(x,z)+(pathLevel(city.net,x,z)??.025)

export function dock(city,x,y,z,yaw,finish){
  const stops=city.docks??=[]
  const stop={x,y,z,yaw,finish,dock:stops.length}
  stops.push(stop)
  return stop
}

function allowed(city,p,yaw,anchors,margen=.557,desnivel=0){
  for(const d of [0,.781,-.781]){
    const [x,z]=offset(p,.051,d,yaw)
    if(city.net.surface(x,z,margen,true) || city.net.surface(x,z,.117) || city.collision(x,z,.48))return false
    // Los aparcamientos en plaza se apoyan de extremo a extremo
    // en sus losas. Mantener el veto a escaleras, rampas y tarimas.
    const piso=city.stepAt(x,z)
    if(desnivel?piso==null || Math.abs(piso-city.land.base(x,z))>desnivel:piso!=null)return false
  }
  for(const q of anchors)if(Math.abs(q[0]-p[0])<4.2 && distance(q,p)<4.156)return false
  for(const lane of city.promenades||[]){
    const [u,v]=offset([0,0],p[0]-lane.x,p[1]-lane.z,-lane.yaw)
    if(Math.abs(u)<lane.length*.5+lane.radius+1.6 && Math.abs(v)<lane.radius+1.56)return false
  }
  return true
}

// Las distancias siguen el eje de la fila. Conservar la semilla del
// nodo cartográfico, la orientación y el orden de los préstamos.
function filaCentro(x,z){
  // Las dos filas de Acebo siguen sobre la mediana, en los huecos
  // entre parterres. Sólo se admite el espesor de las baldosas.
  if(len2(x-2571.62,z-191.69)<.142 || len2(x-2611.41,z-208.64)<.142)return {u:0,v:0,desnivel:.02}
  // El nuevo solado de Villaespesa conserva la fila de Hermanos Machado.
  if(len2(x-327.85,z-463.38)<.142)return {u:0,v:0,desnivel:.132}
  // Las dos filas existentes descansan en el pavimento de los nuevos
  // andenes. El borde del Parque Nuevo gana hasta 24 cm respecto a la
  // rasante de la manzana. Conservar los soportes y los préstamos.
  if(len2(x+120.11,z-565.22)<.142)return {u:0,v:0,desnivel:.25}
  if(len2(x+58.41,z-771.72)<.142)return {u:0,v:0,desnivel:.111}
  // Las Velas, paralela al carril bici y al oeste de los parterres.
  if(len2(x-86.35,z-594.54)<.142)return {u:0,v:-2.081,desnivel:.111}
  if(len2(x-5.93,z+161.07)<.142)return {u:0,v:0,desnivel:.111}
  // Las dos filas de la Escuela de Arte se apoyan en Pablo Cazard.
  if(len2(x+25.83,z-334.81)<.142 || len2(x+22.75,z-321.57)<.142)return {u:0,v:0,desnivel:.111}
  // Las horquillas del santuario están sobre las losas de la plaza.
  // El paso de Jovellanos desplazó la fila junto a Mariana unos 64 cm.
  if(len2(x+93.23,z-320.11)<.142)return {u:0,v:0,desnivel:.062}
  if(len2(x+228.58,z+56.48)<.142)return {u:0,v:0,anteriores:[{x:-229.266,z:-56.274}]}
  // En Juan Lirola las horquillas siguen el bordillo de Orberá.
  // Las partidas de la primera versión peatonal guardaban el giro
  // de la bocacalle. Asociar cada bici a su soporte anterior.
  if(len2(x-179.62,z+60.61)<.142)return {u:-2*pitch,v:2.081,orbera:true,
    anteriores:[{x:180.638,z:-61.789},{x:182.489,z:-63.933}]}
  // En San Juan Bosco el último soporte queda al lado del canal.
  // Separarlo unos centímetros evita desplazar una plaza entera.
  if(len2(x-547.46,z+294.29)<.142)return {u:-.089,v:0,anteriores:[{x:545.36,z:-295.003}]}
}

function stand(city,x,z,capacity,anchors,localName){
  const net=city.net,rng=random(seedAt(x,z)+643)
  const ajuste=city.survey && filaCentro(x,z)
  const road=(ajuste?.orbera && net.nearest(x,z,{drive:true,radius:14,filter:e=>e.orbera})) ||
    net.nearest(x,z,{drive:true,radius:14}) || net.nearest(x,z,{radius:37})
  if(!road || city.survey && beachWalk(x,z))return
  const heading=Math.atan2(road.e.dz,road.e.dx)
  const desired=clamp(Math.round(capacity/2),2,8)
  const center=ajuste?offset([x,z],ajuste.u,ajuste.v,heading):[x,z]
  let best=null,score=0
  for(const yaw of [heading,heading+Math.PI/2]){
    for(const s of [0,.636,-.636,1.336,-1.336,2.081,-2.081,3.012,-3.012]){
      const cost=Math.abs(s)*.631+(yaw===heading?0:1.04)
      if(desired-cost<=score)continue
      let run=[]
      for(let j=0;j<desired+4;j++){
        const d=(j-(desired+3)*.5)*pitch
        const p=offset(center,d,s,yaw)
        if(!allowed(city,p,yaw,anchors,road.e.margenBici,ajuste?.desnivel)){run=[];continue}
        run.push(p)
        if(run.length>desired)run.shift()
        if(run.length<2)continue
        const side=Math.abs(d-(run.length-1)*pitch*.5)
        const rank=run.length-cost-side*.347
        if(rank>score){
          best={points:run.slice(),yaw}
          score=rank
        }
      }
    }
  }
  if(!best)return
  const {points,yaw}=best
  const j=Math.floor(rng()*points.length)
  const sign=rng()<.5?1:-1
  const obj={points,yaw,docks:[],name:localName||road.e.road.name}
  if(!localName)(city.bikeStands??=[]).push(obj)
  const add=bikeRack(city,obj.name)
  let firstFree,loaned=0
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],type=localName?+(i%3!==1):i===j?2:rng()<.57?1:rng()<.314?2:0
    const support=city.prop('bikeStand',x,z,yaw,.307,1.084,type)
    support.y=at(city,x,z)
    support.post=i===(sign<0?0:points.length-1)?sign:0
    if(type===2){
      const [u,v]=offset([x,z],.234,-.107,yaw)
      obj.docks.push(dock(city,u,at(city,u,v),v,yaw+(rng()<.5?Math.PI:0)+.076,Math.floor(rng()*3)))
    }else if(type===1){rackModel(add,support);loaned++}
    else firstFree??=support
    for(const d of [-.558,.558])city.prop('wall',...offset([x,z],.07,d,yaw),yaw,.226,.92)
  }
  if(!loaned && firstFree){
    firstFree.variant=1
    rackModel(add,firstFree)
    loaned++
  }
  if(ajuste?.anteriores?.length===loaned){
    for(const [i,p] of ajuste.anteriores.entries())city.bicycles.at(i-loaned).previousHome=p
  }
  return true
}

export function rackModel(add,o){
  const frame=pose(o.x,o.y,o.z,o.yaw)
  const model=mul(frame,pose(.142,-.013,0,o.seed%2===0?1.54:-1.515,0,-.033))
  add(model,bicycleColors[Math.abs(o.seed)%bicycleColors.length])
}

// El plano aproximado carece de nodos de aparcamiento. Repartir filas
// junto a los principales destinos sólo donde quedan libres las aceras.
function* localBays(city,anchors){
  // Mantener libre el camino entre la llegada a pie y la puerta incluso
  // en explanadas que no tienen un tramo de acera en la red de calles.
  for(const [id,room] of city.rooms){
    const door=room.doors[0],start=places[id]?anchors[id]:room.access
    if(!places[id])anchors.push(...room.doors)
    if(!start)continue
    const length=distance(start,door)
    for(let d=3;d<length;d+=3)anchors.push(along(start,door,d/length))
  }
  for(const id of [30,49,4,8,15,19,36,64,3,33,0,9,38,47,63]){
    const place=city.entrances.get(id)||places[id],[x,z]=place.access||place.p
    if(city.bicycles?.some(b=>len2(b.x-x,b.z-z)<35))continue
    const road=city.net.nearest(x,z,{drive:true,radius:90})
    if(!road)continue
    const e=road.e,yaw=Math.atan2(e.dz,e.dx)
    let done=false
    for(let i=0;i<24 && !done;i++)for(const side of [1,-1]){
      const u=(i%2?1:-1)*Math.floor((i+1)/2)*3.056
      const at=offset([road.x,road.z],u,side*(e.road.width/2+3.103),yaw)
      if(stand(city,...at,8,anchors,place.name)){done=true;break}
    }
    yield
  }
}

// En la prolongación peatonal del Paseo hay tres horquillas en las
// propias losas. Reservar el eje para entrar al mercado y al portal
// de enfrente. El cálculo normal descarta cualquier pavimento a nivel.
function aguilar(city,[x,z,n]){
  const tramo=city.net.nearest(x,z,{radius:3,filter:e=>e.road.name==='Calle Aguilar de Campoo'})
  if(!tramo)return
  const yaw=Math.atan2(-tramo.e.dz,-tramo.e.dx),total=Math.round(n/2)
  const puntos=Array.from({length:total},(_,i)=>offset([x,z],(i+.5-total*.5)*pitch,.462,yaw))
  for(const p of puntos)for(const d of [0,.781,-.781]){
    const q=offset(p,0,d,yaw)
    if(city.collision(...q,.494) || city.stepAt(...q)==null || city.net.surface(...q,.62,true))return
  }
  const add=bikeRack(city,tramo.e.road.name)
  for(const [i,p] of puntos.entries()){
    const o=city.prop('bikeStand',...p,yaw,.307,1.084,1-i%2)
    o.y=city.stepAt(...p)
    if(o.variant)rackModel(add,o)
    for(const d of [-.558,.558])city.prop('wall',...offset(p,.07,d,yaw),yaw,.226,.92)
  }
}

export function* addCycleParking(city){
  const anchors=places.map(p=>(city.entrances.get(p.id)||p).access||p.p)
  if(city.map.source==='local')yield* localBays(city,anchors)
  let count=0,mercado,santuario
  for(const [x,z,n] of city.map.racks||[]){
    if(city.survey && len2(x-1753,z+161)<31)continue
    if(city.survey && len2(x-60.38,z+29.3)<.142)mercado=[x,z,n]
    else if(city.survey && len2(x+93.23,z-320.11)<.142)santuario=[x,z,n]
    else stand(city,x,z,n,anchors)
    if(++count%12===0)yield
  }
  // Mantener los índices de las bicicletas de las partidas anteriores.
  if(mercado)aguilar(city,mercado)
  if(santuario)stand(city,...santuario,anchors)
}

export function drawStand(m,o){
  for(const v of [-.481,.481]){
    m.post(0,-.082,v,.901,.024,alloy,M.metal,7)
    m.box(0,.011,v,.134,.043,.125,alloy,M.metal)
    for(const u of [-.042,.042])m.post(u,.027,v,.018,.009,0x343432,M.metal,5)
  }
  m.tube([0,.813,-.481],[0,.813,.481],.025,.025,alloy,M.metal,8)
  m.box(0,.659,0,.033,.247,.421,0x33526c,M.metal)
  for(const s of [-1,1])letters(m,'P',[s*.024,.667,0],[0,-s],.24,.281,0xf5f2ee)
  if(o.post){
    const x=o.post*.26
    m.post(x,-.158,-.458,2.413,.039,alloy,M.metal,8)
    for(const yaw of [0,Math.PI])m.at(pose(x,2.151,-.458,yaw),()=>{
      m.box(0,0,.049,.52,.684,.021,0xeeeef1,M.metal)
      m.box(0,0,.061,.477,.645,.009,0x175297)
      letters(m,'P',[0,.106,.074],[1,0],.334,.498,0xfffcf7)
      letters(m,'BICI',[0,-.177,.074],[1,0],.369,.155,0xfffcf7)
    })
  }
}

// A lent scooter leaves its individual stand. Keep the rack in the
// street tile and draw only the vehicles as reusable, movable meshes.
export function parkedRides(world,items,camera){
  const [x,,z]=camera.eye
  const draw=p=>{
    if((p.x-x)**2+(p.z-z)**2>79*79)return
    const cache=world.dockMeshes??=[]
    if(!cache[p.finish]){
      const m=new Mesh()
      parkedScooter(m,scooterColors[p.finish])
      cache[p.finish]=world.renderer.upload(m)
    }
    items.push({mesh:cache[p.finish],model:pose(p.x,p.y,p.z,p.yaw,p.pitch||0),cast:true})
  }
  for(const p of world.city.docks||[])if(p.dock!==camera.emptyDock)draw(p)
  if(camera.parkedRide)draw(camera.parkedRide)
  const drawBike=b=>{
    if((b.x-x)**2+(b.z-z)**2>96*96)return
    const cache=world.bikeMeshes??=new Map()
    if(!cache.has(b.finish)){
      const m=new Mesh()
      bicycle(m,b.finish)
      cache.set(b.finish,world.renderer.upload(m))
    }
    items.push({mesh:cache.get(b.finish),model:b.model,cast:true})
  }
  for(const b of world.city.bicycles||[])if(b.id!==camera.emptyBike)drawBike(b)
  if(camera.parkedBike)drawBike(camera.parkedBike)
}
