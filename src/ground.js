import { clipBase, clipKerbs } from './kerb.js'
import { isletas } from './isletas.js'
import { cotaPista } from './channel.js'
import { trackHeight } from './cycleways.js'
import { isPaseo, losasPaseo } from './paseo.js'
import { losasReyes } from './losas-reyes.js'
import { losasTiendas } from './losas-tiendas.js'
import { bounds, clamp, distance, inside, len2, mix, normal, random, TAU, unit } from './math.js'
import { arenaCable } from './cable-plan.js'
import { M, Mesh, UP, tint } from './mesh.js'
import { SURFACE } from './terrain.js'
import { huellaHoya } from './hoya-plan.js'
import { bisel, outerKerb, sidewalk } from './aceras.js'
import { cyclePaint, approach, covers } from './pavement.js'
import { laneCount } from './network.js'
import { coastZ } from './almeria.js'
import { shorePoint } from './coast.js'
import { acabado, contornos, recortaSuelo, recortable } from './parterres.js'
import { heightAt } from './elevation.js'
import { EXTENT } from './geo.js'

const terrainStyles=[
  [0xbdb9ae,M.tile,6], [0xb1a78e,M.sand,8], [0x95ac66,M.grass,8], [0xf8d9a1,M.sand,6],
  [0xe8dfce,M.tile,4], [0x68abce,M.water,3], [0x699e6c,M.grass,6], [0xbd9879,M.rock,8], [0xc4bdb9,M.tile,7],
  [0xecebf1,M.road,8.5], [0xa29e65,M.crop,7], [0xbda991,M.dirt,6]
]
const LOMA=[0xbda893,M.dirt,6]
const hoyaStyles=terrainStyles.slice()
hoyaStyles[SURFACE.park]=[0xb3a577,M.grass,8]
const paratas=hoyaStyles.slice()
paratas[SURFACE.park]=[0xe0c7a6,M.dirt,5.27]

// El delta del Andarax se adentra en el mar más que el perfil aproximado.
// Una tesela centrada en el agua aún puede contener una parte de la playa
// o el extremo de un espigón. Se consulta el mismo índice que usa el oleaje.
function altaMar(land,x,z,size){
  if(x<=0 || land.type(x+size*.5,z+size*.5)!==SURFACE.sea || z<=coastZ(x)+300)return false
  if(land.type(x,z)!==SURFACE.sea || land.type(x+size,z)!==SURFACE.sea ||
    land.type(x,z+size)!==SURFACE.sea || land.type(x+size,z+size)!==SURFACE.sea)return false
  const {grid}=land.shore
  let costa=false
  grid.visit(x,z,x+size,z+size,key=>{if(grid.cells.has(key))costa=true})
  return !costa
}

// En El Bobar el mapa delimita la orilla pero parte de la arena carece
// de polígono propio. Cambia sólo el acabado del suelo sin clasificar.
// Las escolleras, las parcelas, el cauce y las cotas se conservan.
function arenaBobar(land,x,z){
  if(x<3290 || x>5600 || z<1430 || !land.shore.grid.cell(x,z).length)return
  const q=shorePoint(land.shore,x,z)
  if(q?.style!=='sand' || q.d<0 || q.distance>22 || land.channel.edge(x,z)<4)return
  const t=clamp((q.distance-13)*.116,0,1)
  return [[mix(217,189,t),mix(196,152,t),mix(166,121,t)],M.sand,6.41]
}

// El contorno de la cala cambia únicamente el acabado. Conserva la
// pendiente que se pisa, las demás parcelas y el camino del Club de Mar.
const cala={points:arenaCable,box:bounds(arenaCable),type:SURFACE.sand}
const juntoAlCable=terrainStyles.slice()
juntoAlCable[SURFACE.sand]=[0xdabf99,M.sand,5.86]

// Bajo un recinto pavimentado el terreno se hunde sin dejar ver el borde.
// En su interior, donde la celda queda cubierta por completo, baja más.
const hundido=(land,x,z)=>!land.solados?.cells.size || !land.bajoSolado(x,z)?.135:land.cubierto(x,z,3.1)?.6:.225

// En una ladera la cuerda de una celda de tres metros puede asomar por
// encima de la vía. Se reparte en tramos de un metro sólo donde ocurre.
// Las celdas y teselas contiguas deciden igual sobre su arista común.
const TRAMOS=3
function juntoAVia(net,x,z){
  for(const e of net.grid.cell(x,z)){
    const u=x-e.a[0],v=z-e.a[1],{road}=e
    const lateral=Math.abs(v*e.dx-u*e.dz),t=u*e.dx+v*e.dz
    // Descarta casi todas las vías antes de consultar su acera.
    if(lateral>road.width*.5+15)continue
    const r=road.foot?road.width*.5+1:Math.max(outerKerb(e,-1),outerKerb(e,1))+2
    if(lateral<r && t>-r && t<e.len+r)return true
  }
  return false
}
// Devuelve las cotas intermedias o, si basta la cuerda, cuánto sobresale.
function perfil(city,cota,x,z,dx,dz,a,b){
  if(Math.abs(a-b)<.12 || !juntoAVia(city.net,x+dx*.5,z+dz*.5) && !city.land.bajoSolado?.(x+dx*.5,z+dz*.5))return 0
  const cotas=[a]
  let exceso=0
  for(let i=1;i<TRAMOS;i++){
    const t=i/TRAMOS,h=cota(x+dx*t,z+dz*t)
    cotas.push(h)
    exceso=Math.max(exceso,mix(a,b,t)-h)
  }
  cotas.push(b)
  return exceso>.08?cotas:exceso
}
function celdaFina(suelo,mesh,x,z,step,[a,b,c,d],[norte,sur,oeste,este],pinta){
  const n=TRAMOS,paso=step/n
  const cota=(i,j)=>{
    if(!j)return norte.length?norte[i]:mix(a,b,i/n)
    if(j===n)return sur.length?sur[i]:mix(d,c,i/n)
    if(!i)return oeste.length?oeste[j]:mix(a,d,j/n)
    if(i===n)return este.length?este[j]:mix(b,c,j/n)
    return suelo(x+i*paso,z+j*paso)
  }
  const punto=(i,j)=>[x+i*paso,cota(i,j),z+j*paso]
  // Compartir los vértices interiores. Cada uno necesitaba cuatro consultas
  // idénticas a la rasante en las pendientes junto a las vías.
  const fila=j=>Array.from({length:n+1},(_,i)=>punto(i,j))
  let arriba=fila(0)
  for(let j=0;j<n;j++){
    const abajo=fila(j+1)
    for(let i=0;i<n;i++){
      const cell=[abajo[i],abajo[i+1],arriba[i+1],arriba[i]],[p,q,r,s]=cell
      pinta(cell,unit([s[1]-r[1]+p[1]-q[1],2*paso,s[1]-p[1]+r[1]-q[1]]))
    }
    arriba=abajo
  }
}

export function terrainMesh(city,x0,z0,size,near,mesh) {
  for(const _ of terrainRows(city,x0,z0,size,near,mesh)){}
}

// Alrededor de la subida a la Alcazaba hay 96×96 celdas en una sola
// tesela. Dar turno al resto del juego también al calcular las cotas y
// los perfiles, antes de que haya un solo triángulo que dibujar.
export function* terrainRows(city,x0,z0,size,near,mesh) {
  const land=city.land
  if(altaMar(land,x0,z0,size))return
  // A coarse cell spanning a sunken court would leave a visible gap at
  // the outer wall. Retain the three-metre grid for these tiles.
  const basement=land.basements?.some(b=>Math.abs(x0+size*.5-b.x)<size*.5+b.w+b.d && Math.abs(z0+size*.5-b.z)<size*.5+b.w+b.d)
  const steps=near && land.ascent && x0< -550 && x0+size> -620 && z0<3 && z0+size> -58
  const pond=land.lagoon && x0<3061 && x0+size>2973 && z0<1554 && z0+size>1425
  const river=land.channel?.rampas && land.channel.edge(x0+size*.5,z0+size*.5)<size
  const n=steps?size:near || basement || pond || river?size/3:size/8, step=size/n
  const heights=new Float32Array((n+1)*(n+1)),natural=new Float32Array((n+1)*(n+1))
  const andén=x0<586 && x0+size>111 && z0<551 && z0+size> -454 && city.net?.sueloRambla
  // Ocultar el sustrato del parque bajo el andén, sin tocar las
  // cotas de los bordes. La cuadrícula del relieve es más gruesa que
  // las losas y puede asomar en los cambios de pendiente del mirador.
  const hueco=(x,z)=>andén && andén(x,z,step)!=null?.351:hundido(land,x,z)
  const cota=(x,z)=>land.height(x,z,true)-hueco(x,z)
  const outer=x0>3260 || x0<-1650 || z0<-2700
  const parques=near && !steps && city.parterres?.cell(x0,z0)
  const playaCable=land.front && x0<cala.box.x1 && x0+size>cala.box.x0 && z0<cala.box.z1 && z0+size>cala.box.z0
  const areas=playaCable?[cala,...(parques||[])]:parques
  const edges=contornos(areas,x0,z0,n,step)
  const rows=Math.max(1,Math.floor(96/n))
  for (let j=0;j<=n;j++) for (let i=0;i<=n;i++) {
    if(!i && j && j%rows===0)yield
    const x=x0+i*step,z=z0+j*step
    // La pendiente que decide el acabado es la del terreno sin hundir.
    const h=natural[j*(n+1)+i]=land.height(x,z,true)
    heights[j*(n+1)+i]=h-hueco(x,z)
  }
  const fino=near && !steps && city.net
  const filas=[],columnas=[]
  if(fino)for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    if(!i && j%rows===0)yield
    const x=x0+i*step,z=z0+j*step,k=j*(n+1)+i,h=heights[k]
    if(i<n)filas[k]=perfil(city,cota,x,z,step,0,h,heights[k+1])
    if(j<n)columnas[k]=perfil(city,cota,x,z,0,step,h,heights[k+n+1])
  }
  for (let j=0;j<n;j++) for (let i=0;i<n;i++) {
    if(!i && j%rows===0)yield
    const x=x0+i*step,z=z0+j*step, k=j*(n+1)+i
    const a=heights[k], b=heights[k+1], c=heights[k+n+2],d=heights[k+n+1]
    if (Math.max(a,b,c,d)<-.8) continue
    const surface=land.type(x+step*.5,z+step*.5)
    const na=natural[k],nb=natural[k+1],nc=natural[k+n+2],nd=natural[k+n+1]
    // El desnivel del cantil bajo las losas no es roca aflorando.
    const muelle=playaCable && x>25 && x<119 && z>862 && z<916
    const pendiente=Math.max(Math.abs(na-nb),Math.abs(na-nd))/step
    const base=outer || !muelle && pendiente>.145?SURFACE.rock:SURFACE.town
    let type=surface===SURFACE.town?base:surface
    // Entre el llano y la roca, una franja de tierra: sin ella los solares
    // en cuesta suave alternaban losa y roca viva en cuadros de tres metros.
    const loma=!outer && !muelle && surface===SURFACE.town && pendiente>.145 && pendiente<.3
    const norm=unit([na-nb+nd-nc,2*step,na-nd+nb-nc])
    const border=edges?.[j*n+i]
    const styles=playaCable?juntoAlCable:city.survey && huellaHoya(x,z)?paratas:
      x>-580 && x<-413 && z>-250 && z<-109?hoyaStyles:terrainStyles
    if(playaCable && !border && surface===SURFACE.town && inside(x+step*.5,z+step*.5,arenaCable))type=SURFACE.sand
    const lados=fino && [filas[k],filas[k+n+1],columnas[k],columnas[k+1]]
    // En el centro de la celda se suman los excesos de ambos sentidos.
    if(lados && (lados.some(Array.isArray) || Math.max(lados[0],lados[1])+Math.max(lados[2],lados[3])>.1)){
      const cortes=border?.length && border.length<=12 && (surface===SURFACE.town || recortable(surface))?border:null
      if(border && !cortes && (surface===SURFACE.town || recortable(surface)))type=acabado(areas,x+step*.5,z+step*.5,base)
      celdaFina(cota,mesh,x,z,step,[a,b,c,d],lados,(cell,n)=>{
        if(cortes)return recortaSuelo(mesh,cell,cortes,areas,base,n,styles)
        const [p,,q]=cell,[col,m,s]=loma && type===SURFACE.rock?LOMA:styles[type]||styles[0]
        mesh.quad(...cell,col,m,[p[0]/s,q[2]/s,q[0]/s,p[2]/s],n)
      })
      continue
    }
    if(border && (surface===SURFACE.town || recortable(surface))){
      if(border.length && border.length<=12){
        recortaSuelo(mesh,[[x,d,z+step],[x+step,c,z+step],[x+step,b,z],[x,a,z]],border,areas,base,norm,styles)
        continue
      }
      type=acabado(areas,x+step*.5,z+step*.5,base)
    }
    const playa=surface===SURFACE.town && !border && type===SURFACE.rock &&
      arenaBobar(land,x+step*.5,z+step*.5)
    const [col,m,s]=playa||(loma && type===SURFACE.rock?LOMA:styles[type])||styles[0]
    mesh.quad([x,d,z+step],[x+step,c,z+step],[x+step,b,z],[x,a,z],col,m,[x/s,z/s,(x+step)/s,(z+step)/s],norm)
  }
}

function edgePoint(e,d,lateral,land) {
  const bike=e.road.hw==='cycleway'?trackHeight(e,d/e.len)+.028:0
  if(e.cutStart || e.cutEnd)d+=lateral*mix(e.cutStart||0,e.cutEnd||0,d/e.len)
  const x=e.a[0]+e.dx*d-e.dz*lateral,z=e.a[1]+e.dz*d+e.dx*lateral
  return [x,e.vado?cotaPista(land,x,z):land.base(x,z),z,bike]
}

// ¿Se aparta un punto del plano de la calzada en el centro del nudo?
function fueraDelPlano(aro,[cx,cz],h){
  const n=aro.length-1
  let gx=0,gz=0,r=0
  for(let i=0;i<n;i++){
    const x=aro[i][0]-cx,z=aro[i][2]-cz
    gx+=x*(aro[i][1]-h);gz+=z*(aro[i][1]-h);r+=x*x+z*z
  }
  gx*=2/r;gz*=2/r
  return p=>Math.abs(p[1]-h-gx*(p[0]-cx)-gz*(p[2]-cz))>.03
}

// Join the outside of successive kerbs. At a bend in a narrow service
// road the widened road surface in a taxi rank may reach well past the
// ordinary pavement. Use both kerb widths and follow the ground here too.
function kerbBend(city,mesh,node,e,q,material,stone,clip){
  const u=e.from===node?1:-1,v=q.from===node?1:-1
  const side=Math.sign((q.dx*e.dz-q.dz*e.dx)*u*v)
  if(!side || q.road.parking || e.road.parking || isPaseo(q.road))return
  const profile=(link,s)=>{
    const w=link.road.width*.5
    const bay=city.parking.get(link.id)?.find(b=>b.s===s && (node===link.from?b.start<.031:b.end>link.len-.031))
    const r=w+(bay?(bay.taxi||bay.depth||2.29):0)
    const outer=outerKerb(link,s)
    return {w,r,outer,pie:outer+bisel,a:Math.atan2(link.dx*s,-link.dz*s)}
  }
  const a=profile(e,side*u),b=profile(q,-side*v)
  const angle=Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a))
  if(Math.abs(angle)>2.231)return
  const n=Math.max(1,Math.ceil(Math.abs(angle)/.233))
  const point=(k,r,y)=>{
    const t=k/n,j=a.a+angle*t,d=mix(a[r],b[r],t)
    const x=node.p[0]+Math.cos(j)*d,z=node.p[1]+Math.sin(j)*d
    return [x,city.land.base(x,z)+y,z]
  }
  const slab=(i,r1,h1,r2,h2,col,mat)=>{
    const p=point(i,r1,h1),q=point(i+1,r1,h1),r=point(i+1,r2,h2),s=point(i,r2,h2)
    const uv=[0,0,Math.hypot(p[0]-q[0],p[2]-q[2])/3.2,(a.outer-a.r)/3.2],n=h1===h2?UP:null
    if(mat!==M.road && clip?.(p,q,r,s,col,mat,uv,n,undefined,h2<0?2:h1===.091?1:0))return
    mesh.quad(p,q,r,s,col,mat,uv,n)
  }
  for(let i=0;i<n;i++){
    if(a.w<a.r || b.w<b.r)slab(i,'w',.005,'r',.005,0xebe8e3,M.road)
    if(e.road.enrasada && q.road.enrasada){
      slab(i,'r',.004,'outer',.004,0x999596,M.paving)
      continue
    }
    slab(i,'r',0,'r',.103,0x988f84,M.plaster)
    slab(i,'r',.091,'outer',.091,stone,material)
    slab(i,'outer',.091,'pie',-.111,0xb6ab99,M.plaster)
  }
}

// Tramos sin marcas viales: los pasos de peatones y la calzada de otra vía
// que cruza. En un puente se conservan las líneas del tablero.
function sinMarcas(net,e){
  const {a,dx,dz,len}=e,cortes=[],vias=[]
  for(const d of e.crossings||[])cortes.push([d-2,d+2])
  // La cebra de un tramo muy corto puede acabar en el siguiente.
  for(const [node,d,s] of [[e.from,0,1],[e.to,len,-1]])for(const q of node.edges){
    if(q===e || !q.crossings || Math.abs(q.dx*dx+q.dz*dz)<.85)continue
    for(const t of q.crossings){
      const resto=2-(q.from===node?t:q.len-t)
      if(resto>0)cortes.push(s>0?[d,d+resto]:[d-resto,d])
    }
  }
  const w=e.road.width*.5
  for(const q of net.grid.scan(Math.min(a[0],e.b[0])-w,Math.min(a[1],e.b[1])-w,Math.max(a[0],e.b[0])+w,Math.max(a[1],e.b[1])+w)){
    if(q===e || q.road.foot || q.road.parking || q.vado || e.road.bridge && !q.road.bridge)continue
    if(Math.abs(q.dx*dx+q.dz*dz)<=.85)vias.push(q)
  }
  return u=>{
    const huecos=cortes.slice()
    for(const q of vias){
      const x=a[0]-dz*u-q.a[0],z=a[1]+dx*u-q.a[1],r=q.road.width*.5
      const c=dx*q.dx+dz*q.dz,k=dz*q.dx-dx*q.dz
      const v=z*q.dx-x*q.dz,s=x*q.dx+z*q.dz
      let lo=(-Math.sign(k)*r-v)/k,hi=(Math.sign(k)*r-v)/k
      if(Math.abs(c)>1e-6){
        const l=-s/c,h=(q.len-s)/c
        lo=Math.max(lo,Math.min(l,h))
        hi=Math.min(hi,Math.max(l,h))
      }else if(s<0 || s>q.len)continue
      if(hi>lo && hi>0 && lo<len)huecos.push([lo,hi])
    }
    return huecos.sort((p,q)=>p[0]-q[0])
  }
}

export function roadMesh(city,parts,detail,mesh) {
  for(const _ of roadSections(city,parts,detail,mesh)){}
}

// Las avenidas pueden cruzar la tesela de lado a lado. Repartir una misma
// vía sin cortar sus marcas ni perder las cotas compartidas por las losas.
export function* roadSections(city,parts,detail,mesh) {
  const {land}=city
  const white=0xe7e6d9
  // Cada llamada a plane copia las cuatro esquinas a la malla o cede
  // el trabajo a las dos mitades sin volver a leer sus esquinas.
  const corners=Array.from({length:4},()=>[0,0,0])
  let first=true
  for (const {e,start,end} of parts) {
    if(!first)yield
    first=false
    const {road,len,from,to}=e, w=road.width*.5
    if(city.survey && road.hw==='pedestrian' && road.name==='Paseo Marítimo Carmen de Burgos' && e.a[0]<2348)continue
    const bays=city.parking.get(e.id)
    const foot=road.foot || !!e.vado || !!road.pistaHoya, major=road.major
    if (!detail && w<1.5) continue
    const track=e.vado || road.hw==='track' || road.hw==='path' || (foot && road.name==='Jardines de la Hoya')
    const walkway=foot && !track, width=sidewalk(road)+w
    const lanes=major?laneCount(road):road.oneway?1:2
    const hasCycle=s=>!e.ciclocalle && road.cycle?.[s<0?0:1]
    const extent=s=>outerKerb(e,s)
    // En San Leonardo la acera de la escuela sigue de largo ante las
    // bocacalles que sólo desembocan por la izquierda.
    const retranqueo=(n,s)=>{
      if(!n.junction)return 0
      if(e.sanLeonardo && s>0 && n.edges.every(q=>q.sanLeonardo || q.road.foot ||
        (e.dx*q.dz-e.dz*q.dx)*(q.from===n?1:-1)<-.5))return 0
      return n.radius+1
    }
    // El abanico de una curva sobresale del extremo de su tramo. El recorte
    // debe alcanzar también las calzadas que quedan más allá.
    const reach=Math.max(extent(-1),extent(1))
    const codo=n=>n.junction?0:reach+bisel
    const clip=detail && !foot && !road.parking?clipKerbs(mesh,city.net,e,start>0?start:-codo(from),end<len?end:len+codo(to),
      reach,city.parking,n=>isletas(city,n)):null
    const tiles=e.orbera || e.rambla || e.terrazo || (e.a[0]>688&&e.a[1]<1664)
    const stone=e.terrazo || (road.name==='Calle Navarro Rodrigo'?0xbed0df:e.rueda || e.reyes || road.enlosado?0xd4dfe8:
      !tiles?0xf7eee7:e.orbera?0xd4a694:e.rambla?0xccb6a7:
      /Padre Méndez/.test(road.name)?0xce9b8b:road.major?0xc7b598:0xb5ab9f)
    // La base que asoma en los cruces lleva la misma loseta que la acera.
    // Un solo tono y la trama en coordenadas del mundo evitan parpadeos
    // donde se superponen las bases de dos calles.
    const loseta=detail && tiles && !road.parking && !e.orbera && !e.rambla
    const base=loseta?[0xbeb09c,M.paving,3.2]:[0xf5ebdf,M.tile,3.8]
    const h=e.vado?-.046:walkway?-.052:track?-.065:0
    const surface=track?M.dirt:walkway || road.enlosado?M.tile:road.parking?M.road:M.street
    const color=e.vado?0xeed6aa:road.pistaHoya?0xd4b284:track?0xc6aa8a:walkway?0xebe4da:road.enlosado?0xb7cfe7:0xf8f8ff
    // Recursive subdivision, paint and kerbs share the same samples.
    // Keep only this edge's exact (distance, lateral offset) pairs.
    const samples=new Map()
    const sample=(d,u)=>{
      let row=samples.get(d)
      if(!row)samples.set(d,row=new Map())
      let pos=row.get(u)
      if(!pos)row.set(u,pos=edgePoint(e,d,u,land))
      return pos
    }
    const p=(d,u,dy=0,out=[0,0,0])=>{
      const pos=sample(d,u)
      out[0]=pos[0];out[1]=pos[1]+dy+pos[3];out[2]=pos[2]
      return out
    }
    const deviation=(a,b,d,u,h)=>{
      const pos=sample(d,u)
      return Math.abs(.5*(a[1]+b[1])-(pos[1]+h+pos[3]))
    }
    const steep=(e.a[0]<0 && e.a[1]<200) || e.a[0]<-1820
    const n=Math.max(1,Math.ceil((end-start)/(e.vado?2.68:steep?2.45:detail?7:17)))
    const terrace=d=>land.pads?.cells.has(land.pads.key(e.a[0]+e.dx*d,e.a[1]+e.dz*d))
    const adapt=e.vado||(detail && !!land.heights?.mdt)||steep||terrace(start)||terrace(end)||terrace((start+end)*.5)
    const plane=(u0,u1,d0,d1,height,col,mat,scale,ao,uv=null,depth=0)=>{
      const a=p(d0,u0,height,corners[0]),b=p(d0,u1,height,corners[1])
      const c=p(d1,u1,height,corners[2]),d=p(d1,u0,height,corners[3])
      // A street can skirt the level terrace of a school or a car park.
      // Split only across curved profiles. Otherwise the straight chord of
      // e.g. a sloping pedestrian spur can break through the carriageway.
      if(adapt && depth<5 && (Math.abs(u1-u0)>1.21 || d1-d0>1.21)){
        const u=(u0+u1)*.5,t=(d0+d1)*.5
        const wide=Math.abs(u1-u0)>1.21?Math.max(deviation(a,b,d0,u,height),deviation(c,d,d1,u,height)):0
        const long=d1-d0>1.21?Math.max(deviation(a,d,t,u0,height),deviation(b,c,t,u1,height)):0
        const limit=detail?.012:.086
        if(Math.max(wide,long)>limit || deviation(a,c,t,u,height)>limit){
          const lateral=wide===long?Math.abs(u1-u0)>d1-d0:wide>long
          const du=uv&&(uv[0]+uv[2])*.5,dv=uv&&(uv[1]+uv[3])*.5
          if(lateral){
            const f=ao&&(ao[0]+ao[1])*.5,g=ao&&(ao[2]+ao[3])*.5
            plane(u0,u,d0,d1,height,col,mat,scale,ao&&[ao[0],f,g,ao[3]],uv&&[uv[0],uv[1],du,uv[3]],depth+1)
            plane(u,u1,d0,d1,height,col,mat,scale,ao&&[f,ao[1],ao[2],g],uv&&[du,uv[1],uv[2],uv[3]],depth+1)
          }else{
            plane(u0,u1,d0,t,height,col,mat,scale,ao,uv&&[uv[0],dv,uv[2],uv[3]],depth+1)
            plane(u0,u1,t,d1,height,col,mat,scale,ao,uv&&[uv[0],uv[1],uv[2],dv],depth+1)
          }
          return
        }
      }
      const normalVec=normal(a,b,d)
      if(!uv && mat===M.street)uv=[(u0+w)*lanes/(4*w),d1/8.5,(u1+w)*lanes/(4*w),d0/8.5]
      if(!uv && mat===M.paving && height>0)uv=[u0/3.2,d1/3.2,u1/3.2,d0/3.2]
      if(height>.084 && mat!==M.stripe && clip?.(a,b,c,d,col,mat,uv,normalVec,scale,height===.091?1:0))return
      if (!uv) {
        const k=mesh.n
        for(let j=0;j<4;j++){
          const pt=corners[j]
          mesh.vertex(pt,normalVec,col,mat,pt[0]/scale,pt[2]/scale,ao?.[j])
        }
        mesh.index(k,k+1,k+2);mesh.index(k,k+2,k+3)
      } else mesh.quad(a,b,c,d,col,mat,uv,normalVec,ao)
    }
    const plot=(lo,hi,d0,d1,y,c,m=M.stripe)=>{
      d0=Math.max(start,d0);d1=Math.min(end,d1)
      if (d1>.001+d0) plane(lo,hi,d0,d1,y,c,m,4)
    }
    if(isPaseo(road)){
      losasPaseo(e,start,end,n,detail,plane)
      continue
    }
    if(e.tiendas){
      losasTiendas(e,start,end,detail,plane)
      continue
    }
    if(e.reyes && e.plataforma || e.bocacalleReyes){
      losasReyes(e,start,end,detail,plane)
      if(e.bocacalleReyes && e.fin && end>len-e.fin)
        plane(-w,w,Math.max(start,len-e.fin),end,h,color,surface,3.5)
      continue
    }
    for (let i=0;i<n;i++) {
      if(i && i%3===0)yield
      const d0=mix(start,end,i/n), d1=mix(start,end,(i+1)/n)
      if (!foot && !road.parking) {
        for (let s of [-1,1]) {
          const u0=s===1?w:-extent(s), u1=s===1?extent(s):-w
          plane(u0,u1,d0-.035,d1+.035,-.028,...base)
        }
      }
      if(e.anden){
        plane(-3.113,3.113,d0,d1,h,0xf5ebdf,M.tile,3.69)
        for(const s of [-1,1]){
          plane(s*3.113,s*3.283,d0,d1,h,0xce9f8c,M.marble,3.69)
          plane(s*3.283,s*3.509,d0,d1,h,0xfff9ea,M.marble,3.69)
          plane(s*3.509,s*e.anden,d0,d1,h,0xe4cdb9,M.tile,3.69)
        }
      }else if(e.vado && detail){
        // Rodadas continuas sobre zahorra. Las cinco franjas comparten
        // los bordes de la calzada para que no parpadeen en pendientes.
        const a=Math.min(.59,w*.354),b=Math.min(1.032,w*.63)
        for(const [l,r,c] of [[-w,-b,color],[-b,-a,0xa88e6b],[-a,a,0xdac6a0],[a,b,0xa88e6b],[b,w,color]])
          plane(l,r,d0,d1,h,c,M.dirt,6.43)
      }
      else if (!detail || foot || road.parking) plane(-w,w,d0-.015,d1+.015,h,color,surface,walkway?3.5:9)
      else {
        const shoulder=road.enlosado?.447:Math.min(.92,w*.3),scale=road.enlosado?2.16:8.5
        const banda=road.enlosado?0x88939d:color
        plane(-w,-w+shoulder,d0,d1,h,banda,surface,scale,[.62,1,1,.62])
        plane(-w+shoulder,w-shoulder,d0,d1,h,color,surface,scale)
        plane(w-shoulder,w,d0,d1,h,banda,surface,scale,[1,.62,.62,1])
        for (let s of [-1,1]) {
          const lo=Math.max(d0,retranqueo(from,s))
          const hi=Math.min(d1,len-retranqueo(to,s))
          // En los cruces la base remata con el mismo bisel que la acera.
          for(const [l,r] of hi>lo?[[d0,lo],[hi,d1]]:[[d0,d1]])if(r-l>.01){
            const fin=extent(s),t=s>0?l:r,v=s>0?r:l
            const q=[p(t,s*fin,-.028),p(t,s*(fin+bisel),-.111),p(v,s*(fin+bisel),-.111),p(v,s*fin,-.028)]
            const n=normal(q[0],q[1],q[3]),remate=[0,0,bisel/2,(r-l)/2]
            if(!clip?.(...q,0xb6ab99,M.plaster,remate,n,undefined,2))mesh.quad(...q,0xb6ab99,M.plaster,remate,n)
          }
          if (hi-lo<.1) continue
          const pave=(l,r,u)=>{
            if(r-l<.001)return
            if(e.sanLeonardo || road.enrasada){
              // Rigola y loseta a ras del asfalto, sin resalto vertical.
              plane(s*u,s*(u+.163),l,r,.004,road.enrasada?0xd4c4ac:0x928e86,M.tile,3)
              const banda=s>0 && e.sanLeonardo
              if(banda)plane(u+.163,u+1.411,l,r,.004,0xe5d9c6,M.paving,4.234)
              plane(s*(u+(banda?1.411:.163)),s*extent(s),l,r,.004,0x999596,M.paving,4.234)
              return
            }
            const a=p(l,s*u,.004), b=p(r,s*u,.004)
            const c=p(r,s*u,.103), d=p(l,s*u,.103)
            const uv=[0,0,(r-l)/2,.1]
            if(!clip?.(a,b,c,d,0x988f84,M.plaster,uv))mesh.quad(a,b,c,d,0x988f84,M.plaster,uv)
            plane(s*u,s*(u+.21),l,r,.104,0xd7cec0,M.tile,3)
            const fin=extent(s)
            if(e.losaSalle && s>0){
              // La franja gris oscura recorre el pie de la fachada.
              const banda=(x,y,c)=>plane(x,y,l,r,.091,c,M.paving,4.6,undefined,[x/4.6,r/4.6,y/4.6,l/4.6])
              banda(u+.2,12.914,0xbcc4c4)
              banda(12.914,13.835,0x829190)
              banda(13.835,fin,0xbcc4c4)
            }else plane(s*(u+.2),s*fin,l,r,.091,stone,tiles?M.paving:M.tile,3.8)
            const t=s>0?l:r,v=s>0?r:l
            const exterior=[p(t,s*fin,.091),p(t,s*(fin+bisel),-.111),
              p(v,s*(fin+bisel),-.111),p(v,s*fin,.091)]
            const n=normal(exterior[0],exterior[1],exterior[3])
            const remate=[0,0,bisel/2,(r-l)/2]
            if(!clip?.(...exterior,0xb6ab99,M.plaster,remate,n,undefined,2))mesh.quad(...exterior,0xb6ab99,M.plaster,remate,n)
          }
          let cursor=lo
          if(bays)for(const bay of bays){
            if (bay.s!==s || bay.start>=hi || bay.end<=lo)continue
            const l=Math.max(bay.start,lo),r=Math.min(bay.end,hi),lip=w+(bay.taxi||bay.depth||2.29)
            pave(cursor,l,w);pave(l,r,lip)
            plane(s*w,s*lip,l,r,.005,bay.taxi?0xebe8e3:0xcdc6c1,M.road,8)
            if(!bay.taxi && !bay.depth)for(const t of [bay.start,bay.end]){
              if(t<lo || t>=hi)continue
              plot(s*(w+.04),s*(lip-.18),t-.12,t+.12,.02,0xcacbc3)
              mesh.quad(p(t,s*w,.01),p(t,s*lip,.01),p(t,s*lip,.105),p(t,s*w,.105),0xa19788)
            }
            cursor=r
          }
          pave(cursor,hi,w)
        }
      }
    }
    if(road.parking)continue
    if(road.hw==='cycleway'){
      cyclePaint(mesh,e,p,plane,start,end,0,w,-.028,detail)
      for(const s of [-1,1]){
        for(let i=0;i<n;i++){
          const a=mix(start,end,(s>0?i:i+1)/n),b=mix(start,end,(s>0?i+1:i)/n)
          // El carril puede estar a ras del paso de peatones en un extremo
          // y sobre la acera en el otro. El borde vuelve al nivel de tierra.
          const pie=d=>p(d,(w+bisel)*s,-.134-trackHeight(e,d/e.len))
          mesh.quad(p(a,w*s,-.028),pie(a),pie(b),p(b,w*s,-.028),0xad9787,M.plaster,[0,0,bisel/2,(end-start)/n/2])
          mesh.quad(p(a,w*s,-.028),p(b,w*s,-.028),p(b,w*s,-.345),p(a,w*s,-.345),0x997e70,M.plaster)
        }
      }
    }
    if(e.ciclocalle)cyclePaint(mesh,e,p,plane,start,end,0,w,h,detail)
    else if(!foot)for(const s of [-1,1])if(hasCycle(s))
      cyclePaint(mesh,e,p,plane,start,end,s*(w+1.414),1.074,.108,detail)
    // Rounded caps fill the exterior wedges at bends, T-junctions and roundabouts.
    for (const [node,d] of [[from,0],[to,len]]) {
      if (d<start || d>end)continue
      if(detail && !foot)yield
      const links=node.edges.filter(q=>!!(q.road.foot||q.vado)===foot)
      if(!foot && links.length===2 && !node.junction){
        const q=links[0]===e?links[1]:links[0]
        if(detail && e.id<q.id)kerbBend(city,mesh,node,e,q,tiles?M.paving:M.tile,stone,clip)
        if(Math.abs(e.dx*q.dx+e.dz*q.dz)>.9997)continue
      }
      if(foot && (node.axis || (links.length===2 && Math.abs(links[0].dx*links[1].dx+links[0].dz*links[1].dz)>.9997)))continue
      if (node.edges.length>1 && node.edges.some(q=>q!==e && !!(q.road.foot||q.vado)===foot &&
          (q.road.width>road.width || (q.road.width===road.width && q.id<e.id)))) continue
      // Las pistas de tierra van más bajas. La base no debe cruzarlas.
      const pie=track?h-.05:-.037
      if(detail && !foot && !road.parking){
        for(const {puntos} of isletas(city,node)){
          const k=mesh.n
          for(const [x,z] of puntos)mesh.vertex([x,land.base(x,z)+h-.003,z],UP,color,surface,x/8.5,z/8.5)
          for(let i=2;i<puntos.length;i++)mesh.index(k,k+i,k+i-1)
        }
        // Anillos concéntricos de loseta y, por fuera, el bisel.
        const n=16,rings=adapt?Math.max(1,Math.ceil(width/1.61)):1
        const escala=base[1]===M.paving?3.2:3.8,tono=loseta?base[0]:0xf6ece2
        const centro=land.base(...node.p)
        const anillo=(r,y,bajo)=>Array.from({length:n+1},(_,i)=>{
          const a=TAU*i/n,x=node.p[0]+Math.cos(a)*r,z=node.p[1]+Math.sin(a)*r,h=(r?land.base(x,z):centro)+y
          return bajo?[x,h,z,i*r/n,r/2]:[x,h,z,x/escala,z/escala]
        })
        const aros=Array.from({length:rings+1},(_,l)=>anillo(width*l/rings,pie))
        const alto=aros[rings].map((p,i)=>[p[0],p[1],p[2],i*width/n,width/2])
        const bandas=aros.slice(1).map((q,l)=>[aros[l],q,tono,base[1]])
        bandas.push([alto,anillo(width+bisel,Math.min(-.111,pie-.03),true),0xb6ab99,M.plaster])
        const fuera=fueraDelPlano(aros[1],node.p,aros[0][0][1])
        let recorta
        for(const [p,q,col,mat] of bandas){
          const k=mesh.n,ps=p.map(fuera),qs=q.map(fuera)
          for(const l of [p,q])for(const v of l)mesh.vertex(v,UP,col,mat,v[3],v[4])
          const cara=(corta,a,b,c)=>{
            if(!corta){mesh.index(k+a,k+c,k+b);return}
            recorta??=clipBase(city.net,node,width+bisel)
            const v=i=>i>n?q[i-n-1]:p[i]
            for(const poly of recorta([v(a),v(b),v(c)])||[]){
              const k=mesh.n
              for(const v of poly)mesh.vertex(v,UP,col,mat,v[3],v[4])
              for(let j=2;j<poly.length;j++)mesh.index(k,k+j,k+j-1)
            }
          }
          for(let i=1;i<=n;i++){
            const j=n+1+i
            cara(ps[i-1]||qs[i-1]||qs[i],i-1,j-1,j)
            if(p!==aros[0])cara(ps[i-1]||qs[i]||ps[i],i-1,j,i)
          }
        }
      }
      for (const [r,y,mat,col] of foot?(road.hw==='cycleway'?[[w,(node.bikeY??-.028)-.008,M.plaster,0xb2604e]]:[[w,h-.009,surface,color]]):[...detail && !road.parking?[]:[[width,pie,base[1],loseta?base[0]:0xf6ece2]],[w+.03,h+.004,surface,color]]) {
        const [cx,cz]=node.p, count=detail?16:9
        const base=mesh.n
        const scale=mat===M.tile?3.8:mat===M.paving?3.2:8.5
        const vert=(x,z)=>mesh.vertex([x,(e.vado?cotaPista(land,x,z):land.base(x,z))+y,z],UP,col,mat,mat===M.street?((z-e.a[1])*e.dx-(x-e.a[0])*e.dz+w)*lanes/(4*w):x/scale,z/scale)
        vert(cx,cz)
        const rings=adapt && detail?Math.max(1,Math.ceil(r/1.61)):1
        for(let l=1;l<=rings;l++)for (let i=0;i<=count;i++) {
          const a=TAU*i/count
          vert(cx+Math.cos(a)*r*l/rings,cz+Math.sin(a)*r*l/rings)
          if(!i)continue
          const k=mesh.n-1
          if(l===1)mesh.index(base,k,k-1)
          else{
            mesh.index(k-count-2,k-count-1,k)
            mesh.index(k-count-2,k,k-1)
          }
        }
      }
    }
    const tactile=(d0,d1)=>{
      if(foot || !detail || w<2.66)return
      for(const s of [-1,1])if(!hasCycle(s))
        plane(s*(w+.3),s*(w+1.31),d0,d1,.117,0xd78e6a,M.tactile,2.1,undefined,[0,0,14,42])
    }
    // OSM crossing nodes are often on a seam between two short ways. Draw
    // the whole marking once, even when it extends beyond this tile's part.
    if(detail && e.crossings)for(const d of e.crossings){
      if(d<start || (d>=end && end<len))continue
      tactile(d-1.6,d+1.6)
      const count=Math.floor(2*w/.97)
      for(let i=0;i<count;i++){
        const u=(i+.5-count*.5)*.97
        plane(u-.24,u+.24,d-1.6,d+1.6,.037,white,M.stripe,4)
      }
    }
    if (foot || track || (!detail && !major) || w<2.8) continue
    const z0=from.junction?from.radius+2:0
    const z1=len-(to.junction?to.radius+2:0)
    if (z1-z0<2) continue
    const stripe=(center,d0,d1,width=.116,c=white)=>plot(center-width*.5,center+width*.5,d0,d1,h+.021,c)
    const zebra=(d0,d1)=>{
      if(d1>=start&&d0<end)tactile(Math.max(start,d0),Math.min(end,d1))
      const count=Math.floor(2*w/.97)
      for (let i=0;i<count;i++) stripe((i+.5-count*.5)*.97,d0,d1,.48,white)
    }
    let cortes
    const huecos=new Map()
    const huecosEn=u=>{
      if(!huecos.has(u))huecos.set(u,(cortes??=sinMarcas(city.net,e))(u))
      return huecos.get(u)
    }
    const raya=(u,d0,d1,width)=>{
      for(const [l,h] of huecosEn(u)){
        if(h<=d0)continue
        if(l>=d1)break
        if(l-d0>.4)stripe(u,d0,l,width)
        d0=h
      }
      if(d1-d0>.4)stripe(u,d0,d1,width)
    }
    let low=z0,high=z1
    if (detail && z1-z0>14 && (major || road.width>7) && !city.map.crossings.length) {
      if (from.junction && from.edges.some(q=>q!==e && q.road.width>=6)) {
        zebra(z0+.28,z0+3.45)
        if(!e.fromSign)plot(-w+.18,road.oneway?w-.18:0,z0+4.05,z0+4.37,h+.022,white)
        low+=4.5
      }
      if (to.junction && to.edges.some(q=>q!==e && q.road.width>=6)) {
        zebra(z1-3.45,z1-.28)
        if(!e.toSign)plot(road.oneway?-w+.18:0,w-.18,z1-4.37,z1-4.05,h+.022,white)
        high-=4.5
      }
    }
    if(detail && e.fromSign && high-low>4.65){
      approach(mesh,e,p,start,end,-1,low+.25,w,lanes,e.fromSign)
      low+=4.5
    }
    if(detail && e.toSign && high-low>4.65){
      approach(mesh,e,p,start,end,1,high-.25,w,lanes,e.toSign)
      high-=4.5
    }
    if (major) {
      if(detail)yield
      for (let i=1;i<lanes;i++) {
        const c=-w+road.width*i/lanes
        if (!road.oneway && lanes>=3 && i===lanes*.5) {
          for (let d=low;d<high;d+=6) {
            raya(c-.125,d,Math.min(d+6,high),.095)
            raya(c+.125,d,Math.min(d+6,high),.095)
          }
        } else {
          for (let d=low+1;d<high;d+=7.6) raya(c,d,Math.min(d+3.55,high),.127)
        }
      }
      for (let s of [-1,1]) for (let d=low;d<high;d+=7) raya(s*(w-.38),d,Math.min(d+7,high),.115)
      if (detail && high-low>31 && lanes>=2) {
        const arrow=(x,d,s)=>{
          if (d<start || d>end || huecosEn(x).some(([l,h])=>h>d+s*1.1-2.1 && l<d+s*1.1+2.1)) return
          const v=(u,z)=>p(d+s*z,x+u,.026)
          mesh.tri(v(-.53,1.7),v(.53,1.7),v(0,3.2),white,M.stripe,UP)
          mesh.quad(v(-.105,-1),v(.105,-1),v(.105,1.9),v(-.105,1.9),white,M.stripe,undefined,UP)
        }
        if (to.junction) arrow(w-w/lanes,high-7,1)
        if (from.junction && !road.oneway) arrow(-w+w/lanes,low+7,-1)
      }
    } else if (road.width>6.2 && !road.oneway) {
      for (let d=low+1;d<high;d+=6.5) raya(0,d,Math.min(d+2.35,high),.11)
    }
    if(detail)covers(mesh,e,p,start,end,w,low,high)
  }
}

export function* landscape(land,webgl=false) {
  // Desde el cerro, las tres laderas deben quedar detrás de la ciudad.
  const rng=random(842)
  const hill=(x,z)=>{
    if(land?.heights)return heightAt(land.heights,x,z)-4
    const west=clamp((-x-2200)/1000,0,1)
    const north=clamp((-z-3100)/2400,0,1)
    const n=Math.sin(.004*x+.002*z)*.17+Math.sin(.009*z+.006*x)*.09+Math.cos(.001*x-.0011*z)*.18+
      Math.cos(.036*x-.029*z)*.044+Math.sin(.017*x+.013*z)*.057
    const ridge=(241*west+655*north)*(1+n)
    return (ridge+14*rng()-13)*clamp((3200-z)/1310,0,1)
  }
  // La sierra lejana se dibuja también desde la última calle. Su pie
  // y el cierre lateral deben quedar fuera del terreno transitable.
  const [west,north,east]=EXTENT
  const ridges=land?.heights?[
    [west-60,-12800,0,16900,-9100,0,187,86],
    [-4300,north-60,13400,0,0,-8040,143,79],
    [east+60,-13000,0,17000,7600,0,187,74]
  ]:[
    [west-60,-6000,0,8190,-4200,1600,116,43],
    [-4100,north-60,14500,0,-1030,-5200,144,36],
    [east+250,-5500,0,7460,3300,0,82,13]
  ]
  // Por software se ilumina cada triángulo una vez. Compartir los
  // puntos de la cuadrícula y guardar aparte su normal por cara, con
  // tres bytes por triángulo, también en los dos cierres laterales.
  let vertices=0,indices=0
  for(const [,,,,,,nx,nz] of ridges){
    // Dos triángulos por celda y cuatro vértices por lado y fila para
    // los cierres. Reservar la malla completa sin copiar las laderas.
    vertices+=(webgl?6*nx*nz:(nx+1)*(nz+1))+8*nz
    indices+=6*(nx+2)*nz
  }
  const m=new Mesh(vertices,indices)
  const faces=webgl?null:new Int8Array(indices)
  if(faces)m.faceNormals=faces
  const vertex=(p,n)=>m.vertex(p,n,0x9f846e,M.cliff,(p[0]+p[2])*.044,p[1]*.031)
  function storeNormal(start,n){
    for(let d=0;d<3;d++)faces[start+d]=Math.round(n[d]*127)
  }
  const face=(a,b,c,i,j,k)=>{
    const n=normal(a,b,c)
    if(n[1]<0){n[0]=-n[0];n[1]=-n[1];n[2]=-n[2]}
    if(faces){
      storeNormal(m.count,n)
      m.index(i,j,k)
    }else m.index(vertex(a,n),vertex(b,n),vertex(c,n))
  }
  for(const [x,z,dx,dz,w,h,nx,nz] of ridges){
    // Una fila completa la anterior. Para el cierre de los costados
    // se guardan sólo sus dos extremos.
    const lados=[[],[]],base=m.n
    const fila=()=>Array.from({length:nx+1},()=>[0,0,0])
    let previa=fila(),actual=fila()
    for(let i=0;i<=nz;i++){
      if(i && i%9===0)yield
      for(let j=0;j<=nx;j++){
        const a=x+dx*j/nx+w*i/nz,b=z+dz*j/nx+h*i/nz
        const pt=actual[j]
        pt[0]=a
        pt[1]=hill(a,b)*Math.min(1,i*.45)-16*(i===0)
        pt[2]=b
        if(faces)vertex(pt,UP)
      }
      if(i)for(let j=1;j<=nx;j++){
        const a=previa[j-1],b=previa[j],c=actual[j],d=actual[j-1]
        const k=base+(i-1)*(nx+1)+j-1
        face(a,b,d,k,k+1,k+nx+1)
        face(b,c,d,k+1,k+nx+2,k+nx+1)
      }
      lados[0].push(actual[0].slice())
      lados[1].push(actual[nx].slice())
      const tmp=previa
      previa=actual
      actual=tmp
    }
    // Cerrar los costados hasta el nivel del mar. Se ven al mirar a lo largo de la playa.
    for(const lado of lados)for(let i=1;i<=nz;i++){
      const a=lado[i-1],b=lado[i],p=[a[0],-80,a[2]],q=[b[0],-80,b[2]]
      const n=normal(p,q,a)
      if(faces){
        storeNormal(m.count,n)
        storeNormal(m.count+3,n)
      }
      m.quad(p,q,b,a,0x806950,M.cliff,undefined,n)
    }
  }
  // En WebGL dos triángulos de 24 km que atraviesan el plano cercano
  // pierden precisión al recortarse y pueden tapar una playa entera.
  // El rasterizador por software recorta con doble precisión.
  const nx=webgl?48:1,nz=webgl?35:1
  const sea=new Mesh((nx+1)*(nz+1),nx*nz*6)
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const k=sea.vertex([-10750+i*24000/nx,0,-4550+j*17300/nz],UP,0xffffff,M.sea,i/nx,j/nz)
    if(i && j){
      sea.index(k-1,k,k-nx-1)
      sea.index(k-1,k-nx-1,k-nx-2)
    }
  }
  return [m,sea]
}
