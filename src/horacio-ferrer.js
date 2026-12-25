import { M } from './mesh.js'
import { TAU } from './math.js'
import { nozzle } from './familias.js'
import { argentina } from './plazas-plan.js'
import { arboles, cartel, flores, pergola, plaza, rueda, senda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'

const adoquin=0xd4c5b5,barro=0xb27654,piedra=0xc9b093,arena=0xefd9b7,agua=0x75bace

// El vaso no sigue la pendiente de las losas. Las ocho salidas de bronce
// describen un arco desde la taza superior hasta el anillo de agua.
function surtidor(site){
  const {m,h,y,p,prop,city}=site,x=-.96,z=-.92,k=h(x,z),radio=2.673
  const pt=(i,r,v)=>[x+r*Math.cos(i*TAU/40),k+v,z+r*Math.sin(i*TAU/40)]
  m.post(x,k-.29,z,.692,radio,piedra,M.ashlar,40)
  m.post(x,k+.401,z,.037,radio-.154,agua,M.water,40)
  for(let i=0;i<40;i++){
    const tramo=(a,b,c,d,pintura)=>m.quad(pt(i,a,b),pt(i+1,a,b),pt(i+1,c,d),pt(i,c,d),pintura,M.marble)
    tramo(radio-.261,.403,radio-.261,.629,0xb7af90)
    tramo(radio-.261,.629,radio+.057,.629,i%5?0xeed7b5:0xb88660)
    tramo(radio+.057,.629,radio+.057,.477,0xb18a70)
    tramo(radio+.057,.477,radio,.355,piedra)
    if(i%5)continue
    const arco=t=>pt(i,.753+1.23*t,1.638+.695*t-1.866*t*t)
    m.tube(pt(i,.537,1.666),arco(0),.068,.048,0x4f7864,M.metal,9)
    for(let j=0;j<8;j++)m.tube(arco(j/8),arco((j+1)/8),.034,.027,0xc3ebee,M.jet,5,false)
    m.ellipsoid(...arco(1),.138,.052,.147,0xd4f0e9,M.jet,6,3)
  }
  const discos=[[.418,.814],[.582,.724],[.642,.481],[.727,.415],[1.191,.298],[1.263,.396],
    [1.357,.387],[1.594,.718],[1.717,.762]]
  for(let i=1;i<discos.length;i++){
    const [u,r]=discos[i-1],[v,t]=discos[i]
    m.post(x,k+u,z,v-u,r,i%3?piedra:0xab835a,M.marble,16,t)
  }
  m.post(x,k+1.714,z,.015,.698,agua,M.water,24)
  nozzle(m,x,k+1.735,z,1.264,34,y)
  prop(x,z,radio+.061,1.714)
  const [u,v]=p(x,z)
  ;(city.fuentesBarrio??=[]).push({x:u,z:v,index:34})
}

function glorieta(site){
  const {tree}=site
  const borde=[[-12.21,-1.81],[.22,-11.819],[9.603,-6.69],[8.733,2.718],[-.123,8.231]]
  solado(site,borde,adoquin,M.paving,.044,2.745)
  ribbon(site,borde,.222,barro,M.brick,.058,true)
  solado(site,rueda(-.96,-.92,5.724,36),arena,M.tile,.064,2.411)
  for(const r of [3.018,5.65])ribbon(site,rueda(-.96,-.92,r,36),.184,barro,M.tile,.076,true)
  surtidor(site)
  for(const [x,z,a] of [[-5.721,-4.911,-.814],[5.171,1.025,1.883],[3.554,-5.514,.812],[-5.592,3.319,-2.262]])
    tree(x,z,'bench',.862,a)
  for(const [u,v] of [[-11.514,-5.927],[6.688,6.21],[11.527,-6.728],[-6.331,7.138]])
    tree(u,v,'lamp',5.678)
  cartel(site,5.452,-8.344,.369,'HORACIO FERRER','NUEVA ALMERÍA')
  visita(site,'Nueva Almería','Ferrer','Fuente de los jardines Horacio Ferrer',
    [2.841,4.817],[-1.574,-1.525],-.046,16.427,['parque Argentina','Camino del Bobar','Laguna de Antela'])
}

function avenida(site){
  const {city,tree}=site,real=city.survey
  const alto=real?-61.8:-44.3
  const cruce=[.912,-27.9],codo=[-4.6,-42.6],este=[10.6,-40.923]
  const caminos=[
    [[0,real?20.686:14.519],[-.123,8.231],[-12.21,-1.81],[.22,-11.819],cruce],
    [[-.123,8.231],[8.733,2.718],[9.603,-6.69],[.22,-11.819]],
    [[-12.21,-1.81],[-25.614,-.964]],
    [cruce,este,[real?28.7:26.815,-34.861]],
    [cruce,codo,real?[-1.589,-50.119]:[-2.978,-44.293],[2.91,alto]],
    [codo,[-26.311,-40.09]],
    [[-18.141,18.653],[-18.141,.387],[-18.391,-22.27],[-16.415,-41.122]],
    [[-.123,8.231],[-5.124,10.419],[-9.954,11.331]]
  ]
  if(real)caminos.push([este,[-1.589,-50.119]])
  for(const [i,puntos] of caminos.entries())senda(site,puntos,i===0?3.656:2.847,adoquin,M.paving,.018+i*.004,barro)
  solado(site,[[-23.142,3.111],[-13.313,2.285],[-8.597,6.111],[-8.613,17.713],[-23.184,17.711]],
    0xb7b8ac,M.tile,.065)
  pergola(site,-15.599,11.331,.017,4,3.303,4.146,0x447575)
  site.soffit(-15.599,11.331,13.312,4.557,site.h(-15.599,11.331)+2.766,.017)
  for(const s of [-1,1])for(const x of [-20.611,-17.213,-13.962,-10.738])
    tree(x,11.331+s*1.317,'bench',.883,s>0?.017:Math.PI+.017)
  flores(site,[-21.711,15.542],[-9.787,15.317],0xe8c445)
  flores(site,[-11.421,-10.626],[-6.895,-14.116],0xf1ad9f)
  for(const [u,v] of [[-24.077,8.94],[-6.802,11.414],[-20.351,-21.603],[-13.611,-44.318],
    [11.539,-34.287],[4.214,-15.528],[20.353,6.572],[-5.184,-32.584]])
    tree(u,v,'lamp',5.716)
  // El paso de la calle Laguna de Antela queda entre ambas partes del
  // parque. En el plano local la avenida bordea el conjunto por el sur.
  const limite=real?18:12.68
  for(let i=0;i<7;i++){
    const x=-23.358+i*7.914
    for(let j=0;j<(real?11:8);j++){
      const z=limite-j*7.641
      const u=x+site.rng()*2.79-1.31,v=z+site.rng()*2.234-1.108
      if(Math.hypot(u+1,v+2)<12.794 || u<0 && v>6 && v<15 || city.stepAt(...site.p(u,v))!=null)continue
      arboles(site,[[u,v,7.919+site.rng()*4.848]],i===5?'jacaranda':(i+j)%3?'extendida':'redonda')
    }
  }
  if(real)arboles(site,[[-22.237,-62.151,9.563],[-13.274,-59.596],[-6.153,-60.44],[8.217,-57.48],[19.845,-54.817]],'redonda')
  visita(site,'Nueva Almería','Argentina','Pérgola del parque Argentina',[-5.459,10.986],[-15.392,10.913],-.079,
    17.68,['jardines Horacio Ferrer','Laguna de Ruidera','calle Roble'])
}

function plazoleta(site){
  const {city,tree}=site,real=city.survey
  const z=real?39.096:26.594
  const patio=(x,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
  solado(site,patio(0,25.516,9.658),0xe6af94,M.tile,.033,2.531)
  ribbon(site,patio(0,25.31,9.51),.31,0xc1bdad,M.paving,.058,true)
  for(const s of [-1,1]){
    const x=s*12.373
    for(let i=0;i<4;i++)ribbon(site,patio(x,11.141-1.893*i,8.211-1.89*i),.166,
      i%2?0xa66052:0xf8d9af,M.tile,.055,true)
    for(const u of [4.739,19.732]){
      arboles(site,[[u*s,z+6.348,11.152+1.617*site.rng()]],'palm')
      tree(u*s,z+2.641,'bench',.871,0)
    }
    tree(s*2.15,z-5.823,'lamp',5.817)
    if(real){
      for(const u of [9.564,16.911,23.452])arboles(site,[[s*u,58.74,9.372]],'redonda')
      flores(site,[s*23.831,50.481],[s*6.667,50.481],0xdd734a)
    }
  }
  if(!real)senda(site,[[0,14.346],[0,18.813]],3.82,adoquin)
}

export function horacioFerrer(world){
  return plaza(world,argentina,site=>{
    glorieta(site)
    avenida(site)
    plazoleta(site)
  },world.city.survey?81:57,326)
}
