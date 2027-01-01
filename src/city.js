import { asfaltada } from './isletas.js'
import { pistaBarras } from './barras-plan.js'
import { senalesTren } from './ruta-tren.js'
import { azanaKerbs } from './azana-via.js'
import { roofPaint } from './cubiertas.js'
import { pasoCerrado, rasanteVado } from './channel.js'
import { villaHomes } from './villa-plan.js'
import { planoPlazas, solaresPlazas } from './plazas-plan.js'
import { casetaDeParque } from './casetas.js'
import { bajoFernandez } from './sereno-plan.js'
import { surveyedBuilding, addUpperFloors } from './alturas.js'
import { fillBlocks, finishBlocks } from './manzanas.js'
import { beachWalk, beachStructures } from './carmen-plan.js'
import { manzanaMerced } from './manzana-merced.js'
import { barrioRegiones, approachSpace } from './regiones-casas.js'
import { generalifePlot } from './generalife-plan.js'
import { torreParcel } from './torre-plan.js'
import { hospitalPlot } from './hospital-plan.js'
import { academicPlot } from './ual-plan.js'
import { inAlmeria,surveyRoads,precinctSurfaces,customGardens,medianPools,plazaEspanaPlan } from './survey.js'
import { cityPlatforms } from './urban-stops.js'
import { assignServices, stopFor } from './transit.js'
import { juventudPlots } from './juventud-plan.js'
import { goletaPlots } from './goleta-plan.js'
import { molinosPlots, molinosLow } from './molinos-plan.js'
import { regionesPlots, isRegiones } from './regiones-plan.js'
import { courtName, nuevaGarden, nuevaPlan, nuevaPlots, parishName } from './nueva-plan.js'
import { eastPlots } from './east-plan.js'
import { sportsPlots } from './sports-plan.js'
import { isPaseo, paseoProps } from './paseo.js'
import { accesoCentro, andenRambla } from './ejes-centro.js'
import { sidewalk } from './aceras.js'
export { sidewalk } from './aceras.js'
import { volumeSteps, roofRise } from './volumes.js'
import { isChanca } from './chanca.js'
import { cultivate } from './vega.js'
import { StreetGrades } from './grading.js'
import { Grid, along, area, bounds, clamp, distance, inside, intersection, len2, nearest, nearRing, offset, outsideBox, random, seedAt, segmentDistance } from './math.js'
import { Network, signalPhase } from './network.js'
import { birdWalkPlan } from './pajaros-plan.js'
import { marketWalkPlan } from './quemadero-plan.js'
import { gardenPlot, vegaPlan } from './vega-plan.js'
import { coastalGardens, shorePlan } from './litoral-plan.js'
import { Terrain, SURFACE } from './terrain.js'
import { EXTENT } from './geo.js'
import { cablePath } from './almeria.js'

export const landmarks = [
  ...sportsPlots,
  ...eastPlots,
  ...nuevaPlots,
  ...regionesPlots,
  ...molinosPlots,...goletaPlots,...juventudPlots,
  {id:'alcazaba',x:-678,z:-84,rx:184,rz:95},
  {id:'guardia',x:-585,z:12,rx:24,rz:16},
  {id:'catedral',x:-299,z:192,rx:49,rz:38},
  {id:'urbano',x:4982,z:-99,rx:14,rz:16},
  {id:'autobuses',x:679,z:339,rx:25,rz:22},
  {id:'toros',x:95,z:-716,rx:65,rz:67},
  {id:'estadio',x:2545,z:-4,rx:129,rz:156},
  {id:'estacion',x:704,z:612,rx:70,rz:32},
  {id:'mercado',x:122,z:-38,rx:35,rz:38},
  {id:'auditorio',x:1769,z:1778,rx:46,rz:55},
  {id:'carrefour',x:1808,z:-150,rx:52,rz:67},
  {id:'faro',x:-2515,z:1282,rx:28,rz:28},
  {id:'cerro',x:-395,z:-263,rx:32,rz:32},
  {id:'velas',x:92,z:614,rx:24,rz:63},
  {id:'purchena',x:6,z:-220,rx:19,rz:19},
  {id:'consistorio',x:-294,z:-30,rx:42,rz:43},
  // La crujía del jardín es una terraza pisable sobre el anexo.
  {id:'cine',x:2063,z:-1305,rx:24,rz:30}
]
export function special(x,z,r=0) {
  if(x>-50-r && x<407+r && z>701-r && z<1031+r) {
    for(let i=1;i<cablePath.length;i++){
      if(segmentDistance(x,z,cablePath[i-1],cablePath[i])<9+r)return true
    }
  }
  return landmarks.some(l=>Math.abs(x-l.x)<l.rx+r && Math.abs(z-l.z)<l.rz+r)
}
export function historic(x,z) {
  return x<42 && x>-930 && z>-220 && z<455
}
function inTaxiQueue(x,z) {
  // Leave the bay alongside the station facade clear for the taxi rank.
  return Math.abs(x-705)<9 && Math.abs(z-580.8+(x-705)*.361)<1.76
}
function lineHits(a,b,p,clearance=0) {
  // A road segment only meets a handful of edges of a large footprint.
  // Include the segment-intersection tolerance as well as the clearance.
  const pad=clearance+.01
  const x0=Math.min(a[0],b[0])-pad,x1=Math.max(a[0],b[0])+pad
  const z0=Math.min(a[1],b[1])-pad,z1=Math.max(a[1],b[1])+pad
  for (let i=0; i<p.length; i++) {
    const c=p[i],d=p[(i+1)%p.length]
    if(outsideBox(c,d,x0,z0,x1,z1))continue
    if(intersection(a,b,c,d))return true
    if(clearance && (segmentDistance(c[0],c[1],a,b)<clearance || segmentDistance(a[0],a[1],c,d)<clearance ||
      segmentDistance(b[0],b[1],c,d)<clearance))return true
  }
  return inside(a[0],a[1],p)
}
function touches(p,q) {
  if (inside(q[0][0],q[0][1],p)) return true
  for (let i=0;i<p.length;i++) if (lineHits(p[i],p[(i+1)%p.length],q)) return true
  return false
}
function adjoins(p,q){
  return touches(p,q) || p.some(t=>nearRing(q,t[0],t[1],1.2)) || q.some(t=>nearRing(p,t[0],t[1],1.2))
}
function recreation(x,z){
  return (x-1399)**2/66**2+(z-1064)**2/106**2<1 || (x-1587)**2+(z-918)**2<20**2 ||
    (x-1656)**2+(z-1436)**2<20.5**2 || (x-1699)**2+(z-1853)**2<19.82**2 || (x-1476)**2+(z-46)**2<14.5**2 || (x-1494)**2+(z-324)**2<20.96**2 ||
    (x-1523)**2+(z-561)**2<7.34**2 ||
    x>1896 && x<2104 && z>-84 && z<69 ||
    x>1677 && x<1782 && z>-353 && z<-230 ||
    x>1527 && x<1576 && z>-160 && z<-122 ||
    x>2188 && x<2367 && z>91 && z<264 ||
    x>2430 && x<2506 && z>184 && z<269 ||
    (x-2521)**2+(z-184)**2<18.6**2 ||
    x>4962 && x<5003 && z>-85 && z< -54 ||
    x>91 && x<157 && z>829 && z<864 ||
    x>-544 && x<-460 && z>-213 && z<-142 ||
    x>2043 && x<2090 && z>-1304 && z<-1251 ||
    x>1649 && x<1807 && z>1003 && z<1178 ||
    x>2998 && x<3119 && z>1584 && z<1692 ||
    x>-907 && x<-885 && z>92 && z<137
}
// A covered way can cross the polygon of a building in OSM. Retain the upper
// storeys and cut only the piece of the ground floor used by the passage.
export function inPassage(b,x,z,r=0) {
  for(const entry of b.passages) {
    if(segmentDistance(x,z,entry.a,entry.b)<=entry.width-r)return true
  }
  return false
}
function inCourtyard(holes,x,z,r){
  for(const ring of holes){
    if(inside(x,z,ring) && (!r || !nearRing(ring,x,z,r)))return true
  }
  return false
}
// Tras descartar por el rectángulo, comprobar la altura, los pasos y el contorno.
function ocupaEdificio(b,x,z,r,y){
  // Las terrazas a ras de ladera se cierran sólo con sus muros y petos.
  if(b.height<y || b.walkableRoof || b.minHeight>y+(y>1?.25:1.9))return false
  if(b.passages && y<b.clearance-.28 && inPassage(b,x,z,r))return false
  if(b.holes && inCourtyard(b.holes,x,z,r))return false
  const p=b.points
  return inside(x,z,p) || r && nearRing(p,x,z,r)
}

// Al situar puertas y comercios los contornos están fijos. Conservar
// sólo las últimas cuatro celdas permite consultar las dos aceras y las
// esquinas sin copiar toda la ciudad. El orden resuelve los solapes.
export function consultaDePortales(blocks){
  const ultimas=Array.from({length:4},()=>({}))
  let turno=0
  return (x,z,r=0)=>{
    const lista=blocks.cell(x,z)
    if(!lista.length)return null
    let limites
    for(const c of ultimas)if(c.lista===lista){limites=c.limites;break}
    if(!limites){
      const c=ultimas[turno]
      turno=(turno+1)%ultimas.length
      c.lista=lista
      if(!c.limites || c.limites.length<lista.length*4)c.limites=new Float64Array(lista.length*4)
      limites=c.limites
      for(let i=0,k=0;i<lista.length;i++,k+=4){
        const b=lista[i]
        limites[k]=b.x0
        limites[k+1]=b.x1
        limites[k+2]=b.z0
        limites[k+3]=b.z1
      }
    }
    for(let i=0,k=0;i<lista.length;i++,k+=4){
      if(x<limites[k]-r || x>limites[k+1]+r || z<limites[k+2]-r || z>limites[k+3]+r)continue
      const b=lista[i]
      if(ocupaEdificio(b,x,z,r,0))return b
    }
    return null
  }
}

function estimateHeight(x,z,r,b) {
  if (b.height) return b.height
  if (b.type==='greenhouse') return 3.442+r()*1.037
  if (/garage|shed|hut|kiosk|service/.test(b.type)) return 3.4
  if (b.type==='transformer_tower') return 6.2
  if (/warehouse|industrial|retail|commercial/.test(b.type)) return 6+r()*5
  if (/church|cathedral/.test(b.type)) return 16+r()*6
  let min=3,max=7
  if(molinosLow(x,z))return (r()<.571?3.53:r()<.723?6.68:10.1)+r()*.421
  if(isRegiones(x,z))return (r()<.695?3.5:6.63)+.56*r()
  if (isChanca(x,z)) {min=1;max=2}
  else if (historic(x,z)) {min=2;max=4}
  else if (x<-825 || z<-1830 || x>3350) {min=1; max=3}
  else if (z>900 && x>950 && x<1800) {min=4;max=9}
  else if (z>650 && x<1050) {min=2;max=4}
  else if (z<0 && z>-1000 && x>1680) {min=2;max=5}
  else if (x<180 && z<0) {min=2;max=5}
  return 3.2*(min+Math.floor((max-min+1)*r()))+.7
}

export class City {
  constructor(map) {
    if(map)for(const _ of this.prepare(map)){}
  }
  *prepare(map) {
    this.map=map
    // Recognise a complete city extract by the surveyed store footprint.
    // Small custom imports still use the general-purpose landmark fitter.
    this.survey=inAlmeria(map)
    this.net=new Network()
    const streets=this.survey?yield* surveyRoads(map):map
    yield* this.net.prepare(streets,this.survey)
    yield [54,'Preparando el relieve…']
    const land=new Terrain()
    yield* land.build(map,this.survey)
    this.land=land
    yield
    if(this.survey || map.source==='local')yield* land.channel.separarPasos(this.net)
    if(this.survey){
      precinctSurfaces(this.land)
      this.land.ascent=!!this.land.heights?.mdt
    }
    yield
    const grades=new StreetGrades()
    yield* grades.build(this.net.edges,this.land)
    this.land.grades=grades
    // Perfiles independientes en los dos niveles del puente.
    if(land.channel.pistas?.length){
      yield
      const pistas=new StreetGrades()
      yield* pistas.build(land.channel.pistas,land,(x,z)=>rasanteVado(this,x,z))
      land.channel.firme=pistas
    }
    this.birdWalk=birdWalkPlan(this)
    this.vega=vegaPlan(this)
    this.litoral=shorePlan(this)
    this.nueva=nuevaPlan(this)
    this.quemadero=marketWalkPlan(this)
    yield
    this.blocks=new Grid(40)
    this.buildings=[]
    this.reserved=[]
    this.entrances=new Map()
    this.features=new Grid(56)
    this.fixtures=new Grid(56)
    this.obstacles=new Grid(36)
    // Desde la primera caja de un articulado hay que ver hasta
    // el extremo del remolque, incluso al cruzar el borde de celda.
    this.parkedCars=new Grid(20)
    this.streetProps=[]
    this.halls=[]
    this.hallIndex=null
    this.courts=[]
    this.transit=[]
    this.pitches=[]
    this.steps=new Grid(18)
    this.ceilings=new Grid(24)
    // Cubiertas ligeras sobre la calzada que la cámara amplia debe salvar.
    this.canopies=[]
    this.vendors=[]
    this.parking=new Map()
    if(this.survey)azanaKerbs(this)
    this.rail=new Grid(44)
    for (const line of map.rail)for (let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i]
      this.rail.insert({a,b},bounds([a,b]),4)
    }
    yield [56,'Trazando los edificios…']
    yield* this.makeBuildings()
    if(this.survey){
      yield [59,'Completando las manzanas…']
      yield* fillBlocks(this,special)
      manzanaMerced(this)
      yield
      barrioRegiones(this)
    }
    if(map.source==='local')cultivate(this)
    yield [61,'Colocando los árboles y las señales…']
    yield* this.makeProps()
    yield
    senalesTren(this)
    this.net.asfaltada=(x,z)=>asfaltada(this,x,z)
    yield
    yield* assignServices(this)
  }
  addBuilding(b,box) {
    const r=random(seedAt(box.cx,box.cz))
    const minHeight=b.minHeight||0
    const height=Math.max(minHeight+(b.part && b.height>minHeight?.5:2.35),estimateHeight(box.cx,box.cz,r,b))
    const obj={...box,points:b.points,height,minHeight,seed:seedAt(box.cx,box.cz),type:b.type || 'yes',name:b.name || ''}
    if(!b.height && !b.levels)obj.guessed=true
    if(this.survey && !b.roof)obj.roofPaint=roofPaint(box.cx,box.cz)
    if(b.levels!=null){
      obj.era=b.era
      obj.levels=b.levels
      if(b.crowns)obj.plinth=true
      if(b.datum)obj.datum=b.datum
      if(b.sourceHeight!=null)obj.sourceHeight=b.sourceHeight
    }
    if(b.party)obj.party=b.party
    if(b.style!=null)obj.style=b.style
    if(b.roof){obj.roof=b.roof;obj.rise=roofRise(b,height)}
    if(b.holes?.length)obj.holes=b.holes.map(h=>area(h)*area(obj.points)>0?h.slice().reverse():h)
    if (this.map.source!=='local' && !minHeight && b.type) {
      for (const e of this.net.grid.scan(box.x0,box.z0,box.x1,box.z1)) {
        const path=e.road.foot, clearance=path?.408:1.04
        if (Math.max(e.a[0],e.b[0])+clearance<box.x0 || Math.min(e.a[0],e.b[0])-clearance>box.x1 ||
          Math.max(e.a[1],e.b[1])+clearance<box.z0 || Math.min(e.a[1],e.b[1])-clearance>box.z1) continue
        if (!lineHits(e.a,e.b,b.points,clearance)) continue
        const width=path?clamp(e.road.width/2,.92,2.1):clamp(e.road.width/2,1.96,9)
        ;(obj.passages??=[]).push({a:e.a,b:e.b,width})
        obj.clearance=Math.max(obj.clearance||0,path?3.1:4.15)
        obj.height=Math.max(obj.height,obj.clearance+2.6+(obj.rise||0))
      }
    }
    if(this.survey && !b.height && !b.part)casetaDeParque(this,obj)
    this.blocks.insert(obj,box,4)
    this.buildings.push(obj)
    if(b.crowns)addUpperFloors(this,b,obj)
  }
  *makeBuildings() {
    // Simple 3D Buildings with explicit wings already carry their own
    // structure. Use the secondary survey on original single footprints.
    const original=this.survey?new WeakSet(this.map.buildings):null
    let num=0
    const shapes=yield* volumeSteps(this.map.buildings)
    yield
    for (const shape of shapes) {
      if(++num%384===0)yield
      const b=original?.has(shape)?surveyedBuilding(shape):shape
      const box=bounds(b.points)
      if (box.x1-box.x0>480 || box.z1-box.z0>480) continue
      // El Catastro aún describe el antiguo ambulatorio del 18 de
      // Julio, demolido. La tapia se traza desde la Plaza de la Concordia.
      if(this.survey && b.type==='public' && !b.name && b.points.length===10 &&
        Math.hypot(box.cx-482.82,box.cz+236.64)<.15)continue
      // El polígono del teatro al aire libre del Ferial delimita el
      // vallado, no un edificio. Se conserva para trazar el recinto.
      if(this.survey && b.type==='yes' && Math.hypot(box.cx-2958.54,box.cz-720.47)<.15 &&
        b.points.length>50 && !b.minHeight && !b.name){
        this.solarFerial=b.points
        continue
      }
      // El campo de Indalarco está al aire libre. Sus módulos cubiertos
      // y la valla se sitúan a partir de este perímetro.
      if(this.survey && b.name==='Club Indalarco' && Math.hypot(box.cx-7095.26,box.cz+730.14)<.2 && !b.minHeight){
        this.solarIndalarco=b.points
        continue
      }
      // La planta baja y los volúmenes del tejado de Montserrat forman
      // un solo templo hueco. Sus paredes se levantan en el mismo solar.
      if(this.nueva?.parish && b.name===parishName && Math.hypot(box.cx-967.28,box.cz-79.33)<24)continue
      if(this.nueva?.justice && b.name===courtName && Math.hypot(box.cx-919.82,box.cz+1.16)<24)continue
      if(this.nueva?.cooperative && b.type==='school' && Math.hypot(box.cx-1097.49,box.cz-70.77)<.18)continue
      if(this.survey && (villaHomes(box.cx,box.cz) || generalifePlot(box.cx,box.cz) || academicPlot(box.cx,box.cz) || beachStructures(box.cx,box.cz) || hospitalPlot(box.cx,box.cz) || torreParcel(box.cx,box.cz)))continue
      if(this.survey && (len2(box.cx-3021.63,box.cz-1659.76)<3.64 || len2(box.cx-2383.385,box.cz+42.805)<2.31))continue
      if(this.survey && box.cx< -687 && box.cx> -862 && box.cz<7 && box.cz> -44 &&
        bajoFernandez(this,b,box))continue
      if(special(box.cx,box.cz) || this.survey && (len2(box.cx-1485.7,box.cz+1562.87)<18 ||
          len2(box.cx-1851.63,box.cz+1112.39)<1.9 || len2(box.cx-206.95,box.cz+761.91)<37 || len2(box.cx-1897.15,box.cz+263.217)<1.76 ||
          len2(box.cx-1895.83,box.cz+219.13)<1.75 || /mercado de plaza pavía/i.test(b.name)||box.cx> -352 && box.cx< -239 && box.cz> -84 && box.cz<18 ||
          /Catedral de la Encarnaci|Ayuntamiento de Almer/i.test(b.name))){
        if(this.map.source!=='local')this.reserved.push({b,box})
        continue
      }
      this.addBuilding(b,box)
    }
    if (this.map.source!=='local' && this.map.buildings.length>100) return
    const plazas=this.map.source==='local' && solaresPlazas()
    const list=this.net.edges.filter(e=>e.len>=9 && e.road.hw!=='track' && e.road.hw!=='motorway')
    list.sort((a,b)=>(b.road.major-a.road.major) || (b.len-a.len))
    for (const e of list) {
      // The same block keeps its frontage as streets are added elsewhere.
      const r=random(seedAt(...e.a)^Math.imul(seedAt(...e.b),173))
      const mid=along(e.a,e.b,.5), [x,z]=mid
      if ((x>3320 && x<4490) || z<-3000 || (x<-1750 && z>280)) continue
      if (x>3440 && z<-500) continue
      if (z>300 && x<0 && this.land.type(x,z)===SURFACE.quay) continue
      const old=historic(x,z), promenade=e.road.name.startsWith('Paseo Marítimo')
      const target=old?10:17
      const count=Math.max(1,Math.floor(e.len/target+.35))
      const spacing=e.len/count
      for (const s of [-1,1]) {
        if (promenade && s>0) continue
        for (let i=0;i<count;i++) {
          // Un solo tramo largo puede generar decenas de parcelas.
          if(++num%384===0)yield
          const center=along(e.a,e.b,(i+.5)/count)
          if (special(...center,4) || (x>3180 && r()<.43)) continue
          const pad=e.road.width/2+(promenade?3.5:sidewalk(e.road)+.48)+r()*(old?.55:1.6)
          const shrink=old?.3:.5
          let w=spacing-shrink, dep=old?8+r()*5:11+r()*8
          for (let k=0;k<3 && w>5.6;k++) {
            const middle=offset(center,s*(pad+dep*.5),0,e.yaw)
            if (special(...middle,Math.min(w,dep)*.54)) break
            const land=this.land.type(...middle)
            if (land!==SURFACE.town) break
            const points=[[pad,-w/2],[pad+dep,-w/2],[pad+dep,w/2],[pad,w/2]].map(([u,v])=>offset(center,u*s,v,e.yaw))
            const box=bounds(points)
            if (this.available(points,box,e)) {
              if(plazas && [...plazas.scan(box.x0,box.z0,box.x1,box.z1)].some(p=>touches(points,p)))break
              if (area(points)<0) points.reverse()
              this.addBuilding({points},box)
              break
            }
            w*=.79; dep*=.84
          }
        }
      }
    }
  }
  // The bounding boxes reserved for landmarks include neighbouring buildings
  // in the old city. Restore those footprints, and the original building if a
  // custom design could not be placed without obstructing a mapped street.
  *restoreBuildings() {
    let count=0
    for (const {b,box} of this.reserved) {
      if(++count%128===0)yield
      const {x0,x1,z0,z1,cx:x,cz:z}=box
      if ((this.survey && x>-887 && x< -465 && z>-201 && z< -12) || (x>-861 && x<-516 && z>-202 && z<2) ||
        (x-2545)**2/55**2+(z+4)**2/80**2<1 || len2(x-this.land.arena.x,z-this.land.arena.z)<24)continue
      let occupied=false
      for (const other of this.blocks.scan(x0,z0,x1,z1)){
        if (!other.monument || other.x0>=x1 || other.x1<=x0 || other.z0>=z1 || other.z1<=z0)continue
        if(touches(b.points,other.points) || inside(...b.points[0],other.points)){occupied=true;break}
      }
      if(occupied)continue
      for(const obj of this.obstacles.rect(x0,z0,x1,z1)){
        if(obj.type==='wall' && inside(obj.x,obj.z,b.points)){occupied=true;break}
      }
      if(!occupied)this.addBuilding(b,box)
    }
    this.reserved.length=0
    yield
    yield* this.bajarCasetas()
    yield* finishBlocks(this)
    yield* this.despejarEdificios()
  }
  // Una huella mínima y suelta, sin altura en el mapa, es una caseta. Las
  // piezas adosadas a un bloque conservan la suya.
  *bajarCasetas(){
    let count=0
    for(const b of this.buildings){
      if(++count%1024===0)yield
      if(!b.guessed || b.height<7.5 || Math.abs(area(b.points))>=60)continue
      // Tampoco sobresale más de una planta de lo que tiene al lado.
      let next=0
      for(const other of this.blocks.scan(b.x0-1.5,b.z0-1.5,b.x1+1.5,b.z1+1.5))if(other!==b && adjoins(b.points,other.points))next=Math.max(next,other.height)
      b.height=Math.min(b.height,(next?next+3.2:3.4)+b.minHeight)
    }
  }
  // Los edificios recuperados pueden caer sobre objetos ya colocados.
  *despejarEdificios(){
    const keep=o=>{
      if(o.y!=null || !/^(tree|palm|lamp|sign|bench)$/.test(o.type))return true
      // Los árboles del mapa tampoco crecen dentro de un recinto cubierto.
      const roofed=/^(tree|palm)$/.test(o.type) && this.hallAt(o.x,o.z)
      const b=!roofed && this.buildingAt(o.x,o.z)
      if(!roofed && (!b || b.monument))return true
      const box={x0:o.x,z0:o.z,x1:o.x,z1:o.z}
      this.features.remove(o,box)
      if(o.radius)this.obstacles.remove(o,box,o.radius+4)
      return false
    }
    let end=0
    const list=this.streetProps
    for(let i=0;i<list.length;i++){
      if(keep(list[i]))list[end++]=list[i]
      if(i%1024===1023)yield
    }
    list.length=end
  }
  available(p,box,e) {
    for(const pt of p)if(this.land.water(pt[0],pt[1]))return false
    if(e)for(const other of this.reserved){
      const o=other.box
      if(o.x0>box.x1 || o.x1<box.x0 || o.z0>box.z1 || o.z1<box.z0)continue
      if(touches(p,other.b.points))return false
    }
    if(e)for(const rail of this.rail.rect(box.x0,box.z0,box.x1,box.z1)){
      if(lineHits(rail.a,rail.b,p,3.8))return false
    }
    for (const other of this.net.grid.scan(box.x0,box.z0,box.x1,box.z1)) {
      if (other===e) continue
      const pad=other.road.width/2+(other.road.foot?.42:1.05)
      if (Math.max(other.a[0],other.b[0])+pad<box.x0 || Math.min(other.a[0],other.b[0])-pad>box.x1 ||
        Math.max(other.a[1],other.b[1])+pad<box.z0 || Math.min(other.a[1],other.b[1])-pad>box.z1) continue
      if (lineHits(other.a,other.b,p,pad)) return false
    }
    for (const other of this.blocks.scan(box.x0,box.z0,box.x1,box.z1)) {
      if (other.x0>box.x1 || other.x1<box.x0 || other.z0>box.z1 || other.z1<box.z0) continue
      if(other.holes?.some(ring=>p.every(q=>inside(...q,ring))))continue
      if (touches(p,other.points)) return false
    }
    return true
  }
  solid(x,z,w,d,yaw=0,height=20) {
    const points=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>offset([x,z],u,v,yaw))
    this.solidShape(points,height)
  }
  solidShape(points,height) {
    const box=bounds(points)
    this.blocks.insert({...box,points,height,monument:true},box,5)
  }
  // Stair treads and low landings are surfaces the walker can stand on.
  addStep(x,z,width,depth,a,y,profile=null){
    const c=Math.cos(a),s=Math.sin(a),w=width*.5,d=depth*.5
    const du=w*Math.abs(c)+d*Math.abs(s),dv=w*Math.abs(s)+d*Math.abs(c)
    this.steps.insert({x,z,w,d,c,s,y,profile},{x0:x-du,z0:z-dv,x1:x+du,z1:z+dv})
  }
  stepAt(x,z){
    let h=null
    for(const t of this.steps.cell(x,z)) {
      const u=x-t.x,v=z-t.z
      const a=u*t.c+v*t.s,b=v*t.c-u*t.s
      if(Math.abs(a)>t.w || Math.abs(b)>t.d)continue
      const dy=t.profile?t.profile(a,b):0
      if(dy!=null && (h===null || h<t.y+dy))h=t.y+dy
    }
    return h
  }
  // A camera trailing a vehicle should stay under low canopies. Keep the
  // ceiling separate from steps so the same space remains open for walking.
  addCeiling(x,z,width,depth,a,y,soportal=false){
    const c=Math.cos(a),s=Math.sin(a),w=width*.5,d=depth*.5
    const du=w*Math.abs(c)+d*Math.abs(s)+8,dv=w*Math.abs(s)+d*Math.abs(c)+8
    this.ceilings.insert({x,z,c,s,w,d,y,soportal},{x0:x-du,z0:z-dv,x1:x+du,z1:z+dv})
  }
  belowCeiling(x,z,eye,base){
    for(const roof of this.ceilings.cell(x,z)){
      if(base>roof.y-.12)continue
      const u=x-roof.x,v=z-roof.z
      const margin=Math.max(0,Math.abs(u*roof.c+v*roof.s)-roof.w,Math.abs(v*roof.c-u*roof.s)-roof.d)
      eye=Math.min(eye,roof.y-.418+margin*.73)
    }
    return eye
  }
  // Para cada apoyo sólo hay que consultar las salas de la celda del pie.
  // El orden de inserción decide qué suelo usar si se solapan dos salas.
  indexHalls(){
    const grid=new Grid(128)
    for(const r of this.halls){
      const c=Math.abs(r.cos),s=Math.abs(r.sin)
      const u=r.w*c+r.d*s,v=r.w*s+r.d*c
      // Cubrir también la celda contigua si el giro deja una esquina en el límite.
      grid.insert(r,{x0:r.x-u,x1:r.x+u,z0:r.z-v,z1:r.z+v},1e-8)
    }
    this.hallIndex={grid,halls:this.halls,count:this.halls.length}
  }
  hallAt(x,z,range=0) {
    let list=this.halls
    // La cámara puede buscar más allá de la celda. Durante la preparación
    // de la ciudad también pueden añadirse salas después de una consulta.
    if(!range && list.length){
      const index=this.hallIndex
      if(index?.halls!==list || index.count!==list.length)this.indexHalls()
      const {grid}=this.hallIndex
      list=grid.cells.get(grid.key(x,z))
      if(!list)return
    }
    for(let i=0;i<list.length;i++){
      const r=list[i],u=x-r.x,v=z-r.z
      if(Math.abs(u*r.cos+v*r.sin)<r.w+range && Math.abs(v*r.cos-u*r.sin)<r.d+range)return r
    }
  }
  // Fit a landmark to a vacant plot. On imports the road layout takes priority.
  site(x,z,w,d,yaw=0,range=12){
    const points=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
    const test=(u,v)=>{
      const pts=points.map(([a,b])=>offset([u,v],a,b,yaw))
      return this.available(pts,bounds(pts),null)
    }
    if(test(x,z))return [x,z]
    for(let i=2;i<=range;i+=2){
      for(let j=0;j<i*3;j++){
        const a=j*Math.PI*2/(i*3),u=x+i*Math.cos(a),v=z+i*Math.sin(a)
        if(test(u,v))return [u,v]
      }
    }
    return null
  }
  buildingAt(x,z,r=0,y=0) {
    for(const b of this.blocks.cell(x,z)){
      if(x<b.x0-r || x>b.x1+r || z<b.z0-r || z>b.z1+r)continue
      if(ocupaEdificio(b,x,z,r,y))return b
    }
    return null
  }
  // Luminarias cuya carcasa ya está en la malla de un edificio.
  fixture([x,z],y,power){
    this.fixtures.insert([x,y,z,power],{x0:x,z0:z,x1:x,z1:z})
  }
  prop(type,x,z,yaw=0,radius=0,height=0,variant=0) {
    // Taxis queue at signed ranks or circulate in the traffic simulation.
    if(type==='parked' && variant===9)variant=0
    const obj={type,x,z,yaw,radius,height,variant,seed:seedAt(x,z)}
    const box={x0:x,z0:z,x1:x,z1:z}
    this.features.insert(obj,box)
    this.streetProps.push(obj)
    if (radius) this.obstacles.insert(obj,box,radius+4)
    if(type==='parked')this.parkedCars.insert(obj,box,17)
    return obj
  }
  // Más de unos 15 grados bajo la huella de un coche aparcado.
  inclinado(x,z,yaw){
    const y=(u,v)=>this.land.base(...offset([x,z],u,v,yaw))
    return Math.max(Math.abs(y(0,-1.21)-y(0,1.21))/2.42,Math.abs(y(.821,0)-y(-.821,0))/1.642)>.268
  }
  objectAt(x,z,r,aparcamientos=true) {
    for (const obj of this.obstacles.cell(x,z)) {
      if(obj.type==='parked'){
        if(!aparcamientos || obj.departed)continue
        const c=Math.cos(obj.yaw),s=Math.sin(obj.yaw),u=x-obj.x,v=z-obj.z
        const side=Math.max(0,Math.abs(c*u+s*v)-.94)
        const end=Math.max(0,Math.abs(c*v-s*u)-2.15)
        if(side*side+end*end<r*r)return obj
      }else if ((obj.x-x)**2+(obj.z-z)**2 < (r+obj.radius)**2) return obj
    }
    return null
  }
  *makeProps() {
    this.plazaAjardinada=planoPlazas(this)
    this.plazaEspana=this.survey && plazaEspanaPlan(this)
    const garden=this.birdWalk?.garden
    const onCrossing=(x,z)=>this.birdWalk?.onCrossing?.(x,z) || this.vega?.onCrossing?.(x,z) || this.vega?.onPavement?.(x,z) ||
      this.litoral?.onCrossing?.(x,z) || this.nueva?.onCrossing?.(x,z) ||
      this.quemadero?.onCrossing(x,z) || this.quemadero?.onPavement(x,z)
    const trees=new Grid(12)
    const plant=(x,z,palm,h)=>{
      if((this.survey || this.map.source==='local') && pistaBarras(this.survey,x,z))return
      // Llevar los alcorques que caían en los accesos del Katiuska y de
      // San Pedro al extremo del paño antes de reservar las tres rejillas.
      if(this.survey){
        // La copa del extracto coincide con el cuerpo del campanario.
        if(Math.abs(x-1164.58)<.02 && Math.abs(z+482.745)<.02)return
        if(Math.abs(x+986.6693)<.01 && Math.abs(z-210.0802)<.01){
          x=-989.73
          z=210.73
        }else if(Math.abs(x+79.5489)<.01 && Math.abs(z-23.945)<.01){
          x=-80.43
          z=29.18
        }else if(Math.abs(x-627.264)<.01 && Math.abs(z-670.039)<.01){
          // Alinear la copa con los árboles al norte de la cisterna.
          x=624.171
          z=664.326
        }
      }
      if(onCrossing(x,z) || this.plazaAjardinada?.(x,z) || gardenPlot(this.vega,x,z) || coastalGardens(this.litoral,x,z) || nuevaGarden(this.nueva,x,z))return
      if(this.survey && customGardens(x,z) || this.map.source==='local' && len2(x-2204,z-273)<16.14)return
      if(this.map.source==='local' && recreation(x,z))return
      if(this.map.source==='local' && x>1071 && x<1125 && z> -688 && z< -606)return
      if(this.land.annex && Math.abs(x-this.land.annex.x)<65 && Math.abs(z-this.land.annex.z)<93)return
      if((x-693)**2+(z-373)**2<12**2)return
      if(this.land.channel.edge(x,z)<16)return
      if(x>-50 && x<400 && z>703 && z<1022){
        for(let i=1;i<cablePath.length;i++)if(segmentDistance(x,z,cablePath[i-1],cablePath[i])<6.22)return
      }
      // The cathedral square gets its own alignment of date palms.
      if(Math.abs(x+299)<38 && z>131 && z<173)return
      if(this.map.source==='local' && ((Math.abs(x+301)<5 && z>80 && z<134) ||
        (x>124 && x<136 && z>-143 && z<-73) || (x>527 && x<563 && z>648 && z<678)))return
      if (this.land.water(x,z) || this.buildingAt(x,z,.55) || this.net.surface(x,z,.3)) return
      for (const p of trees.cell(x,z)) if (len2(p.x-x,p.z-z)<4.4) return
      const obj=this.prop(palm?'palm':'tree',x,z,0,.24,h)
      trees.insert(obj,{x0:x,x1:x,z0:z,z1:z},4.4)
    }
    let stops=0
    for(const [x,z,name,ref,course,estimated] of cityPlatforms(this)){
      if(++stops%128===0)yield
      // A stop on the far edge of a wide avenue may be closer to a
      // side street geometrically. Compare the platform to the kerb.
      const avenue=ref && this.net.nearest(x,z,{drive:true,radius:13,filter:e=>e.road.major &&
        !e.road.private && !e.road.roundabout && e.road.width>=5.89})
      const snap=course?.snap||(avenue && avenue.d<avenue.e.road.width*.5+4.53?avenue:
        this.net.nearest(x,z,{drive:true,radius:14,filter:e=>!e.road.private && e.road.width>=4.5}) ||
        this.net.nearest(x,z,{drive:true,radius:17,filter:e=>!e.road.private && !e.road.parking && e.road.width>=3.9}))
      if(!snap)continue
      const {e}=snap
      const side=course?.side||(e.road.oneway || (x-snap.x)*(-e.dz)+(z-snap.z)*e.dx>=0?1:-1)
      const yaw=e.yaw+(side<0?Math.PI:0)
      const verge=e.road.width*.5
      let built=false
      const candidates=[[1.5,0],[1.5,4],[1.5,-4],[1.5,8],[1.5,-8],[1.5,12],[1.5,-12]]
      if(ref)for(const lateral of [1.01,2.1,3.8,5.11,6.419,7.441,8.231]){
        for(const depth of [0,-2.36,2.36,4.78,-4.78])candidates.push([lateral,depth])
      }
      for(const [sidewalk,delta] of candidates){
        const [u,v]=offset([snap.x,snap.z],verge+sidewalk,delta,yaw)
        if(this.net.surface(u,v,ref?.321:.78)|| this.land.water(u,v)||this.buildingAt(u,v,.65)||this.objectAt(u,v,1.19))continue
        const obj=this.prop('busStop',u,v,yaw,.118,3)
        obj.stopName=name||e.road.name
        if(e.orbera || e.rambla)obj.centro=true
        const shelter=offset([u,v],.92,1.96,yaw)
        const hospital=+ref===22 && (this.survey || this.map.source==='local')
        if((e.road.major || hospital) && this.site(...shelter,1.45,3.8,yaw,0)){
          obj.shelter=true
          for(const d of [1,3.12]){
            const pos=offset([u,v],1.28,d,yaw)
            if(!this.net.surface(...pos,.48))this.prop('wall',...pos,yaw,.22,2.38)
          }
        }
        stopFor(this,snap,side,delta,ref,name,obj,estimated)
        built=true
        break
      }
      if(!built && ref)stopFor(this,snap,side,0,ref,name,null,estimated)
    }
    yield
    let planted=0
    for (const [x,z] of this.map.trees) {
      if(++planted%768===0)yield
      const r=random(seedAt(x,z))
      plant(x,z,z>480?r()<.78:r()<.25,6+r()*5)
    }
    for (const e of this.net.edges) {
      if(e.id%256===0)yield
      if (e.len<8 || e.road.hw==='motorway' || e.road.hw==='track' || e.road.parking) continue
      const rng=random(seedAt(...e.a)+Math.imul(seedAt(...e.b),23))
      const {road}=e
      if(this.map.source==='local' && road.foot && e.a[0]>2810 && e.a[0]<3170 && e.a[1]>77 && e.a[1]<1150)continue
      if(isPaseo(road)){paseoProps(this,e);continue}
      // La fachada y las jardineras del mercado llegan a las dos
      // bandas de arbolado que generaría la calle circundante.
      if(e.ulpiano || this.survey && (road.name==='Plaza Doctor Antonio Villaespesa' || road.name==='Calle Poeta Villaespesa'))continue
      if(e.reyes && road.foot && e.plataforma)continue
      if(e.a[0]< -1920 && e.b[0]< -1920 && road.name==='Carretera de Málaga')continue
      const palms=/Marítimo|Rambla|Almería|Cabo de Gata|Federico García Lorca|Mediterráneo|Reina Regente|Nicolás Salmerón|del Parque|Nueva Almería/.test(road.name)
      const pedestrian=road.foot && road.width>3.5
      if(this.map.source==='local' && road.foot && road.name==='Plaza de Pavía')continue
      if(pedestrian && road.name==='Rambla de Almería' && Math.min(e.a[1],e.b[1])<688 && Math.max(e.a[1],e.b[1])>560)continue
      if (road.foot && !pedestrian) continue
      const both=road.major || pedestrian
      // Aunque Pedro Jover sea un eje de paso, entre la Reina y
      // General Luque las señales van en una acera de calle estrecha.
      const verge=road.width/2+(pedestrian?.6:road.major && !road.jover?1.56:1.03)
      for (const s of [-1,1]) {
        if(road.vilches && s<0)continue
        const otherSide=!both && s<0
        // En Gregorio Marañón los alcorques y las farolas van en la
        // misma franja, dejando libre la acera de los pares del 32 al 42.
        const paresAltamira=e.andenAltamira && s<0 && e.len>52
        if(otherSide && (road.oneway || road.foot || !e.from.junction)) continue
        const cycle=road.cycle?.[s<0?0:1]
        const base=(alongM,extra=0)=>offset(e.a,(cycle?Math.max(verge,road.width/2+3.46):verge+extra)*s,-alongM,e.yaw)
        const sidewalkFree=([x,z],margen=.65)=>!(this.survey && (medianPools(x,z) || beachWalk(x,z))) && !(this.map.source==='local' && ((x-2453)**2+(z-210)**2<10**2)) && !this.land.water(x,z) && !this.buildingAt(x,z,.48) &&
          !this.net.surface(x,z,margen) && !this.objectAt(x,z,.85) && !onCrossing(x,z)
        const interval=palms?14:road.major?18:26
        if(!otherSide)for (let d=7+rng()*4;d<e.len-4;d+=interval) {
          const p=base(d,paresAltamira?.371:0)
          if (pedestrian || palms || (road.width>5 && rng()<.49)) {
            const isPalm=palms || (p[1]>530 && rng()<.59)
            const altura=isPalm?7.2+rng()*4:5.7+rng()*3
            // Conservar los pies cartografiados. La alineación de Orberá
            // y la acera de los colegios tienen su propio arbolado.
            const reservar=e.rambla && this.survey?e.dz<0 || andenRambla(...p):accesoCentro(e,...p)
            if(!reservar)plant(...p,isPalm,altura)
          }
          if (pedestrian && rng()<.33) {
            const t=base(d+4,1)
            if (sidewalkFree(t) && !(this.survey && customGardens(...t))) this.prop('bench',...t,e.yaw+s*Math.PI/2,.45)
          }
        }
        // En estas calles las farolas se alinean con los alcorques.
        if(!otherSide && !e.rueda && !e.reyes && !e.sanLeonardo && !e.luzEnFachada)for (let d=12;d<e.len-6;d+=road.major?30:37) {
          let p=base(d,e.north===s?4.669:paresAltamira?.371:-.38)
          if(onCrossing(...p))p=base(d-2.91,e.north===s?4.669:-.38)
          if (sidewalkFree(p) && !(this.survey && approachSpace(...p)) && !inTaxiQueue(...p) && !(this.survey && len2(p[0]-4097,p[1]-10)<4.1) && !(this.survey && ((Math.abs(p[0]-991)<5.4 || Math.abs(p[0]-1002)<5.3) && Math.abs(p[1]-39)<11))) this.prop('lamp',...p,e.yaw-s*Math.PI/2,.12,road.major?7.5:5.3)
        }
        if(!road.foot && (e.len>5 || e.midSignals)){
          const n=s===1?e.to:e.from
          const signalAt=(d,phase,isLight)=>{
            // At a hairpin a long vehicle can sweep the inside of a
            // nominal pavement. Set roadside signs back on the approach.
            const sharp=!isLight && road.oneway && n.edges.some(out=>{
              if(out===e || out.road.foot || out.road.width<4.2 || out.road.oneway && out.to===n)return false
              const dir=out.from===n?1:-1
              return (e.dx*out.dx+e.dz*out.dz)*dir*s<-.66
            })
            if(sharp && e.len>n.radius+8.8)d-=s*4.4
            // Dejar libre la salida de los taxis antes del cruce.
            if(e.paradaTaxi && s===1)d+=1.108
            // Junto a la Compañía de María las señales comparten la
            // alineación de los bolardos para no partir la acera en dos.
            const setback=e.margenSenal?e.margenSenal-1.03:e.north===s?4.283:road.major?-.44:-.062
            let p=base(d,setback)
            if(onCrossing(...p)){
              d-=s*3.23
              if(d<0 || d>e.len)return
              p=base(d,setback)
            }
            if (sidewalkFree(p,e.margenSenal && e.margenSenal-.021)) {
              const minor=!road.major && n.axis?.road.width>road.width+1
              const sign=isLight?'signal':n.roundabout?'yield':minor?'stop':
                road.limit || e.id%5===1?'speed':road.name?'name':''
              if(!sign)return
              const signal=this.prop(isLight?'signal':'sign',...p,e.yaw+(s<0?Math.PI:0),.09,0,phase)
              if(isLight)(e.lightPosts??=[]).push({d,phase,reverse:s<0})
              signal.label=road.name
              if(e.orbera || e.rambla || e.moscardo || e.entornoDiputacion || e.travesiaPaseo ||
                this.survey && road.name==='Calle José Artés de Arcos')signal.centro=true
              signal.sign=sign
              signal.limit=road.limit||(road.major && road.lanes>=4?50:30)
              if(sign==='stop'||sign==='yield')e[s>0?'toSign':'fromSign']=sign
            }
          }
          if(!road.roundabout && (!road.oneway || s===1)){
            if((n.signal || n.junction && e.len>17) && e.len>n.radius+3.1)
              signalAt(s===1?e.len-n.radius-2.7:n.radius+2.7,signalPhase(e,n),n.signal)
            for(const d of e.midSignals||[])signalAt(d-s*2,e.id%16,true)
          }
          if(e.north===s || cycle || e.len<=17 || road.roundabout || road.kerbs?.[s<0?0:1]<0 || /^(motorway|trunk)/.test(road.hw))continue
          for (let d=15;d<e.len-14;d+=6.5+rng()*6) {
            if (rng()>.62 || road.width<5.5 || !road.major) continue
            const p=base(d,-.43)
            if(accesoCentro(e,...p))continue
            if(this.land.channel.edge(...p)<9)continue
            if (![d-2.27,d,d+2.27].every(t=>{
              const v=base(t,-.43)
              return sidewalkFree(v) && !this.objectAt(...v,1.52) && !this.buildingAt(...v,1.41)
            }))continue
            const style=Math.floor(rng()*12)
            if(paresAltamira || this.survey && approachSpace(...p))continue
            if(this.litoral?.entrances?.some(q=>distance(p,q)<7.16))continue
            if(this.inclinado(...p,e.yaw))continue
            this.prop('parked',...p,e.yaw+(s<0?Math.PI:0),1.26,1.53,style)
            if(!this.parking.has(e.id))this.parking.set(e.id,[])
            this.parking.get(e.id).push({s,start:d-2.99,end:d+2.99})
          }
        }
      }
    }
    yield
    for (const a of this.map.areas) {
      if (a.kind!=='park' || a===this.plazaEspana?.park || a===this.plazaEspana?.play ||
        a===garden?.park || a===garden?.play) continue
      const box=bounds(a.points), r=random(seedAt(box.cx,box.cz))
      const n=Math.min(900,Math.ceil((box.x1-box.x0)*(box.z1-box.z0)/119))
      for (let i=0;i<n;i++) {
        if(++planted%768===0)yield
        const x=box.x0+(box.x1-box.x0)*r(),z=box.z0+(box.z1-box.z0)*r()
        if (this.land.type(x,z)!==SURFACE.park || this.net.surface(x,z,1.3) || special(x,z)) continue
        if (this.survey && andenRambla(x,z))continue
        plant(x,z,r()<.25,5.5+r()*4.6)
      }
    }
  }
  collision(x,z,r=0.32,y=0,terrainOnly=false,nivel) {
    if (x<EXTENT[0]+2 || z<EXTENT[1]+2 || x>EXTENT[2]-2 || z>EXTENT[3]-2) return 'edge'
    if (this.land.water(x,z)) return 'water'
    if (x>2080 && x<5260 && this.land.channel.edge(x,z)<-1.6){
      const cross=this.net.surface(x,z,4.38)
      if(!cross || cross.delta>sidewalk(cross.e.road)+.48)return 'river'
      if(nivel!=null && this.land.channel.rampas && pasoCerrado(this,x,z,nivel))return 'river'
    }
    if (this.buildingAt(x,z,r,y)) return 'wall'
    if (!terrainOnly && this.objectAt(x,z,r)) return 'prop'
    return null
  }
  safeSpawn(x,z,drive=true,preferred=null,fits=null) {
    const pos=this.net.spawn(x,z,drive,preferred)
    if (!pos) return null
    const free=(x,z,yaw)=>{
      if (this.collision(x,z,drive?.94:.36)) return false
      return !drive || (!this.collision(...offset([x,z],0,1.45,yaw),.85) &&
        !this.collision(...offset([x,z],0,-1.45,yaw),.85) && (!fits || fits(x,z,yaw)))
    }
    if (free(pos.x,pos.z,pos.yaw)) return pos
    const edges=[...this.net.grid.near(x,z,120)].filter(e=>!drive || !e.road.foot)
    edges.sort((a,b)=>segmentDistance(x,z,a.a,a.b)-segmentDistance(x,z,b.a,b.b))
    for (const e of edges) {
      const p=nearest(x,z,e.a,e.b)
      for (const t of [p.t,.5,.25,.75,.05,.95]) {
        const [u,v]=along(e.a,e.b,t)
        if (free(u,v,e.yaw)) return {x:u,z:v,yaw:e.yaw,e}
      }
    }
    return null
  }
}
