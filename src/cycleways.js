import { clamp,distance,heading,mix,nearest,smooth } from './math.js'
import { bisel, outerKerb } from './aceras.js'
import { nivelBocacalle } from './ejes-centro.js'
import { nivelPaseo, sobrePlataforma } from './paseo.js'

// Sample the direction across a bend, not just at a pair of GPS points
// a few centimetres apart. A dropped kerb near a bus stop often has five
// or six very short edges before it rejoins the straight cycle track.
function alongTrack(node,e,reach){
  for(let i=0;i<20;i++){
    const other=e.from===node?e.to:e.from
    if(reach<=e.len){
      return [mix(node.p[0],other.p[0],reach/e.len),mix(node.p[1],other.p[1],reach/e.len)]
    }
    const next=other.edges.filter(p=>p!==e && p.road.hw==='cycleway')
    if(next.length!==1)return other.p
    reach-=e.len
    node=other;e=next[0]
  }
  return node.p
}
function trackDirection(node,cycle){
  if(cycle.length!==2)return
  const a=alongTrack(node,cycle[0],7.04),b=alongTrack(node,cycle[1],7.04)
  const span=distance(a,b)
  if(span<4.96)return
  return {dx:(b[0]-a[0])/span,dz:(b[1]-a[1])/span}
}

// Adjacent paint strips meet on the angle bisector. Cap the length of
// the mitre on very acute corners so the ribbon never folds over.
function mitre(n){
  const cycle=n.edges.filter(e=>e.road.hw==='cycleway')
  if(cycle.length!==2)return
  const [a,b]=cycle
  const x=a.from===n?1:-1,z=b.to===n?1:-1
  const cos=(a.dx*b.dx+a.dz*b.dz)*x*z
  if(cos<-.28)return
  const t=(a.dx*b.dz-a.dz*b.dx)*x*z/(1+cos)
  const size=Math.max(a.road.width,b.road.width)*.5
  const amt=clamp(t,-.424*Math.min(a.len,b.len)/size,.424*Math.min(a.len,b.len)/size)
  a[a.from===n?'cutStart':'cutEnd']=-amt
  b[b.to===n?'cutEnd':'cutStart']=amt
}

// OSM usually gives a surveyed centreline for a separate cycle track, but
// often only a lane count for the road. Keep the centreline unless the
// estimated width puts a parallel track in the motor lane. Never move a
// shared junction or modify the source data kept for export.
export function* separateTracks(net,controls,cornerClearance){
  const pinned=n=>controls?.has?.(n.p) || n.edges.some(e=>!e.road.foot || e.road.name)
  const updates=new Map(),tracks=[],bends=[],sample={}
  for(const node of net.nodes){
    if(node.id%2048===2047)yield
    if(!node.edges.some(e=>e.road.hw==='cycleway'))continue
    tracks.push(node)
    node.bikeY=.012
    if(pinned(node))continue
    const cycle=node.edges.filter(e=>e.road.hw==='cycleway')
    if(cycle.length===2){
      const [l,h]=cycle
      if(Math.min(l.len,h.len)<=6.4)bends.push({n:node,a:l.from===node?l.to:l.from,
        b:h.from===node?h.to:h.from,factor:l.len/(l.len+h.len)})
    }
    const [x,z]=node.p
    let best=.001,shift=null
    const direction=trackDirection(node,cycle)
    for(const e of net.grid.cell(x,z)){
      if(e.road.foot || e.road.parking || e.road.private || e.road.roundabout)continue
      const {x:u,z:v,d}=nearest(x,z,e.a,e.b,sample)
      if(d<1.6 || d<e.road.width*.24 || d>e.road.width*.5+1.6)continue
      const side=((x-u)*-e.dz+(z-v)*e.dx)<0?-1:1
      for(const path of cycle){
        const alignment=Math.max(Math.abs(path.dx*e.dx+path.dz*e.dz),
          direction?Math.abs(direction.dx*e.dx+direction.dz*e.dz):0)
        const extra=e.road.width*.5+path.road.width*.5+.2-d
        if(alignment<.86 || extra<=best)continue
        const k=side*Math.min(extra,2.964)*smooth(.842,.954,alignment)
        shift=[x-e.dz*k,z+e.dx*k]
        best=extra
      }
    }
    if(shift)updates.set(node,shift)
  }
  // Smooth successive offsets as one path. Shared road crossings stay
  // fixed. Interpolate short inflections rather than leaving a single
  // unmoved point jutting out into the carriageway.
  for(let pass=0;pass<6;pass++){
    yield
    const next=new Map()
    // Las posiciones cambian entre pasadas, pero no los tramos ni la
    // proporción de las longitudes a ambos lados de la curva.
    for(const {n,a,b,factor} of bends){
      if(!(updates.has(n)||updates.has(a)||updates.has(b)))continue
      const p=updates.get(a)||a.p,q=updates.get(b)||b.p
      const at=updates.get(n)||n.p
      const t=updates.has(n)?.578:.47
      const smoothing=[mix(at[0],mix(p[0],q[0],factor),t),mix(at[1],mix(p[1],q[1],factor),t)]
      if(distance(smoothing,n.p)<3.15)next.set(n,smoothing)
    }
    for(const [n,p] of next)updates.set(n,p)
  }
  let count=0
  if(cornerClearance)for(const n of tracks){
    if(++count%256===0)yield
    if(n.edges.some(e=>!e.road.foot))continue
    const p=updates.get(n)||n.p,q=cornerClearance(p)
    if(p!==q)updates.set(n,q)
  }
  yield
  const dirty=new Set()
  for(const [n,p] of updates){
    if(n.edges.some(e=>{
      const o=e.from===n?e.to:e.from
      const b=updates.get(o)||o.p
      return distance(b,p)<.08 || e.road.hw==='cycleway' && Math.abs(distance(b,p)-e.len)>Math.max(.953,.77*e.len)
    }))continue
    n.p=p
    for(const e of n.edges)dirty.add(e)
  }
  for(const e of dirty){
    const a=e.from.p,b=e.to.p,d=distance(a,b)
    if(d<.025)continue
    e.a=a;e.b=b;e.dx=(b[0]-a[0])/d;e.dz=(b[1]-a[1])/d;e.len=d;e.yaw=heading(a,b)
  }
  // Raise kerbside tracks above sidewalk paving. Blend down to the
  // crossing at each junction, sharing heights between adjoining edges.
  for(const n of tracks){
    if(++count%256===0)yield
    mitre(n)
    const roadway=net.surface(...n.p,4.62,true)
    if(roadway && roadway.delta>-.38)n.bikeY=.129
    else if(!roadway)n.bikeY=-.028
  }
}

// En las reservas de taxis y motocicletas el bordillo retrocede
// hasta el fondo de la plaza, igual que para las ruedas del coche.
function enReserva(e,side,along,d){
  for(const b of e.reservas){
    if(b.s*side>0 && along>=b.start && along<=b.end && d<=e.road.width*.5+(b.taxi||b.depth))return true
  }
  return false
}

// A footway can overlap a raised cycle track. The tyres and shoes need
// the highest surface at their contact point, not the closest centreline.
export function pathLevel(net,x,z){
  let lane=false,kerb=null,foot=null
  for(const e of net.grid.cell(x,z)){
    const road=e.road
    if(road.foot && e.plataforma && sobrePlataforma(e,x,z))return nivelPaseo
    // La calzada gana a las aceras y las sendas. Aún puede pasar por
    // encima un carril bici, la plataforma del Paseo o una bocacalle.
    if(lane && (!road.foot || road.hw!=='cycleway' && !e.bocacalleReyes))continue
    const p=nearest(x,z,e.a,e.b)
    if(road.foot){
      const anden=e.anden && (!e.fin || p.t*e.len<e.len-e.fin)
      const bike=road.hw==='cycleway',off=p.d-(anden?e.anden:road.width*.5)
      if(bike?off>=bisel:off>.036)continue
      const h=bike?mix(trackHeight(e,p.t)+.006,-.1,Math.max(0,off/bisel)):
        e.bocacalleReyes && anden?nivelBocacalle:road.hw==='path'?-.058:-.042
      foot=foot==null?h:Math.max(foot,h)
    }else if(p.d<=road.width*.5)lane=true
    else if(!road.parking){
      const side=e.dx*(z-e.a[1])-e.dz*(x-e.a[0])
      if(e.reservas && enReserva(e,side,p.t*e.len,p.d)){
        lane=true
        continue
      }
      const off=p.d-outerKerb(e,side)
      if(off>=bisel)continue
      const rasa=e.sanLeonardo || road.enrasada
      const h=mix(rasa?.013:.102,-.1,Math.max(0,off/bisel))
      kerb=kerb==null?h:Math.max(kerb,h)
    }
  }
  if(kerb!=null && !lane && net.asfaltada?.(x,z))lane=true
  const h=lane?.013:kerb
  if(h==null && foot==null && net.sueloRambla)return net.sueloRambla(x,z)
  return h==null?foot:foot==null?h:Math.max(h,foot)
}

export function trackHeight(e,t){
  return mix(e.from.bikeY??-.028,e.to.bikeY??-.028,clamp(t,0,1))
}
