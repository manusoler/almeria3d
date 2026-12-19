import { goletaDistrict } from './goleta-plan.js'
import { bounds, len2, offset, TAU } from './math.js'

// The main stadium is the origin of the sporting complex. The separate
// eight-lane oval is west of Tribuna. Positive z points towards the sea.
export const annex=[2343,-16,.076]
export const arena=[2272,169,-.246]
export const games=[2521,184]
export const alma=[2468,240,Math.PI-.25]
export const length=84.39, inner=36.5, width=1.22, outside=inner+8*width

// Antiguo recinto ferial, entre Adolfo Suárez y el Auditorio. En el
// plano local el eje del solar se desplaza para dejar paso a dos calles.
export const ferial=[1709.5,1547.3,1.435]
export const ferialLocal=[1729,1552.5,1.435]

export const sportsPlaces=[
  ['Pista de atletismo del Anexo',2343,-16,'stadium',[2335.36,84.2],[2343,-16],.018,[2423,58]],
  ['Palacio de los Juegos Mediterráneos',2272,169,'stadium',[2288,235],[2281,205],-.107,[2294,245]],
  ['Glorieta de los Juegos Mediterráneos',...games,'palm',[2498,211],games,-.044,[2505,199]],
  ['Espacio ALMA',2468,240,'plaza',[2446,211],[2460,229],-.101,[2448,201]]
]
export const sportsPlots=[
  {id:'pistas',x:1719,z:1550,rx:33,rz:25},
  {id:'anexo',x:2343,z:-16,rx:74,rz:100},
  {id:'palacio',x:2272,z:169,rx:73,rz:67},
  {id:'alma',x:2468,z:240,rx:40,rz:28}
]

// For an imported map determine the axis from the actual pitch or track.
// Minimize the area of its oriented bounding rectangle. This works with
// straight edges, rounded ends, unbalanced sampling and either winding.
export function longRectangle(points,box=bounds(points)){
  let best=Infinity,rot,w,d,center
  for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length]
    if(len2(q[0]-p[0],q[1]-p[1])<.6)continue
    const t=Math.atan2(q[1]-p[1],q[0]-p[0])
    const r=bounds(points.map(([u,v])=>offset([0,0],u-box.cx,v-box.cz,-t)))
    const rw=r.x1-r.x0,rd=r.z1-r.z0
    if(rw*rd>=best)continue
    best=rw*rd
    w=Math.min(rw,rd);d=Math.max(rw,rd)
    rot=t+(rw>rd?Math.PI*.5:0)
    center=offset([box.cx,box.cz],r.cx,r.cz,t)
  }
  return {w,d,rot,center}
}

export function ovalOnMap(map,origin=annex,field=[68,105]){
  let [x,z,yaw]=origin,score=0,source='local'
  if(map.source!=='local')for(const a of map.areas) {
    if(a.kind!=='pitch' && !a.athletics)continue
    const box=bounds(a.points)
    if(origin===annex){
      if(box.cx<2125 || box.cx>2770 || box.cz< -233 || box.cz>177)continue
      if(len2(box.cx-2545,box.cz+4)<114)continue
    }else if(len2(box.cx-origin[0],box.cz-origin[1])>76)continue
    if(a.points.length>850)continue
    const {w,d,rot,center}=longRectangle(a.points,box)
    const target=a.athletics?[92.52,176.91]:field
    if(!center || Math.abs(d-target[1])>25 || Math.abs(w-target[0])>22)continue
    const penalty=len2(center[0]-origin[0],center[1]-origin[1])/350
    const value=(a.athletics?3:1.55)-penalty-.02*(Math.abs(d-target[1])+Math.abs(w-target[0]))
    if(value>score){
      score=value
      x=center[0];z=center[1]
      yaw=Math.atan2(Math.sin(rot*2),Math.cos(rot*2))*.5
      source=a.athletics?'track':'pitch'
    }
  }
  return {x,z,yaw,c:Math.cos(yaw),s:Math.sin(yaw),source}
}

export function flatSportsSurface(p,x,z){
  const u=x-p.x,v=z-p.z
  const side=Math.abs(u*p.c+v*p.s),end=Math.abs(v*p.c-u*p.s)
  return Math.max(0,side-60,end-96)/16
}

export function sportsDistrict({way,walk,polygon,round,data,mineralRing,avenue}){
  const circle=(x,z,r,w)=>{
    const rim=Array.from({length:33},(_,i)=>[x+r*Math.cos(i*TAU/32),z-r*Math.sin(i*TAU/32)])
    way('',rim,w,{junction:'roundabout',lanes:2,highway:'secondary'})
    round(x,z,r-w*.5-.4,'park')
    return rim
  }
  // Existing access via Sierra Alhamilla and the AL-12, skirting the
  // northern edge. Keep the route to the river bridge and La Cañada.
  way('Carretera de Sierra Alhamilla',[[558,831],[758,676],[1110,521],[1344,409],avenue.sierra[19]],13.2,{lanes:4})
  way('Carretera de Sierra Alhamilla',[avenue.sierra[3],[1698,196],[1840,121],mineralRing[19]],13.2,{lanes:4})
  way('Autovía del Aeropuerto',[mineralRing[3],[2138,-52],[2226,-103],[2324,-152],[2427,-186],[2553,-219],[2698,-242],[2825,-249],[2910,-247],[3017,-221],[3150,-142],[3325,21],[3533,46],[4561,-52]],14.1,{lanes:4,ref:'AL-12'})
  polygon('plaza',[[2160,-41],[2324,-132],[2540,-174],[2672,-136],[2706,132],[2521,167],[2370,209],[2204,252]])
  polygon('pitch',[[2506,-62],[2584,-62],[2584,54],[2506,54]])
  polygon('pitch',[[2291,-110],[2404,-101],[2391,79],[2278,70]])
  polygon('parking',[[2682,-156],[2847,-177],[2834,152],[2666,145]])
  polygon('parking',[[2028,379],[2358,382],[2356,553],[2029,531]])
  const ring=circle(...games,22.4,9.3),goleta=circle(2204,273,20.8,9.32)
  goletaDistrict({way,walk,polygon,data,circle,ring,goleta})
  way('Calle del Alcalde Santiago Martínez Cabrejas',[[2138,-52],[2162,69],[2181,161],goleta[9]],11.65,{lanes:3})
  way('Calle del Alcalde Santiago Martínez Cabrejas',[goleta[1],[2317,238],[2410,212],ring[17]],14,{lanes:4})
  way('Calle Belladona',[[1982,301],[2074,286],goleta[16]],8.5)
  way('Avenida de la Vega de Acá',[goleta[21],[2108,396],[2012,540],[1968,672],[1953,853],[1953,1150],[1975,1754]],11.7,{lanes:3})
  // Access to the security perimeter is possible on foot from every side.
  const access=(p,name='')=>way(name,p,6.6,{highway:'service',service:'parking_aisle'})
  access([[2427,-186],[2428,-128],[2424,-4],[2423,58],[2420,143],[2410,212]],'Acceso a Tribuna')
  access([[2428,-128],[2545,-150],[2658,-132],[2671,-4],[2654,143],[2654,213]])
  access([[2658,-132],[2710,-141],[2823,-149],[2843,-149]])
  access([[2654,143],[2710,144],[2844,139]])
  access([[2698,-242],[2706,-183],[2735,-211],[2825,-249]])
  for(let i=0;i<5;i++)access([[2731+i*21,-145],[2728+i*21,144]])
  access([[2718,4],[2842.425,4]])
  access([[2273,364],[2265,520]])
  walk('Acceso al estadio',[[2394,-4],[2407,-4],[2424,-4],[2449,-4],[2498,-4]],3)
  walk('Fondo Sur',[[2420,143],[2545,149],[2654,143]],3.23)
  walk('',[[2545,113],[2545,149],ring[7]],3.2)
  walk('Preferencia',[[2633,-4],[2671,-4],[2718,4]],3.2)
  walk('Fondo Norte',[[2545,-150],[2545,-118]],3.2)
  walk('Acceso al Anexo',[[2181,161],[2217,106],[2335.36,84.2],[2423,58]],3.3)
  walk('',[[2335.36,84.2],[2337,64]],2.97)
  walk('',[[2335.36,84.2],[2382,159],[2420,143]],3.2)
  walk('Plaza del Palacio',[[2220,226],[2288,226],[2339,211],[2382,159]],3.2)
  walk('',[[2288,226],[2294,245]],3.1)
  data.stops.push([2714,-135.88,'Estadio Mediterráneo','385'],[2693,-144.44,'Estadio Mediterráneo','388'])
  data.stops.push([2250,249,'Palacio de Deportes'],[2658,203,'Estadio'],[2401,207,'Juegos Mediterráneos'])
}

// A lap starts at the end of the home straight. The measurement line of
// the first lane is 30 cm from the kerb, those of the others 20 cm.
export const lapLength=r=>length*2+TAU*r
export function lapPoint(distance,r=inner+.3){
  const half=length*.5,arc=Math.PI*r,lap=lapLength(r)
  let d=(distance%lap+lap)%lap
  if(d<arc)return [r*Math.cos(d/r),-half-r*Math.sin(d/r),-d/r]
  d-=arc
  if(d<length)return [-r,-half+d,Math.PI]
  d-=length
  if(d<arc)return [-r*Math.cos(d/r),half+r*Math.sin(d/r),Math.PI-d/r]
  return [r,half-(d-arc),0]
}

export function runningPosition(track,dist,lane){
  const [u,v,a]=lapPoint(dist,inner+(lane-.5)*width)
  return {x:track.x+u*track.c-v*track.s,z:track.z+u*track.s+v*track.c,y:track.y+.048,yaw:a+track.yaw}
}
