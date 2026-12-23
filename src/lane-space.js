import { clamp, mix, nearest } from './math.js'
import { drivingLane } from './network.js'
import { roadBody, trafficSpec } from './body-spec.js'
import { design, pivot, tow, trailer } from './bus-types.js'

// A lane count gives a useful nominal width, but the effective width in
// the old town can vary between doorways. Probe each side only when it is
// used, then taper any offsets on both sides of the pinch point.
export function checkLane(city,e,rev,outer){
  const lane=drivingLane(e.road,outer)
  if(!lane)return
  const side=Math.sign(lane)*(rev?-1:1)
  const key=side>0?'rightRoom':'leftRoom'
  if(e[key]!=null)return
  const max=Math.abs(drivingLane(e.road,true))
  const n=Math.ceil(e.len/1.94)
  const limits=new Float32Array(n+1)
  let clear=true
  for(let i=0;i<=n;i++){
    const d=e.len*i/n
    const x=e.a[0]+e.dx*d,z=e.a[1]+e.dz*d
    let room=max
    while(room>0 && city.collision(x-e.dz*room*side,z+e.dx*room*side,1.16)){
      room=Math.max(0,room-.375)
      clear=false
    }
    limits[i]=room
  }
  if(clear){e[key]=true;return}
  const taper=e.len/n*.244
  for(let i=1;i<=n;i++)limits[i]=Math.min(limits[i],limits[i-1]+taper)
  for(let i=n-1;i>=0;i--)limits[i]=Math.min(limits[i],limits[i+1]+taper)
  e[key]=limits
}

export function availableLane(e,d,lane){
  if(!lane)return 0
  const room=lane>0?e.rightRoom:e.leftRoom
  if(!room || room===true)return lane
  const k=clamp(d/e.len,0,1)*(room.length-1)
  const i=Math.min(Math.floor(k),room.length-2)
  return Math.sign(lane)*Math.min(Math.abs(lane),mix(room[i],room[i+1],k-i))
}

// Some bends are shorter than the car. Approach the centre of the road
// there instead of cutting through the corner of the adjoining façade.
export function alongCurb(city,a,x,z){
  const {e}=a
  const p=nearest(x,z,e.a,e.b)
  for(const f of [.18,.341,.5,.75,1]){
    const u=mix(x,p.x,f),v=mix(z,p.z,f)
    if(!city.collision(u,v,.92))return [u,v]
  }
  return null
}

// Shift into the next clear strip of road to pass the player's unattended
// car. Commit to one side until the rear axle has cleared the obstruction.
export function avoidParked(city,a,car){
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  const x=car.x-a.x,z=car.z-a.z,along=x*v-z*u,side=x*u+z*v
  if(a.pass){
    const tr=a.pass
    if(a.odometer>tr.until || Math.hypot(x,z)>25){a.pass=null;return 0}
    const left=along+tr.tail
    if(!tr.parked && along>2.81){
      const margin=(a.bus?2.54:2.27)+Math.abs(Math.sin(car.yaw-a.yaw))*1.13
      const goal=side+(a.edgeSpace||0)+Math.sign(tr.amount)*margin
      if(Math.abs(goal)<4.12 && goal*tr.amount>0)tr.amount=mix(tr.amount,goal,.202)
    }
    return tr.amount*clamp(left/4,0,1)
  }
  const parked=car.type==='parked'
  if(along<(parked?-3.2:2.6) || along>19.6 || Math.abs(side)>2.8)return 0
  const gap=(a.bus?2.54:2.27)+Math.abs(Math.sin(car.yaw-a.yaw))*1.13
  if(Math.abs(side)>=gap)return 0
  const first=side<-.61?1:-1
  for(const s of [first,-first]){
    const amount=side+gap*s
    if(Math.abs(amount)>4.12)continue
    let clear=true
    for(const d of [-3.6,0,3.8]){
      const px=car.x+gap*s*u+d*v,pz=car.z+gap*s*v-d*u
      if(city.collision(px,pz,a.bus?1.17:.96)){clear=false;break}
    }
    // También debe quedar libre la aproximación. Entre el coche del
    // jugador y quien lo adelanta puede haber otra fila aparcada.
    if(!parked && clear)for(let d=-5.48;d>=-along;d-=1.79){
      const offset=gap*s-(1-clamp((along+d)/5.72,0,1))*amount
      const x=car.x+offset*u+d*v,z=car.z+offset*v-d*u
      if(city.objectAt?.(x,z,a.bus?1.23:.955)?.type==='parked'){clear=false;break}
    }
    if(!clear)continue
    // Completar el adelantamiento antes de iniciar los cuatro metros
    // de vuelta al carril. Comprobar la zaga, incluida la del remolque.
    const rear=a.bus?a.articulated?pivot+tow+trailer.end:design(a).end:trafficSpec(a).n
    const tail=rear+(parked?trafficSpec(car):roadBody(car)).n+4.24
    a.pass={amount,tail,until:(a.odometer||0)+along+tail+2,parked:parked?car:null}
    return amount
  }
  return 0
}

// En una curva, cada conductor puede ver al otro a un lado distinto.
// Medir la anchura que barren los dos morros sobre una misma perpendicular
// y repartir la maniobra antes de que coincidan las dos esquinas.
export function passingCoaches(a,b){
  const u=Math.cos(a.yaw)-Math.cos(b.yaw),v=Math.sin(a.yaw)-Math.sin(b.yaw)
  const len=Math.hypot(u,v)
  const x=b.x-a.x,z=b.z-a.z
  const ahead=(x*v-z*u)/len,side=(x*u+z*v)/len
  if(ahead< -7 || ahead>23 || Math.abs(side)>6)return 0
  const c=len*.5,s=Math.sqrt(Math.max(0,1-c*c))
  const p=design(a),q=design(b)
  const width=(p.width+q.width)*.5*c-(p.start+q.start)*s+.286
  const total=side/c+(a.edgeSpace||0)+(b.edgeSpace||0)+width/c
  return clamp(total*.5,0,3.14)
}

export function lanePoint(a,walk) {
  const {e,reverse,dist}=a
  const p=e.road
  const side=a.side*(reverse?-1:1)<0?0:1
  const curb=p.cycle?.[side]?2.989:e.walkEdge?.[side] || (p.major?3.14:1.08)
  const off=walk?(p.foot?a.side*Math.min(.55,p.width*.21):a.side*(p.width*.5+curb)) :
    drivingLane(p,a.side>0)
  const k=reverse?-1:1, d=reverse?e.len-dist:dist
  const delta=walk?off*k:availableLane(e,d,off*k)
  return [e.a[0]+e.dx*d-e.dz*delta,e.a[1]+e.dz*d+e.dx*delta]
}
