import { separateTracks } from './cycleways.js'
import { isPaseo, plataformaPeatonal } from './paseo.js'
import { aceraCentro } from './ejes-centro.js'
import { Grid, along, angle, bounds, clamp, distance, heading, intersection, len2, nearest, offset, outsideBox } from './math.js'
import { streetKey } from './geo.js'

const minLeg=.05

export class Queue {
  constructor() { this.heap=[] }
  add(item, priority) {
    const heap=this.heap
    let i=heap.length
    while (i) {
      const parent=(i-1)>>1
      if (heap[parent].priority<=priority) break
      heap[i]=heap[parent]
      i=parent
    }
    heap[i]={item,priority}
  }
  pop() {
    const heap=this.heap, result=heap[0], end=heap.pop()
    if (heap.length) {
      let i=0
      while (i*2+1<heap.length) {
        let j=i*2+1
        if (j+1<heap.length && heap[j+1].priority<heap[j].priority) j++
        if (end.priority<=heap[j].priority) break
        heap[i]=heap[j]
        i=j
      }
      heap[i]=end
    }
    return result?.item
  }
}

// OSM ways already share nodes. The schematic map and vector tiles may use uncut lines.
function* splitWays(roads, split) {
  const list=[], grid=new Grid(45)
  for (const road of roads) {
    for (let i=1; i<road.points.length; ++i) {
      const a=road.points[i-1], b=road.points[i]
      // Even an 11 cm shared connector can join two long cycleways.
      if (distance(a,b)<.08) continue
      if(!split){yield {a,b,road};continue}
      const seg={a,b,road,ts:[0,1]}
      const box=bounds([a,b])
      for (const other of grid.rect(box.x0,box.z0,box.x1,box.z1)) {
        if (other.road.layer!==road.layer) continue
        const hit=intersection(a,b,other.a,other.b)
        if (hit) {
          if (hit[0]>0 && hit[0]<1) seg.ts.push(hit[0])
          if (hit[1]>0 && hit[1]<1) other.ts.push(hit[1])
        }
      }
      grid.insert(seg,box)
      list.push(seg)
      // Antes de emitir el primer tramo hay que conocer sus cruces
      // también con las últimas calles del plano aproximado.
      if(list.length%384===0)yield
    }
  }
  yield* list
}
export function allowed(edge,drive) {
  return drive ? !edge.road.foot : !/^motorway/.test(edge.road.hw)
}
export function laneCount(road){
  return Math.max(1,Math.min(road.lanes,Math.round(road.width/2.95)))
}
export function drivingLane(road,outer=false) {
  const n=laneCount(road),span=road.width/n
  if(n<2)return 0
  if(road.oneway)return (outer?1:-1)*span*(n-1)/2
  return span*(outer?(n-1)/2:n%2?1:.5)
}
export function signalPhase(e,n) {
  const axis=n.axis||e
  const same=Math.abs(e.dx*axis.dx+e.dz*axis.dz)>.7
  return ((n.phase??n.id)+(same?0:8))%16
}
export function signalColor(time,phase) {
  const t=(time+phase)%16
  return t<8 || t>=15.6?'red':t<14?'green':'amber'
}

export class Network {
  constructor(map) {
    if(map)for(const _ of this.prepare(map)){}
  }
  *prepare(map,survey=false){
    this.grid=new Grid(40)
    this.edges=[]
    this.nodes=[]
    this.names=new Map()
    this.imported=map.source==='osm'
    this.components=new Map()
    const keys=new Map(), seen=new Set()
    const precision=map.source==='tiles'?2:10
    const nodeFor = p=>{
      const key=Math.round(p[0]*precision)+Math.round(p[1]*precision)*1000000
      let node=keys.get(key)
      if (!node) {
        node={p,id:this.nodes.length,edges:[],radius:0}
        keys.set(key,node)
        this.nodes.push(node)
      }
      return node
    }
    const split=map.source!=='osm'
    const entire=[0,1]
    let progress=0
    for (const segment of splitWays(map.roads,split)) {
      if(!segment){yield;continue}
      const {a,b,ts=entire,road}=segment
      if(++progress%768===0)yield
      if(ts.length>2)ts.sort((x,y)=>x-y)
      let from=nodeFor(a)
      for (let i=1; i<ts.length; ++i) {
        const to=nodeFor(ts[i]===1?b:along(a,b,ts[i]))
        const len=distance(from.p,to.p)
        if (len<0.08) continue
        const signature=Math.min(from.id,to.id)*1000000 + Math.max(from.id,to.id)
        if (!seen.has(signature)) {
          seen.add(signature)
          const edge={id:this.edges.length,a:from.p,b:to.p,from,to,road,len,
            yaw:heading(from.p,to.p),dx:(to.p[0]-from.p[0])/len,dz:(to.p[1]-from.p[1])/len}
          this.edges.push(edge)
          for (const n of [from,to]) {
            n.edges.push(edge)
            n.radius=Math.max(n.radius,road.width*0.5)
          }
          if(survey || map.source==='local')aceraCentro(edge,survey)
          if(edge.anden || edge.plataforma || isPaseo(road))plataformaPeatonal(edge,map.source==='local')
          // Incluir el bisel exterior incluso en las aceras de más de
          // seis metros, para pisarlas a la misma altura a ambos lados
          // del límite de una celda.
          const margen=edge.pavement?Math.max(6,Math.max(...edge.pavement)+.5):6
          const alcance=edge.plataforma?edge.plataforma+2:edge.anden?edge.anden+.5:road.width/2+margen
          this.grid.insert(edge,bounds([from.p,to.p]),alcance)
          if (road.name) {
            let item=this.names.get(road.name)
            if (!item) {
              item={name:road.name,search:streetKey(road.name),len:0,edges:[]}
              this.names.set(road.name,item)
            }
            item.edges.push(edge)
            item.len+=len
          }
        }
        from=to
      }
    }
    yield
    yield* separateTracks(this,map.trackControls,map.cornerClearance)
    yield
    for (const item of this.names.values()) {
      if(++progress%256===0)yield
      // A street can be split into many unrelated ways. Choose a real segment close to its centre.
      let x=0,z=0
      for (const e of item.edges) {
        x+=(e.a[0]+e.b[0])*e.len*.5
        z+=(e.a[1]+e.b[1])*e.len*.5
      }
      x/=item.len; z/=item.len
      let best=Infinity
      for (const e of item.edges) {
        const p=along(e.a,e.b,.5), d=len2(p[0]-x,p[1]-z)
        if (d<best) { best=d; item.p=p; item.edge=e }
      }
    }
    this.streets=[...this.names.values()].sort((a,b)=>b.len-a.len)
    yield
    const automatic=!this.imported || !map.crossings?.length
    for (const n of this.nodes) {
      if(n.id%2048===0)yield
      // Un único recorrido por cruce. A igualdad de ancho manda la
      // primera calzada, como en la ordenación estable de las vías.
      let first,axis,count=0,junction=false,roundabout=false,major=false
      for(const e of n.edges){
        if(e.road.foot)continue
        if(!count)first=e
        else if(count>=2 || first.road.name!==e.road.name && Math.abs(first.dx*e.dx+first.dz*e.dz)<.8)junction=true
        if(!axis || e.road.width>axis.road.width)axis=e
        if(e.road.roundabout)roundabout=true
        if(e.road.major)major=true
        count++
      }
      n.junction=junction
      n.axis=axis
      n.roundabout=roundabout
      n.signal=junction && !roundabout && automatic && major
    }
    yield
    const crossings=map.crossings||[]
    for(let i=0;i<crossings.length;i+=256){
      this.assignCrossings(crossings.slice(i,i+256))
      yield
    }
    // A divided avenue can have two nodes at a single signalised junction.
    // Use one signal cycle across the central reservation.
    for(const e of this.edges){
      if(e.id%4096===0)yield
      const a=e.from
      let b=e.to,span=e.len,link=e
      if(span>27 || !a.signal || e.road.foot || !e.road.name)continue
      // Intermediate waypoints may be inside the box junction itself.
      while(!b.signal && !b.junction && b.edges.length===2 && span<27){
        const next=b.edges.find(q=>q!==link && q.road.name===e.road.name)
        if(!next)break
        span+=next.len
        link=next
        b=b===next.from?next.to:next.from
      }
      if(!b.signal || a===b || span>27)continue
      const oneWay=n=>n.edges.find(q=>q.road.oneway && q.road.major && q.road.name!==e.road.name)
      const u=oneWay(a),v=oneWay(b)
      if(!u || !v || !u.road.name || u.road.name!==v.road.name || u.dx*v.dx+u.dz*v.dz>-.84)continue
      a.phase=b.phase=Math.min(a.phase??a.id,b.phase??b.id)
      a.axis=u;b.axis=v
    }
  }
  // La vía puede pertenecer aún al mapa que se guarda o se vuelve a abrir.
  // Sus tramos comparten una sola copia con el pavimento de este escenario.
  enlosar(road,enrasada=false){
    if(road.enlosado && (!enrasada || road.enrasada))return
    const copia={...road,enlosado:true}
    if(enrasada)copia.enrasada=true
    for(const e of this.names.get(road.name)?.edges||this.edges)if(e.road===road)e.road=copia
  }
  assignCrossings(crossings){
    for (const [x,z,signal] of crossings){
      const p=this.nearest(x,z,{drive:true,radius:7})
      if(!p)continue
      const e=p.e, d=p.t*e.len
      const node=p.t<.5?e.from:e.to
      if(signal){
        if(Math.min(d,e.len-d)<15)node.signal=true
        else (e.midSignals??=[]).push(d)
      }
      if(!node.junction || Math.min(d,e.len-d)>node.radius+1) {
        const marks=e.crossings??=[]
        if(!marks.some(t=>Math.abs(t-d)<3.7))marks.push(d)
      }
    }
  }
  nearest(x,z,{drive=false,walk=false,named=false,radius=300,filter=null}={}) {
    let best=null, limit=radius
    const sample={}
    const check = list=>{
      for (const e of list) {
        if ((drive && e.road.foot) || (walk && !allowed(e,false)) || (named && !e.road.name) || (filter && !filter(e))) continue
        // Tras el filtro, descartar sólo los tramos que quedan
        // enteros fuera del cuadrado de búsqueda.
        const {a,b}=e,r=limit+1e-8
        if(outsideBox(a,b,x-r,z-r,x+r,z+r))continue
        const p=nearest(x,z,a,b,sample)
        if (p.d<limit) {
          best={x:p.x,z:p.z,t:p.t,d:p.d,e}
          limit=p.d
        }
      }
    }
    check(this.grid.cell(x,z))
    for (let r=8; r<Math.min(limit, radius); r*=3) check(this.grid.near(x,z,Math.min(radius,r*3)))
    return best
  }
  surface(x,z,margin=0,drive=false) {
    let best=null,limit=margin
    for (const e of this.grid.cell(x,z)) {
      if (drive && e.road.foot) continue
      // Comparar con el borde de cada vía, incluso si ya estamos
      // dentro de otra. Una calzada más ancha puede ganar desde más lejos.
      const {a,b}=e,half=e.road.width/2,r=half+limit+1e-8
      if(outsideBox(a,b,x-r,z-r,x+r,z+r))continue
      const p=nearest(x,z,a,b),delta=p.d-half
      if(delta<limit){
        best={x:p.x,z:p.z,t:p.t,d:p.d,delta,e}
        limit=delta
      }
    }
    return best
  }
  spawn(x,z,drive=true,preferred=null) {
    const choice=preferred && this.nearest(x,z,{drive,radius:180,filter:e=>preferred(e.road) && e.len>3})
    const t=choice || this.nearest(x,z,{drive,walk:!drive,radius:600,filter:e=>!e.road.private && e.len>3}) ||
      this.nearest(x,z,{drive,radius:2000})
    if (!t) return null
    const {e}=t
    const flip=!e.road.oneway && e.dz>0
    const yaw=e.yaw+(flip?Math.PI:0)
    const lane=drive ? drivingLane(e.road) : 0
    const pos=offset([t.x,t.z],lane,0,yaw)
    return {x:pos[0],z:pos[1],yaw,e}
  }
  route(start,end,drive,bike=false) {
    const from=this.nearest(...start,{drive,walk:!drive,radius:500})
    const to=this.nearest(...end,{drive,walk:!drive,radius:500})
    if (!from || !to) return null
    const exact=this.path(from,to,drive,bike)
    if(exact || !this.imported || this.edges.length<350)return exact
    // Footways inside courtyards, isolated parking aisles and short service
    // roads sometimes have no connection. Snap to the closest public network
    // only if an endpoint is in a separate component, never bypass one-way signs.
    const main=this.mainComponent(drive)
    if(main[from.e.id] && main[to.e.id]){
      return drive?this.approachRoad(from,end,e=>main[e.id] && !e.road.private):null
    }
    const snap=(p,anchor)=>main[anchor.e.id]?anchor:this.nearest(...p,
      {drive,walk:!drive,radius:drive?110:52,filter:e=>main[e.id] && !e.road.private})
    const a=snap(start,from),b=snap(end,to)
    if(!a || !b)return null
    const route=this.path(a,b,drive,bike)
    if(route)route.approach=true
    return route
  }
  // A directed service lane may be connected geometrically yet have
  // no legal incoming turn. Try a public street by the destination and
  // mark the route as an approach without reversing one-way signs.
  approachRoad(start,end,filter){
    const choices=[]
    for(const e of this.grid.near(...end,112)){
      if(e.road.foot || e.road.roundabout || !filter(e))continue
      const t=nearest(...end,e.a,e.b)
      if(t.d<=110)choices.push({...t,e})
    }
    choices.sort((a,b)=>a.d-b.d)
    for(const anchor of choices.slice(0,20)){
      const route=this.path(start,anchor,true)
      if(route?.total>0){
        route.approach=true
        return route
      }
    }
    return null
  }
  mainComponent(drive){
    if(!this.components.has(drive))for(const _ of this.prepareComponent(drive)){}
    return this.components.get(drive)
  }
  // Elegir por metros de calle. En caso de empate se conserva la
  // primera red. El GPS sólo puede consultar el resultado completo.
  *prepareComponent(drive){
    const {edges,components}=this
    if(components.has(drive))return components.get(drive)
    const seen=new Uint8Array(edges.length),visited=new Uint8Array(this.nodes.length)
    // La cola guarda los tramos de cada red seguidos. Así basta recordar
    // el intervalo ganador. Cada cruce y cada acceso se examinan una vez.
    const queue=new Uint32Array(edges.length)
    let first=0,last=0,length=0,tail=0
    for(let i=0;i<edges.length;i++){
      if(i && i%12288===0)yield
      if(seen[i])continue
      const e=edges[i]
      seen[i]=1
      if(!allowed(e,drive))continue
      const start=tail
      queue[tail++]=e.id
      let total=e.len
      for(let j=start;j<tail;j++){
        if(j && j%2048===0)yield
        const part=edges[queue[j]]
        for(let lado=0;lado<2;lado++){
          const n=lado?part.to:part.from
          if(visited[n.id])continue
          visited[n.id]=1
          for(const q of n.edges){
            if(seen[q.id])continue
            seen[q.id]=1
            if(!allowed(q,drive))continue
            queue[tail++]=q.id
            total+=q.len
          }
        }
      }
      if(total>length){first=start;last=tail;length=total}
    }
    seen.fill(0)
    for(let i=first;i<last;i++)seen[queue[i]]=1
    // Otra consulta pudo terminar mientras se cedía el hilo.
    if(!components.has(drive))components.set(drive,seen)
    return components.get(drive)
  }
  path(from,to,drive,bike=false) {
    const a=from.e,b=to.e
    // Tras guardar al centímetro el coche puede quedar unos milímetros
    // pasado el destino. Un tramo que makeRoute omitiría tampoco debe
    // obligar a dar la vuelta a la manzana en una calle de sentido único.
    if(a===b && from.reverse==null && Math.abs(from.t-to.t)*a.len<=minLeg)
      return makeRoute([[from.x,from.z]],drive,[])
    if (a===b && (!drive || !a.road.oneway || to.t>=from.t) && (from.reverse==null || from.reverse===(to.t<from.t)))
      return makeRoute([[from.x,from.z],[to.x,to.z]],drive,[a])
    const cost=new Float64Array(this.nodes.length).fill(Infinity)
    const prev=new Int32Array(this.nodes.length).fill(-1)
    const byEdge=new Int32Array(this.nodes.length)
    const q=new Queue()
    const add=(node,d,parent,edge=a)=>{
      if (d>=cost[node.id]) return
      cost[node.id]=d
      prev[node.id]=parent
      byEdge[node.id]=edge.id
      q.add(node,d+len2(node.p[0]-to.x,node.p[1]-to.z))
    }
    if ((!drive || !a.road.oneway) && from.reverse!==false) add(a.from,a.len*from.t,-1)
    if(from.reverse!==true)add(a.to,a.len*(1-from.t),-1)
    const closed=new Uint8Array(this.nodes.length)
    let n
    while ((n=q.pop())) {
      if (closed[n.id]) continue
      closed[n.id]=1
      if (n===b.from || (n===b.to && (!drive || !b.road.oneway))) {
        const path=[[to.x,to.z]],edges=[b]
        for (let i=n.id; i>=0; i=prev[i]) {
          path.push(this.nodes[i].p)
          edges.push(this.edges[byEdge[i]])
        }
        path.push([from.x,from.z])
        return makeRoute(path.reverse(),drive,edges.reverse())
      }
      for (const e of n.edges) {
        if (!allowed(e,drive) || (drive && e.road.oneway && n===e.to)) continue
        const next=e.from===n?e.to:e.from
        const factor=e.road.private?9:drive?(e.road.major?1:1.13):
          bike?(e.road.hw==='cycleway' || e.road.cycle?1:e.road.hw==='steps'?25:
            /^trunk/.test(e.road.hw)?16:e.road.major?2.16:e.road.foot?1.77:1.46):
          e.road.foot?1:1.05
        add(next,cost[n.id]+e.len*factor,n.id,e)
      }
    }
    return null
  }
}

// Count legal exits along the arc, even if OSM split it into several
// ways. A dual carriageway has an entry mouth and one usable exit. Retain
// the instruction until the driver reaches the latter.
function roundTurn(i,points,edges,lengths){
  let j=i
  while(edges[j]?.road.roundabout)j++
  if(j===edges.length)return null
  let exit=1
  for(let k=i+1;k<j;k++){
    const e=edges[k-1],p=points[k]
    const v=e.to && distance(e.to.p,p)<.08?e.to:e.from
    if(v?.edges.some(a=>!a.road.roundabout && !a.road.private && !a.road.parking &&
        !a.road.foot && (!a.road.oneway || a.from===v)))exit++
  }
  const inHeading=heading(points[i-1],points[i]),outHeading=heading(points[j],points[j+1])
  return {at:lengths[j],entry:lengths[i],index:j,exit,name:edges[j].road.name,
    angle:angle(outHeading-inHeading)}
}

export function makeRoute(pts,drive,links) {
  const points=[pts[0]],lengths=[0],edges=[],turns=[]
  for (let i=1;i<pts.length;i++) {
    const p=pts[i]
    const d=distance(points.at(-1),p)
    if (d>minLeg) {
      edges.push(links[i-1])
      points.push(p)
      lengths.push(lengths.at(-1)+d)
    }
  }
  // A pie, dos giros opuestos separados por una acera corta marcan la
  // entrada y la salida de un paso de peatones. Conservar ambos avisos.
  const approach=drive?7:2
  let entry
  for(let i=1;i<points.length-1;i++){
    const before=edges[i-1].road,after=edges[i].road
    if(drive && !before.roundabout && after.roundabout){
      const marker=roundTurn(i,points,edges,lengths)
      if(!marker)break
      turns.push(marker)
      i=marker.index
      continue
    }
    let left=i-1,right=i+1
    if(before!==after) {
      while (left>0 && lengths[i]-lengths[left]<approach && edges[left-1].road.name===before.name)left--
      while (right<points.length-1 && lengths[right]-lengths[i]<approach && edges[right].road.name===after.name)right++
    }
    const from=heading(points[left],points[i]),to=heading(points[i],points[right])
    const turn=angle(to-from)
    if(Math.abs(turn)<(before===after || !!before.name && before.name===after.name?1.18:.57))continue
    const previous=turns.at(-1)
    if(previous && !previous.exit && lengths[i]-previous.at<5 && Math.sign(previous.angle)===Math.sign(turn)){
      // Si el tramo es muy corto, la primera indicación ya abarca parte
      // de la segunda. Medir el giro desde la entrada hasta la salida.
      if(drive)previous.angle=clamp(previous.angle+turn,-Math.PI,Math.PI)
      else{
        const bend=angle(to-entry)
        previous.angle=Math.sign(bend)===Math.sign(turn)?bend:Math.sign(turn)*Math.PI
      }
      previous.name=after.name||previous.name
      continue
    }
    entry=from
    turns.push({at:lengths[i],angle:turn,name:after.name,index:i})
  }
  return {points,lengths,turns,edges,drive,total:lengths.at(-1),cursor:0,progress:0}
}
export function routeProgress(route,x,z) {
  const {points,lengths}=route
  let best=Infinity, left=route.total,offset=0
  const cursor=route.cursor
  for (let i=Math.max(0,cursor-2); i<Math.min(points.length-1,cursor+30); ++i) {
    if(i>cursor && lengths[i]-route.progress>Math.max(70,best*1.1) && best<Infinity)break
    const t=nearest(x,z,points[i],points[i+1])
    if (t.d<best-.001 || t.d<.005 && i===cursor) {
      best=t.d
      route.cursor=i
      offset=lengths[i]+t.t*(lengths[i+1]-lengths[i])
      left=route.total-offset
    }
  }
  route.progress=offset
  if (points.length===1) best=len2(points[0][0]-x,points[0][1]-z)
  return {left:left+best,off:best}
}
export function nextTurn(route){
  if(!route)return null
  const turn=route.turns.find(t=>t.at-route.progress>.7)
  if(!turn)return null
  if(turn.exit){
    const inbound=turn.entry-route.progress
    return {at:turn.at,distance:inbound>1?inbound:turn.at-route.progress,angle:turn.angle,
      action:(inbound>1?'Rotonda · ':'Toma la ')+turn.exit+'.ª salida',name:turn.name,exit:turn.exit}
  }
  return {at:turn.at,distance:turn.at-route.progress,angle:turn.angle,name:turn.name,
    action:Math.abs(turn.angle)>2.47?'Cambia de sentido':turn.angle>0?'Gira a la derecha':'Gira a la izquierda'}
}
