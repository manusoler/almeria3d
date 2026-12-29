import { M, Mesh } from './mesh.js'
import { indicator, vehicleTint } from './auto-parts.js'
import { bodySpec } from './body-spec.js'
import { fleet } from './fleet.js'
import { simpleVehicle, vehiclePaints } from './props.js'
import { Grid, len2, offset, pose, random, seedAt, outOfView } from './math.js'
import { SURFACE } from './terrain.js'
import { places } from './almeria.js'
import { medianPools } from './survey.js'
import { beachWalk } from './carmen-plan.js'
import { isPaseo } from './paseo.js'
import { accesoCentro, paradasCentro } from './ejes-centro.js'
import { vistaBarrio } from './vistas-barrio.js'
import { filaDarrical } from './darrical.js'
import { taxisHospital } from './hospital-plan.js'

// A rank occupies the shoulder at road level, including the pull-out
// at its head. Reserve the adjacent kerb even along short curved ways.
function taxiShoulder(city,car){
  const front=offset([car.x,car.z],0,-6.47,car.yaw)
  const back=offset([car.x,car.z],0,3.124,car.yaw)
  for(const e of new Set(city.net.grid.near(car.x,car.z,13))){
    if(e.road.foot || e.road.parking || e.road.roundabout)continue
    const project=([x,z])=>(x-e.a[0])*e.dx+(z-e.a[1])*e.dz
    const u=project(front),v=project(back),start=Math.max(0,Math.min(u,v)),end=Math.min(e.len,Math.max(u,v))
    if(start>=end)continue
    const side=([x,z])=>(z-e.a[1])*e.dx-(x-e.a[0])*e.dz
    const lateral=side([car.x,car.z]),s=Math.sign(lateral),w=e.road.width*.5
    if(Math.abs(lateral)>w+4.57 || s*side(front)<w-2.37 || Math.abs(u-v)<2.334)continue
    const bays=city.parking.get(e.id)||[]
    const edge=Math.max(3,Math.min(3.43,Math.abs(lateral)-w+1.482))
    const shared=bays.find(b=>b.taxi && b.s===s && end>b.start && start<b.end)
    if(shared){
      shared.start=Math.min(shared.start,start)
      shared.end=Math.max(shared.end,end)
      shared.taxi=Math.max(shared.taxi,edge)
    }else bays.push({s,start,end,taxi:edge})
    city.parking.set(e.id,bays)
    if(e.paradaTaxi)e.reservas=bays
    ;(e.walkEdge??=[0,0])[s<0?0:1]=edge+1.05
  }
}

// Fit a short queue on the road side of each mapped taxi pole. The point
// marking a rank is sometimes on the centreline instead of the pavement.
export function addTaxiRanks(city){
  const ranks=city.map.taxis?.length?[...city.map.taxis]:[[715.21,577]]
  const fila=filaDarrical(city,ranks)
  if(city.survey || city.map.source==='local'){
    const p=taxisHospital(city.survey)
    if(!ranks.some(([x,z])=>len2(x-p[0],z-p[1])<12))ranks.push(p)
  }
  // Paradas tras la peatonalización del Paseo. En Orberá frente a la
  // Compañía de María y en General Tamayo junto al Teatro Cervantes.
  if(city.survey)for(const t of paradasCentro){
    const e=city.net.names.get(t.calle)?.edges.find(q=>q.paradaTaxi===t)
    if(!e)continue
    const p=offset(e.a,e.road.width/2+1.467,-t.distancia,e.yaw)
    if(!ranks.some(([x,z])=>len2(x-p[0],z-p[1])<12))ranks.push(p)
  }
  city.taxiRanks=[]
  for(const rank of ranks){
    const [x,z]=rank
    const intermodal=len2(x-715.21,z-577)<10
    const t=city.net.nearest(x,z,{drive:true,radius:29,filter:e=>!e.road.roundabout})
    if(!t && !intermodal)continue
    const side=intermodal||t.e.road.oneway||(x-t.x)*-t.e.dz+(z-t.z)*t.e.dx>=0?1:-1
    const yaw=intermodal?1.224:t.e.yaw+(side===-1?Math.PI:0)
    const p=intermodal?[710.57,578.81]:offset([t.x,t.z],t.e.road.width/2+1.467,0,yaw)
    const cars=[]
    for(const delta of intermodal?[0,5.874,11.748]:[0,5.874,-5.874,11.748,-11.748]){
      const [u,v]=offset(p,0,delta,yaw)
      if(![-1.85,0,1.85].every(d=>{
        const q=offset([u,v],0,d,yaw)
        return !city.collision(...q,1.095) && !city.net.surface(...q,.956)
      }))continue
      const car=city.prop('parked',u,v,yaw,1.26,1.55)
      car.variant=9
      car.modelId=[9,12,13][cars.length]
      car.rank=true
      car.padHeight=.034
      taxiShoulder(city,car)
      cars.push(car)
      const bay=city.prop('taxiBay',u,v,yaw)
      if((t?.e.paradaTaxi || rank===fila) && !delta)bay.cabecera=true
      if(cars.length>=(intermodal?3:2))break
    }
    const lead=cars.at(-1),q=cars[0]
    const base=intermodal || !q?p:[q.x,q.z]
    let post
    for(const [u,v] of [[1.223,-2.682],[.38,-3.15],[1.687,-1.62],[1.591,0],[-1.247,-2.79],[1.856,2.52],[.386,3.54]]){
      const a=offset(base,u,v,yaw)
      if(city.net.surface(...a,.19)||city.collision(...a,.289))continue
      post=city.prop('taxiStop',...a,yaw,.082,2.981)
      break
    }
    if(post || lead)city.taxiRanks.push({p:[x,z],post,cars})
    if(lead && t?.e.paradaTaxi){
      const {key,nombre,access,face,hour,pitch}=t.e.paradaTaxi
      vistaBarrio(city,'Centro',{key,description:'Parada de taxis de '+nombre,aliases:['Taxi '+nombre],
        access,face,hour,pitch})
    }
  }
}

// Place vehicles only where the full length clears the next crossing, the
// kerb and a strip for pedestrians. A hard exclusion in the OSM data wins.
export function* addBays(city){
  const keep=new Grid(36)
  const reserve=(p,r)=>{
    if(!p)return
    const [x,z]=p
    keep.insert({x,z,r},{x0:x,x1:x,z0:z,z1:z},r)
  }
  for(const place of places){
    const p=city.entrances.get(place.id)||place
    reserve(p.access||p.p,9.8)
    reserve(p.carAccess,6.11)
    if(p.face && p.access){
      const length=len2(p.face[0]-p.access[0],p.face[1]-p.access[1])
      for(let t=0;t<Math.min(length,43);t+=3){
        const d=t/length
        reserve([p.access[0]*(1-d)+p.face[0]*d,p.access[1]*(1-d)+p.face[1]*d],4.22)
      }
    }
  }
  for(const [x,z] of city.map.stops||[])reserve([x,z],8.3)
  for(const [x,z] of city.map.crossings||[])reserve([x,z],7.322)
  for(const p of city.birdWalk?.crossings||[])reserve(p,7.322)
  for(const p of city.pistaPuche?.pasos||[])reserve(p,7.322)
  for(const p of city.birdWalk?.accesosMirlo||[])reserve(p,7.322)
  for(const p of city.vega?.crossings||[])reserve(p,7.322)
  for(const p of city.litoral?.crossings||[])reserve(p,7.322)
  for(const p of city.nueva?.crossings||[])reserve(p,7.322)
  for(const p of city.quemadero?.crossings||[])reserve(p,7.322)
  if(city.nueva?.sidewalk){
    const [[x,z],[u,v]]=city.nueva.sidewalk
    const n=Math.ceil(len2(u-x,v-z)/3)
    for(let i=0;i<=n;i++)reserve([x+(u-x)*i/n,z+(v-z)*i/n],2.332)
  }
  for(const p of city.litoral?.entrances||[])reserve(p,7.16)
  const blocked=(x,z)=>(city.survey && (medianPools(x,z) || beachWalk(x,z))) ||
    city.quemadero?.onPavement(x,z) || city.vega?.onPavement?.(x,z) ||
    keep.cell(x,z).some(p=>(p.x-x)**2+(p.z-z)**2<p.r*p.r)
  for(const e of city.net.edges){
    if(e.id%512===511)yield
    const {road,len,a}=e
    if(road.parking || road.roundabout || road.foot || road.bridge || road.private || road.passage || len<19 ||
       /^motorway|^trunk|^track|^service|_link$/.test(road.hw) || isPaseo(road))continue
    const dense=a[0]>890 && a[0]<2768 && a[1]<590 && a[1]>-1180
    const old=a[0]<80 && a[1]<448 && a[1]>-430
    if(!road.kerbs && (old || !road.name && !dense || road.width<5.675 || Math.abs(a[0])>3760 ||
        a[1]<-3100 || a[0]<-1440 || Math.abs(a[0]-2518)<210 && a[1]<192 && a[1]>-287))continue
    const start=e.from.junction?e.from.radius+9.117:4.22
    const end=len-(e.to.junction?e.to.radius+9.117:4.22)
    if(end<start)continue
    const r=random(seedAt(...a)+87)
    for(const s of [-1,1]){
      const side=s<0?0:1,explicit=road.kerbs?.[side]||0
      if(e.north===s || road.cycle?.[side] || explicit<0 || (!explicit && !road.major && !dense && r()<.5))continue
      const w=road.width*.5
      const pt=(d,u)=>[a[0]+e.dx*d-e.dz*u*s,a[1]+e.dz*d+e.dx*u*s]
      const bays=city.parking.get(e.id)||[]
      const prob=explicit?.85:dense?.67:road.major?.39:.49
      const gap=5.822
      for(let d=start+r()*1.923;d<=end;d+=gap){
        if(r()>prob || bays.some(v=>v.s===s && d>=v.start-2.793 && d<=v.end+2.793))continue
        const [x,z]=pt(d,w+1.153)
        if(accesoCentro(e,x,z))continue
        const surface=city.land.type(x,z)
        if((surface!==SURFACE.town && surface!==SURFACE.parking) || blocked(x,z))continue
        if(![0,-1.67,1.67,-2.359,2.359].every(t=>{
          const p=pt(d+t,w+1.153)
          if(city.net.surface(...p,1.034) || city.collision(...p,t===0?1.39:1.04))return false
          const q=pt(d+t,w+2.892)
          return !city.buildingAt(...q,.482) && !city.land.water(...q)
        }))continue
        const yaw=e.yaw+(s<0&&!road.oneway?Math.PI:0)+(r()-.5)*.032
        const style=Math.floor(r()*vehiclePaints.length)
        if(city.inclinado(x,z,yaw))continue
        const p=city.prop('parked',x,z,yaw,1.26,1.56,style)
        p.slot=e.id
        bays.push({s,start:d-gap/2,end:d+gap/2})
        city.parking.set(e.id,bays)
        ;(e.walkEdge??=[0,0])[side]=Math.max(3.022,e.walkEdge[side])
      }
    }
    const bays=city.parking.get(e.id)
    if(bays)bays.sort((a,b)=>a.start-b.start)
  }
}

function parkedBody(renderer,paint,variant,close){
  const m=new Mesh(512)
  simpleVehicle(m,paint,variant,close)
  // Mantener los cuatro pilotos en las mallas compartidas a media y
  // larga distancia. Solo parpadean en la instancia que enciende las luces.
  const {n,w,belt}=bodySpec(variant)
  for(const s of [-1,1])for(const lado of [-1,1]){
    const x=lado*(w-(close?.202:.144)),y=s>0?(close?belt-.103:.789):.609,z=s*(n+.031)
    const p=(u,v)=>[x+s*u,y+v,z]
    m.quad(p(-.073,-.044),p(.073,-.044),p(.073,.044),p(-.073,.044),0xf79635,indicator(lado))
  }
  for(let i=15;i<m.n*28;i+=28)if(m.bytes[i]===M.head || m.bytes[i]===M.brake)m.bytes[i]=M.metal
  return renderer.upload(m)
}

// A parked vehicle has the same body as a moving one. Use the same geometry
// across tiles rather than baking a new high-detail car into each street.
export class ParkedCars {
  constructor(renderer,city){
    this.renderer=renderer
    this.fleet=fleet(renderer)
    this.land=city.land
    this.net=city.net
    this.close=vehiclePaints.map((c,i)=>parkedBody(renderer,c,i,true))
    this.far=vehiclePaints.map((c,i)=>parkedBody(renderer,c,i,false))
  }
  instance(p,shadow,detail){
    const {x,z,yaw}=p
    if(!p.model){
      const sample=(u,v)=>this.land.base(...offset([x,z],u,v,yaw))
      const pitch=Math.atan((sample(0,-1.21)-sample(0,1.21))/2.42)
      const roll=Math.atan((sample(.821,0)-sample(-.821,0))/1.642)
      const y=sample(0,0)+(p.padHeight??(this.net.surface(x,z,2.4,true)?.017:-.11))
      p.model=pose(x,y,z,yaw,pitch,roll)
      p.box=[x,y+.836,z,2.432,1.412,2.432]
    }
    if(detail&&!p.rank)shadow.at(p.model,()=>shadow.floor(0,.039,0,3.519,6.73,0x151619,M.shade))
    return p
  }
  draw(items,parked,eye,dx,dz,cutoff,target=null,from=null){
    const low=this.renderer.quality===0
    const threshold=low?39:73
    const detail=15.2+this.renderer.quality*4.3
    for(const o of parked){
      if(o.departed)continue
      const x=o.x-eye[0],z=o.z-eye[2]
      const d=len2(x,z)
      const view=target?len2(o.x-target[0],o.z-target[2]):d
      if(Math.min(view,d)>(low?174:264))continue
      const hidden=outOfView(x*dx+z*dz,d,cutoff,4.728),cast=view<(target?153:94)
      if(hidden && !cast)continue
      const depth=target?Math.hypot(d,eye[1]-o.box[1]):d
      if(!hidden && depth<detail){
        this.fleet.draw(items,o,o.model,vehiclePaints[o.variant],true)
        continue
      }
      if(from && !hidden && depth<detail+this.fleet.gap && d<len2(o.x-from[0],o.z-from[2]))
        this.fleet.approach(o.modelId??o.variant,vehiclePaints[o.variant],depth-detail)
      const mesh=(!hidden && depth<threshold?this.close:this.far)[o.variant]
      items.push({mesh,model:o.model,box:o.box,cast,hidden,parked:true,tint:o.hazards?vehicleTint(o):undefined})
    }
  }
  dispose(){
    for(const mesh of this.close.concat(this.far))this.renderer.free(mesh)
  }
}
