import { bar } from './ejercicio.js'
import { picketFence, slide, swings } from './columpios.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { letters } from './lettering.js'
import { inside, nearest, offset, TAU } from './math.js'
import { M, tint, UP } from './mesh.js'
import { parkView } from './arrivals.js'
import { districtView } from './parcelas.js'
import { dogViews } from './pista-canina.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const floor=.105,cream=0xfff1d0,iron=0x284552,yellow=0xffc235,red=0xe04a42,blue=0x22589d
const mat=(u,v)=>[[-5,u],[5,u],[5,v],[-5,v]]

// Paños tensados entre tres parejas de mástiles. Los dos toldos comparten
// los anclajes centrales y dejan un hueco sobre la puerta de cada lado.
function awnings({m,prop,soffit}){
  const high=(x,i)=>5.32+x*(i===1?-.77:.77)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=5.17*s,z=-15+i*9,h=high(s,i)
    if(i===1){
      for(const side of [-1,1]){
        const v=z+side*1.387
        m.post(x,-.27,v,3.54,.095,iron,M.metal,10)
        m.tube([x,3.206,v],[x,h,z],.095,.071,iron,M.metal,9)
        prop(x,v,.1,3.27)
      }
      m.box(x,3.026,z,.13,.68,2.77,blue,M.metal)
      for(const side of [-1,1])letters(m,'BIZET',[x+side*.074,3.026,z],[0,-side],2.08,.468,cream)
    }else{
      m.post(x,-.27,z,h+.48,.095,iron,M.metal,10)
      m.post(x,.063,z,.493,.148,0x889da2,M.metal,10)
      prop(x,z,.146,h+.188)
    }
    m.ellipsoid(x,h+.214,z,.113,.096,.113,yellow,M.metal)
  }
  for(const i of [0,1]){
    const p=(s,t)=>[s*(5.17-.485*(1-t*t)),5.32+.77*s*t*(i===1?1:-1)-.273*(2-s*s-t*t),-10.5+i*9+t*(4.5-.461*(1-s*s))]
    const c=i?red:blue
    const n=14
    for(let k=0;k<n;k++){
      const s=2*k/n-1,r=2/n
      for(const end of [-1,1]){
        for(const [a,b] of [[p(s,end),p(s+r,end)],[p(end,s),p(end,s+r)]])
          m.tube(a,b,.032,.032,cream,M.cloth,5,false)
      }
      for(let j=0;j<n;j++){
        const t=2*j/n-1
        const a=p(s,t),b=p(s+r,t),d=p(s+r,t+r),e=p(s,t+r)
        const paint=tint(c,k%4===0?1.128:1)
        m.quad(e,d,b,a,paint,M.cloth)
        m.quad(a,b,d,e,paint,M.cloth)
      }
    }
  }
  soffit(0,-6,10.38,18,4.412)
}

function games(site){
  const {m}=site
  const area=mat(-15,3)
  paving(site,area,0xec985c,M.rubber,floor)
  surface(site,area,floor)
  picketFence(site,area,floor,i=>i%2?2.54:0)
  for(const [x,z,r,c] of [[-1.33,-10.97,3.519,0xcf5753],[1.33,-1.67,3.527,0x308994]]){
    const circle=Array.from({length:36},(_,i)=>[x+r*Math.cos(i*TAU/36),z+r*Math.sin(i*TAU/36)])
    paving(site,circle,c,M.rubber,floor+.008)
    ribbon(site,circle,.133,cream,M.rubber,floor+.016,true)
  }
  // Rayuela pintada al lado del tobogán.
  for(const [i,[u,v]] of [[0,0],[0,1],[-.5,2],[.5,2],[0,3],[-.5,4],[.5,4],[0,5]].entries()){
    const x=2.79+u*.661,z=-8.26-v*.662
    m.floor(x,floor+.021,z,.639,.639,i%2?blue:red,M.rubber)
    letters(m,String(i+1),null,null,.331,.424,cream,(a,b)=>[x+a,floor+.033,z-b])
  }
  slide(site,-1.31,-11.89,{slats:true,floor})
  swings(site,1.3,-1.68)
  awnings(site)
}

// El eje de la barra y el agarre de cada mano se miden desde el centro
// de la misma loseta que recibe los pies al bajar.
function exercise(site){
  const {city,m,y,p,a,at,prop,rect}=site
  const area=mat(3,15)
  paving(site,area,0x42916d,M.rubber,floor)
  surface(site,area,floor)
  ribbon(site,mat(3.43,14.57),.086,cream,M.rubber,floor+.008,true)
  const frame=(x,z,h)=>{
    m.post(x,-.21,z,h+.349,.079,iron,M.metal,9)
    m.post(x,.086,z,.299,.103,yellow,M.metal,9)
    m.post(x,h-.087,z,.18,.092,yellow,M.metal,9)
    prop(x,z,.091,h+.141)
  }
  const u=-1.98,v=7.94
  const [x,z]=p(u,v)
  const seat=city.prop('wall',x,z,a,.491,bar.axis+floor)
  seat.y=y+floor
  seat.exercise=bar
  const h=floor+bar.axis,w=v+bar.z
  for(const s of [-1,1]){
    const x=u+s*1.117
    frame(x,w,h)
    frame(x,w-2.739,h+.184)
    m.tube([x,h,w],[x,h+.184,w-2.739],.047,.047,iron,M.metal)
    m.tube([u+s*(bar.grip-.128),h,w],[u+s*(bar.grip+.128),h,w],.031,.031,iron,M.rubber)
    m.floor(u+s*.945,floor+.013,v+.639,.054,2.117,cream,M.paint)
  }
  for(let i=0;i<8;i++){
    const t=i/7,b=h+.184*t,c=w-2.739*t
    m.tube([u-1.117,b,c],[u+1.117,b,c],.023,.023,yellow,M.metal,9)
  }
  // Espaldera, paralelas y barras bajas.
  for(const s of [-1,1]){
    const x=2.01+s*.955
    frame(x,5.51,2.389)
    for(const z of [8.14,10.437])frame(2.01+s*.424,z,1.287)
    m.tube([2.01+s*.424,1.287,8.1],[2.01+s*.424,1.287,10.49],.041,.041,yellow,M.metal)
    rect(2.01+s*.424,9.288,.081,2.38,1.29)
  }
  for(let k=0;k<8;k++){
    const h=.433+k*.278
    m.tube([1.088,h,5.51],[2.943,h,5.51],.037,.037,k===7?yellow:cream,M.metal)
  }
  rect(2.01,5.51,1.88,.117,2.398)
  for(const [x,h] of [[-2.4,.527],[0,.673],[2.4,.843]]){
    for(const s of [-1,1])frame(x+s*.763,12.95,h)
    m.tube([x-.76,h,12.95],[x+.76,h,12.95],.047,.047,yellow,M.metal)
    rect(x,12.95,1.53,.1,h+.096)
  }
  const sign=[-4.56,13.93]
  at(...sign,Math.PI/2,()=>{
    m.post(0,0,0,1.17,.063,iron,M.metal)
    m.box(0,1.314,0,1.187,.693,.091,iron,M.metal)
    letters(m,'DOMINADAS',[0,1.429,.049],[1,0],1.094,.171,cream)
    m.box(0,1.179,.053,.817,.065,.028,yellow,M.metal)
  })
  prop(...sign,.08,1.66)
  return {key:'Dominadas',description:'Barra de dominadas',seat,access:p(u,v+1.253),face:p(1,8.574),pitch:.049}
}

// El de la calle Bizet acaba en la acera. El cruce lo completa el paso.
function paths(site,full){
  const pt=site.p
  const routes=full?[
    [[1996.4,686.5],[2006,693.4],[2020.51,699.45],[2033.3,701.15],pt(-6.96,9.21)],
    [[1933.96,761.4],[1989.87,743.35],[2012.1,733.34],[2031.33,721.63],pt(0,17.35)],
    [[1931.7,754.71],[1933.96,761.4],[1936.75,785.6]],
    [[1970.27,717.52],[1981.24,727.74],[1989.87,743.35],[1997.92,763.7],[2000.21,776.49]],
    [[1997.92,763.7],[1991.09,764.49],[1988.12,775.34]],
    [pt(0,17.3),[2054.45,710.79],[2073.31,761.86]],
    [pt(6.88,-9.6),[2115.47,656.59],[2129.07,647.98]],
    [pt(6.74,-4.36),[2121.96,742.9],[2133.54,741.94]],
    [pt(-6.721,-15.86),[2039.29,642.7],[2036.29,638.45]],
    [pt(0,-17.1),[2086.31,632.04],[2106.71,582.72],[2106.38,564.04]],
    [[2086.31,632.04],[2063.91,609.43]],
    [[2006,693.4],[2010.16,686.86]],
    [[2033.3,701.15],pt(-14.67,-4.42),pt(-7,-6)]
  ]:[
    [[1825.06,679.61],pt(-6.79,-6)],
    [pt(0,-16.91),[1847.97,643.15]],
    [pt(6.79,-6),[1860,679.1],[1860.88,707.73],[1877.97,707.45],[1907.82,706.94]],
    [[1860,679.1],[1860.7,658.73],[1910.13,656.49]],
    [[1878.14,703.99],[1877.97,707.45]],
    [pt(0,17.23),[1860.88,707.73],[1864.29,730.17]]
  ]
  const color=0xefd2a6,segments=[]
  for(const [i,path] of routes.entries()){
    const width=i===1?4.22:3.638
    const points=path.map(([x,z])=>offset([0,0],x-site.x,z-site.z,-site.a))
    walkway(site,points,width,color,M.sand,.042+.008*(i%4))
    for(let i=1;i<points.length;i++)segments.push([points[i-1],points[i],width/2])
  }
  const pad=[[-8.75,-19],[8.75,-19],[8.75,18.86],[-8.75,18.86]]
  paving(site,pad,0xecc497,M.paving,.082,3.54)
  surface(site,pad,.082)
  ribbon(site,pad,.263,0xbe724b,M.brick,.097,true)
  return segments
}

function grove(site,plot,segments,full){
  const {m,p,on,tree,rng}=site
  for(const s of [-1,1]){
    for(const z of [-17,0,16.75])tree(s*8.15,z,'lamp',5.51)
    for(const z of [-10.49,5.63])tree(s*8.121,z,'bench',.94,s*Math.PI/2)
  }
  const place=(x,z,type='tree',height=6.7,turn=0)=>{
    const [u,v]=offset([0,0],x-site.x,z-site.z,-site.a)
    return tree(u,v,type,height,turn-site.a)
  }
  if(full){
    for(const [x,z,a] of [[1951.13,759,.33],[1973.06,752.15,.33],[2002.83,733.91,2.77],
      [2028.43,727.58,.65],[2034.66,704.73,.1],[2054.13,719.21,1.175],[2086.09,689.32,-.61]])
      place(x,z,'bench',.94,-a)
    for(const [x,z] of [[1939,755.81],[1965.51,748.17],[1985.54,750.12],[2012.24,737.84],
      [2039.69,719.56],[2004.24,695.97],[2023.63,703.37],[2066.47,734.23],[2103.84,660.03],
      [2104.22,718.61],[2115.41,650.37],[2046.73,649.02],[2079.04,641.82],[2095.92,599.16]])
      place(x,z,'lamp',5.51)
  }else{
    for(const x of [1864.35,1896.31])for(const z of [661.13,711.92])place(x,z,'lamp',4.76)
    place(1857,689.1,'bench',.94,-1.57)
  }
  // Las hileras respetan las bocas de los paseos y los bancos. Dejar
  // libres los dos accesos que atraviesan la valla de los juegos.
  const planted=[]
  const plant=(x,z)=>{
    if(!inside(x,z,plot))return
    const [u,v]=offset([0,0],x-site.x,z-site.z,-site.a)
    if(Math.abs(u)<10.3 && Math.abs(v)<20.7)return
    if(segments.some(([a,b,r])=>nearest(u,v,a,b).d<r+1.24))return
    if(planted.some(([a,b])=>Math.hypot(u-a,v-b)<5.96))return
    const i=planted.length
    if(!tree(u,v,i%6?'tree':'palm',6.73+3.89*rng()))return
    planted.push([u,v])
    if(i%4)return
    for(let j=0;j<4;j++){
      const a=u+Math.cos(j*1.57)*.723,b=v+Math.sin(j*1.57)*.723
      crown(m,...on(a,b,.231),.714,.57,.772,i+j)
      for(let k=0;k<6;k++){
        const [x,y,z]=on(a+rng()-.5,b+rng()-.5,.665+.143*rng())
        m.tri([x-.102,y,z-.103],[x+.033,y+.113,z],[x+.121,y,z+.064],k%2?0xf56a87:cream,M.plain,UP)
      }
    }
  }
  for(const [x,z] of site.city.map.trees)if(Math.abs(x-site.x)<165 && Math.abs(z-site.z)<169)plant(x,z)
  for(const [a,b,r] of segments){
    const n=Math.floor(Math.hypot(b[0]-a[0],b[1]-a[1])/9.46)
    for(let i=0;i<n;i++)for(const s of [-1,1]){
      const t=(i+.5)/n
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      plant(...p(...offset([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],0,s*(r+2.7),angle)))
    }
  }
  for(let i=0;i<(full?385:92);i++)plant(site.x+(rng()-.58)*(full?278:116),site.z+(rng()-.5)*(full?254:90))
}

export function* bizet(world,plan){
  const {city}=world,first=city.streetProps.length,full=city.survey
  const {play,bizet,square}=plan
  let segments,barView
  const {p}=forecourt(world,play,site=>{segments=paths(site,full)},full?175:75,433)
  yield
  forecourt(world,play,games,21,254)
  yield
  forecourt(world,play,site=>{barView=exercise(site)},19,179)
  yield
  forecourt(world,play,site=>grove(site,square.points,segments,full),full?178:75,269)
  yield
  settleGarden(city,first)
  const angles=[{key:'Juegos',description:'Juegos bajo los toldos',access:p(-1.438,-6.016),face:p(3.43,-6.27),pitch:-.032},
    barView,...dogViews(city.courses?.includes(bizet)?bizet:null),parkView('Cine',!full)]
  districtView(city,'Cortijo Grande','Plaza de Bizet',p(-14.67,-4.42),p(1,-7.814),-.089,{
    carAccess:full?[2008,667]:[1819,689],angles,
    aliases:'Calle Bizet parque infantil toldos columpios plaza calistenia dominadas parque canino Canela perro agility circuito Parque de las Familias cine'})
}
