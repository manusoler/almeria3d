import { nivelHoya } from './hoya-plan.js'
import { villaGrade } from './villa-plan.js'
import { bounds, clamp, distance, len2, mix, smooth, Grid } from './math.js'
import { flatSportsSurface, ovalOnMap } from './sports-plan.js'
import { rampGround } from './fortress-plan.js'
import { lakeCollision,pond } from './lago-plan.js'
import { Channel } from './channel.js'
import { EXTENT } from './geo.js'
import { coastZ, quays, shore } from './almeria.js'
import { validHeights, heightAt } from './elevation.js'
import { coastalWeight, PromenadeLevel } from './carmen-plan.js'
import { shoreline, shorePoint } from './coast.js'
import { sobreCable } from './cable-plan.js'

export const SURFACE = {town:0, sea:1, park:2, sand:3, plaza:4, water:5, pitch:6, rock:7, quay:8, parking:9, fields:10, river:11}
const [WEST, NORTH, EAST, SOUTH] = EXTENT
const STEP = 3
const W = Math.ceil((EAST-WEST)/STEP), H = Math.ceil((SOUTH-NORTH)/STEP)

// Durante la carga basta saber qué cuadrados de 48 m han recibido agua.
// Los solapes posteriores pueden secarlos. La decisión final siempre se
// toma en la cuadrícula de 3 m, con el ancho y la posición de cada calle.
const LADO=16,COLUMNAS=Math.ceil(W/LADO),FILAS=Math.ceil(H/LADO)
function tocaAgua(agua,a,b,radio){
  // Una celda extra cubre el redondeo de los extremos de la interpolación.
  const paso=STEP*LADO,borde=(radio+1)*STEP
  const x0=Math.max(0,Math.floor((Math.min(a[0],b[0])-WEST-borde)/paso))
  const x1=Math.min(COLUMNAS-1,Math.floor((Math.max(a[0],b[0])-WEST+borde)/paso))
  const z0=Math.max(0,Math.floor((Math.min(a[1],b[1])-NORTH-borde)/paso))
  const z1=Math.min(FILAS-1,Math.floor((Math.max(a[1],b[1])-NORTH+borde)/paso))
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(agua[z*COLUMNAS+x])return true
  return false
}

export function coastPolygon(lines) {
  // Coastline ways in OSM face east on this shore, keeping land on the left.
  const key=p=>Math.round(p[0]*10)+','+Math.round(p[1]*10)
  const starts=new Map(), ends=new Map()
  for (const l of lines) {
    starts.set(key(l[0]),l)
    ends.set(key(l.at(-1)),l)
  }
  let longest=[], span=0
  for (const l of lines) {
    if (ends.has(key(l[0]))) continue
    const used=new Set()
    let current=l
    const chain=[]
    while (current && !used.has(current)) {
      used.add(current)
      for (let i=chain.length?1:0; i<current.length; i++) chain.push(current[i])
      current=starts.get(key(current.at(-1)))
    }
    const width=chain.at(-1)[0]-chain[0][0]
    if (width>span) { span=width; longest=chain }
  }
  let points=shore
  if (span>6400 && longest[0][0]<-1000 && longest.at(-1)[0]>3800) {
    points=shore.filter(p=>p[0]<longest[0][0]).concat(longest,shore.filter(p=>p[0]>longest.at(-1)[0]))
  }
  return {points:[...points,[EAST+5000,SOUTH+5000],[WEST-5000,SOUTH+5000]],coarse:points===shore}
}

export class Terrain {
  constructor(map,survey=false) {
    if(map)for(const _ of this.build(map,survey)){}
  }
  // Staged construction: the loader yields between painting passes.
  *build(map,survey=false) {
    this.basements=[]
    this.decks=new Grid(36)
    this.solados=new Grid(36)
    this.heights=validHeights(map.heights)?map.heights:null
    this.coast=coastPolygon(map.coast)
    this.front=survey && this.heights?.mdt?new PromenadeLevel(this.heights):null
    this.channel=new Channel(map.river,survey)
    this.grid=new Uint8Array(W*H)
    this.pads=new Grid(83)
    const agua=map.source==='local'?null:new Uint8Array(COLUMNAS*FILAS)
    this.paint(this.coast.points,SURFACE.sea,agua)
    if (this.coast.coarse) for (const q of quays) this.paint(q,SURFACE.quay)
    this.ramblasGredos=[]
    let painted=0
    for (const a of map.areas) {
      // El extracto clasifica como agua los dos tramos de rambla a
      // ambos lados de Sierra de Gredos. El PNOA muestra el lecho seco.
      // Conservar los contornos originales para el mapa y las barandas.
      const {kind,points}=a
      const rambla=survey && kind==='water' && (
        points.length===15 && distance(points[0],[863.87,-1732.85])<.1 ||
        points.length===22 && distance(points[0],[847.44,-1423.01])<.1)
      if(rambla)this.ramblasGredos.push(a)
      this.paint(points,rambla?SURFACE.river:SURFACE[kind] || 0,agua)
      if(++painted%256===0)yield
    }
    for(const p of this.channel.outlines)this.paint(p,SURFACE.river)
    // Los modelos pueden añadir zonas pavimentadas después de leer el plano.
    // Guardamos sus límites en el mismo orden sin modificar la cartografía.
    this.parcelas=[]
    // Keep imported ways at the shoreline on solid ground, even if a coast extract is incomplete.
    yield
    if(agua){
      const grid=this.grid
      let count=0
      for (const r of map.roads) {
        if(++count%512===0)yield
        if(survey && sobreCable(r))continue
        const radius=Math.ceil((r.width*.5+2)/STEP)
        for (let i=1;i<r.points.length;i++) {
          const a=r.points[i-1], b=r.points[i]
          if(!tocaAgua(agua,a,b,radius))continue
          const n=Math.ceil(distance(a,b)/STEP)
          if(!n)continue
          for (let j=0;j<=n;j++) {
            const x=Math.floor((mix(a[0],b[0],j/n)-WEST)/STEP), z=Math.floor((mix(a[1],b[1],j/n)-NORTH)/STEP)
            const x0=Math.max(0,x-radius),x1=Math.min(W-1,x+radius)
            for(let v=Math.max(0,z-radius),fin=Math.min(H-1,z+radius);v<=fin;v++){
              for(let k=v*W+x0,final=v*W+x1;k<=final;k++){
                if(grid[k]===SURFACE.sea)grid[k]=SURFACE.quay
                else if(grid[k]===SURFACE.water)grid[k]=SURFACE.town
              }
            }
          }
        }
      }
    }
    this.pitchHeight=this.base(2545,-4)
    if(this.front){
      // The ground outside Tribuna is several metres above the touchline.
      // Keep that difference within the access tunnels, leaving the plaza
      // almost level with the turnstiles instead of making it a steep bank.
      const grade=(this.base(2410,-4)+this.base(2545,155)+this.base(2679,0)+this.base(2545,-153))/4
      this.concourse=clamp(grade-this.pitchHeight,0,4.35)
    }
    this.annex=ovalOnMap(map)
    this.annex.y=this.base(this.annex.x,this.annex.z)
    this.arena=survey?{x:206.95,z:-761.909,a:-.31,r:36.28}:{x:95,z:-716,a:0,r:44.75}
    this.arenaHeight=this.base(this.arena.x,this.arena.z)
    yield
    this.shore=shoreline(this)
  }
  // Level the enclosed play area and feather the rise into the surrounding
  // pavement. Road meshes, the character and the camera use the same height.
  platform(x,z,halfW,halfD,yaw,margin=9,level=null,grade=null,pads=this.pads){
    const y=level??this.base(x,z),c=Math.cos(yaw),s=Math.sin(yaw)
    const w=halfW*Math.abs(c)+halfD*Math.abs(s)+margin
    const d=halfD*Math.abs(c)+halfW*Math.abs(s)+margin
    pads.insert({x,y,z,halfW,halfD,c,s,margin,grade},{x0:x-w,x1:x+w,z0:z-d,z1:z+d})
    return y
  }
  // En las cajas de escalera entre dos calles a distinta altura, el
  // terraplén de la calzada superior no debe tapar las huellas. Se ajustan
  // al final y solo en el hueco peatonal, sin renivelar los ejes de tráfico.
  cajaEscalera(x,z,w,d,a,perfil){
    this.rebajes??=new Grid(36)
    this.platform(x,z,w/2,d/2,a,1.359,0,perfil,this.rebajes)
    this.solado(x,z,w,d,a)
  }
  // Suelo de un recinto dibujado aparte. El terreno se hunde un poco más
  // debajo para no asomar entre los puntos de ambas mallas.
  solado(x,z,width,depth,a){
    const c=Math.cos(a),s=Math.sin(a),w=width*.5,d=depth*.5
    const du=w*Math.abs(c)+d*Math.abs(s),dv=w*Math.abs(s)+d*Math.abs(c)
    this.solados.insert({x,z,c,s,w,d},{x0:x-du,z0:z-dv,x1:x+du,z1:z+dv})
  }
  bajoSolado(x,z){
    for(const p of this.solados.cell(x,z)){
      const u=x-p.x,v=z-p.z
      if(Math.abs(u*p.c+v*p.s)<p.w && Math.abs(v*p.c-u*p.s)<p.d)return true
    }
    return false
  }
  cubierto(x,z,r){
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if((i||j) && !this.bajoSolado(x+i*r,z+j*r))return false
    return true
  }
  paint(points,value,agua) {
    if (points.length<3) return
    this.parcelas?.push({points,type:value})
    const {z0,z1}=bounds(points)
    const start=Math.max(0,Math.floor((z0-NORTH)/STEP)),end=Math.min(H-1,Math.ceil((z1-NORTH)/STEP))
    if(!(start<=end))return
    const humedo=agua && (value===SURFACE.water || value===SURFACE.sea)
    // Casi todas las filas cruzan dos lados. Reservar la pareja y
    // ordenar sólo cuando el contorno entra y sale más de una vez.
    const rows=new Array(end+1-start)
    for (let i=0,j=points.length-1;i<points.length;j=i++) {
      const [x,z]=points[j], [u,v]=points[i]
      const lo=Math.max(start,Math.ceil((Math.min(z,v)-NORTH)/STEP-.5))
      const hi=Math.min(end+1,Math.ceil((Math.max(z,v)-NORTH)/STEP-.5))
      for (let row=lo;row<hi;row++) {
        const t=(NORTH+(row+.5)*STEP-z)/(v-z)
        const col=clamp(Math.round((mix(x,u,t)-WEST)/STEP),0,W)
        const p=row-start,fila=rows[p]
        if(!fila)rows[p]=[col,-1]
        else if(fila[1]===-1)fila[1]=col
        else fila.push(col)
      }
    }
    for (let j=0;j<rows.length;j++) {
      if(!rows[j] || rows[j][1]===-1)continue
      const cols=rows[j], k=(j+start)*W
      if(cols.length>2)cols.sort((a,b)=>a-b)
      for(let i=0;i<cols.length-1;i+=2){
        const x=cols[i],u=cols[i+1]
        const a=Math.min(x,u),b=Math.max(x,u)
        this.grid.fill(value,k+a,k+b)
        if(humedo){
          const m=Math.floor((j+start)/LADO)*COLUMNAS
          agua.fill(1,m+Math.floor(a/LADO),m+Math.ceil(b/LADO))
        }
      }
    }
  }
  type(x,z) {
    if (x<WEST || z<NORTH || x>=EAST || z>=SOUTH) return z>coastZ(x)?SURFACE.sea:SURFACE.rock
    return this.grid[Math.floor((x-WEST)/STEP)+Math.floor((z-NORTH)/STEP)*W]
  }
  water(x,z) {
    if(this.lagoon && x>2973 && x<3061 && z>1425 && z<1554)return lakeCollision(x,z)
    const s=this.type(x,z)
    return s===SURFACE.sea || s===SURFACE.water
  }
  // Aproximación de la vega del Andarax y las lomas de La Chanca.
  approximate(x,z) {
    const inland=Math.max(0,593-z)
    let h=1.42+inland*(.015+.009*smooth(1800,3900,inland))*(1-.79*smooth(350,3650,x))
    h+=Math.max(0,1610-z)*.002*smooth(390,1610,x)
    if (x < 100 && z < 640) {
      const rise=(cx,cz,rx,rz)=>1-smooth(.25,1.08,len2((x-cx)/rx,(z-cz)/rz))
      h+=rise(-681,-88,281,157)*38 + rise(-779,-136,168,120)*14
      h+=rise(-410,-301,236,190)*35
      h+=rise(-1280,-930,1180,1110)*(84 + Math.cos(x*.018+z*.01)*13 + Math.sin(x*.026-z*.005)*8)
      h+=rise(-2082,-208,854,825)*116
    }
    if (x<-1850) h+=smooth(-1810,-2830,x)*(1-smooth(500,1290,z))*(58+18*Math.sin(x*.015+z*.003))
    if (x<-2350 && z>870) h+=25*(1-smooth(41,168,len2(x+2515,z-1282)))
    return h
  }
  // Gameplay, lane vertices, collision and the chase camera all sample the same profile.
  base(x,z) {
    // Con el modelo de terreno solo interesa la parte de la aproximación
    // que queda por debajo de 1,53 m. Al norte de z=550 hasta su mínimo
    // (1,42 + 43 × 0,015 × 0,21) supera ya ese límite.
    let h=this.heights?.mdt && z<=550?1.53:this.approximate(x,z)
    if(this.heights?.mdt){
      // Use bare ground directly in town. Ease the last few metres onto
      // the beach to avoid a cliff at the edge of a sampled coastal cell.
      const mapped=heightAt(this.heights,x,z)
      const seaside=this.front?coastalWeight(x,z):0
      h=mix(Math.min(h,1.53),Math.max(.7,mapped),Math.max(seaside,smooth(2,31,coastZ(x)-z)))
      if(seaside)h=this.front.height(x,z,h)
    }else if(this.heights){
      // Satellite data can include roofs and trees. Average the urban signal
      // and anchor the waterfront, pier deck and landmark slopes to their local profiles.
      const mountains=Math.max(smooth(1710,3350,-x),smooth(1700,3770,-z))
      const mapped=heightAt(this.heights,x,z)
      const weight=smooth(14,330,coastZ(x)-z)
      const slope=Math.min(1,smooth(0,1750,Math.abs(x+590)+Math.abs(z+90)))
      const avg=mapped*.4+.15*(heightAt(this.heights,x-45,z)+heightAt(this.heights,x+45,z)+
        heightAt(this.heights,x,z+45)+heightAt(this.heights,x,z-45))
      const urban=h+clamp(avg-h,-11,11)*.54*slope
      h=mix(h,mix(urban,Math.max(1,mapped),mountains),weight)
    }
    // The top of the fort, tower and lantern is about 77 m above sea level.
    if(x<-2350 && z>1100)h=mix(64.93,h,smooth(32,144,len2(x+2515,z-1282)))
    if(this.concourse){
      if(x>2406 && x<2684 && z>-191 && z<183){
        const dx=x-2545,dz=z+4
        const u=(dx*.998488+dz*.054972)/91,v=(dz*.998488-dx*.054972)/124
        const radial=len2(u,v)
        // Keep the banks at the ends of the rectangular pitch at field
        // level. The four central tunnels still run up the same grade.
        const level=mix(Math.sqrt(Math.sqrt(u**4+v**4)),radial,smooth(.796,.999,radial))
        const height=this.pitchHeight+this.concourse*smooth(.657,.985,level)
        h=mix(height,h,smooth(1.075,1.466,radial))
      }
    }else if(x>2410 && x<2680 && z>-150 && z<142 && this.pitchHeight!=null){
      h=mix(this.pitchHeight,h,smooth(.97,1.34,len2((x-2545)/99,(z+4)/108)))
    }
    const q=this.annex
    if(q?.y!=null && Math.abs(x-q.x)<136 && Math.abs(z-q.z)<136){
      h=mix(q.y,h,smooth(0,1.32,flatSportsSurface(q,x,z)))
    }
    const ring=this.arena
    if(ring && Math.abs(x-ring.x)<72 && Math.abs(z-ring.z)<72 && this.arenaHeight!=null){
      h=mix(this.arenaHeight,h,smooth(ring.r-.75,ring.r+26.25,len2(x-ring.x,z-ring.z)))
    }
    if(!this.heights?.mdt && x> -900 && x< -495 && z> -252 && z<58) {
      // The gardens and the upper courts are terraces cut into the hillside.
      // Transition to the city slope below the fortifications.
      const lower=len2((x+605)/77,(z+80)/76)
      const middle=len2((x+698)/87,(z+104)/88)
      h=mix(55.8-(x+610)*.063-(z+70)*.061,h,smooth(.55,1.07,lower))
      h=mix(67.6-(x+690)*.074-(z+100)*.022,h,smooth(.55,1.05,middle))
      h=mix(74.5,h,smooth(.5,1.05,len2((x+799)/76,(z+136)/79)))
    }
    if(x>2080 && x<5260)h=this.channel.lift(x,z,h)
    if(this.front && x>839 && x<941 && z>1151 && z<1256)h=villaGrade(x,z,h)
    if(this.ascent && x> -599 && x< -370 && z> -307 && z< -61)h=nivelHoya(x,z,h)
    if(this.ascent)h=rampGround(x,z,h)
    if(this.grades?.ready)h=this.grades.height(x,z,this.padAt(x,z,h))
    else{
      if(this.grades && (this.heights || x<115))h=this.grades.height(x,z,h)
      h=this.padAt(x,z,h)
    }
    return this.rebajes?this.padAt(x,z,h,this.rebajes):h
  }
  padAt(x,z,h,pads=this.pads){
    const list=pads.cells.get(pads.key(x,z))
    if(list)for(const p of list){
      const u=x-p.x,v=z-p.z
      const depth=v*p.c-u*p.s
      const d=Math.max(Math.abs(u*p.c+v*p.s)-p.halfW,Math.abs(depth)-p.halfD)
      if(d<p.margin)h=mix(p.y+(p.grade?p.grade(depth):0),h,smooth(0,p.margin,d))
    }
    return h
  }
  sandHeight(x,z){
    const high=this.base(x,z),weight=this.front?coastalWeight(x,z):0
    return mix(Math.min(high,.12+Math.max(0,coastZ(x)-z)*.021),high,weight)
  }
  // A timber deck levels the sand without raising the adjoining streets
  // or replacing the waterline in the beach profile.
  beachDeck(x,z,width,depth,a,y,margin){
    const c=Math.cos(a),s=Math.sin(a),w=width*.5,d=depth*.5
    const du=w*Math.abs(c)+d*Math.abs(s)+margin,dv=w*Math.abs(s)+d*Math.abs(c)+margin
    this.decks.insert({x,z,c,s,w,d,y,margin},{x0:x-du,z0:z-dv,x1:x+du,z1:z+dv})
  }
  height(x,z,substrate=false) {
    const h=this.surfaceLevel(x,z,substrate)
    if(z<1050 || x<644 || x>2420 || z>2610 || h<0 || !this.decks.cells.size)return h
    for(const d of this.decks.cell(x,z)){
      const u=x-d.x,v=z-d.z
      const r=Math.max(Math.abs(u*d.c+v*d.s)-d.w,Math.abs(v*d.c-u*d.s)-d.d)
      if(r<d.margin)return mix(d.y,h,smooth(.12,d.margin,r))
    }
    return h
  }
  surfaceLevel(x,z,substrate){
    if(substrate && this.lagoon && pond(x,z))return this.lagoon.level-1.42
    for(const b of this.basements){
      const u=x-b.x,v=z-b.z
      if(Math.abs(u*b.c+v*b.s)<b.w && Math.abs(v*b.c-u*b.s)<b.d)
        return substrate?b.y-3.23:b.y
    }
    const s=this.type(x,z)
    if(z>195 && this.shore.grid.cell(x,z).length) {
      const e=shorePoint(this.shore,x,z)
      if(e && e.distance<29){
        const q=e.distance,d=e.d
        if(e.style==='sand' && q<21){
          const low=Math.max(-.25,.126+d*.022)
          if(d<9)return low
          const high=s===SURFACE.sand?this.sandHeight(x,z):this.base(x,z)
          return mix(low,high,smooth(9,21,q))
        }
        if(e.style==='cliff' && s!==SURFACE.sea) {
          // Use Euclidean distance at the headland. A projection onto only one
          // of the adjacent normals would cut a seam at sharp bends.
          const rim=28-10*smooth(110,44,len2(x+2515,z-1282))
          return mix(.15,this.base(x,z),smooth(-1.6,rim,q))
        }
        if((e.style==='wall'||e.style==='breakwater') && q<8){
          if(s===SURFACE.sea)return -1.6
          if(!substrate)return 1.53-.017*d
          return mix(-.14,1.42,smooth(1,7.8,d))
        }
      }
    }
    if (s===SURFACE.sea) return -1.6
    if(x>2080 && x<5260 && this.channel.edge(x,z)<0)return this.channel.bed(x,z,this.base(x,z))
    if (s===SURFACE.water) return this.base(x,z)-.15
    if (s===SURFACE.sand) return this.sandHeight(x,z)
    if (s===SURFACE.quay) return Math.min(1.45,this.base(x,z))
    return this.base(x,z)
  }
  // Barycentric height on the two triangles of a high-detail terrain cell.
  // At cliff edges the analytic profile can differ by metres from the mesh.
  triangleHeight(x,z) {
    const u=Math.floor(x/STEP)*STEP,v=Math.floor(z/STEP)*STEP
    const tx=(x-u)/STEP,tz=(z-v)/STEP
    const b=this.height(u+STEP,v,true),d=this.height(u,v+STEP,true)
    if(tx+tz<=1)return this.height(u,v,true)*(1-tx-tz)+b*tx+d*tz
    return this.height(u+STEP,v+STEP,true)*(tx+tz-1)+b*(1-tz)+d*(1-tx)
  }
}
