import { M } from './mesh.js'
import { TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { ribbon } from './suelo.js'
import { mixedSwings } from './columpios.js'
import { arboles, cartel, flores, isla, pergola, plaza, rueda, senda, solado, visita } from './plazas.js'
import { parqueGoleta } from './plazas-plan.js'
import { ballena } from './ballena.js'
import { cupula, muelle, puente } from './juegos-goleta.js'

const turquesa=0x218a98,verde=0x64b391,naranja=0xf2a059,mar=0x19579d,playa=0xdec89b
const ballenaX=-14.08,ballenaZ=-7.186

// Las islas de caucho no son óvalos perfectos. Las ondulaciones en la
// orilla de cada juego siguen el dibujo del mar, la arena y las algas.
function ola(site,x,z,a,b,c,piso=.073){
  const punta=rueda(x,z,a,48,b).map(([u,v],i)=>{
    const k=1+.113*Math.cos(i*TAU/16)+.061*Math.sin(i*TAU/12)
    return [x+k*(u-x),z+k*(v-z)]
  })
  solado(site,punta,c,M.rubber,piso,1.67)
}

function sombras(site,real){
  const {tree}=site
  const oeste=real?-51:-38,este=real?46.263:40.137
  isla(site,[[oeste,-26.47],[-23.765,-25.779],[-27.341,-22.507],[-34.82,-22.511],
    [-35.438,-16.153],[oeste+.3,-10.65]])
  isla(site,[[-21.739,-25.55],[4.982,-25.181],[4.737,-21.968],[-2.139,-20.765],
    [-6.111,-14.876],[-12.462,-17.811],[-16.847,-17.384],[-22.01,-20.532]])
  isla(site,[[11.238,-23.669],[24.925,-24.242],[37.236,-23.938],[36.112,-20.36],
    [29.713,-16.654],[23.177,-18.938],[18.226,-20.787],[11.74,-20.022]])
  isla(site,[[este-3.85,-19.537],[este,-17.162],[este-.28,36.04],[33.706,33.282],
    [30.218,28.882],[32.097,24.403],[este-5.342,21.894],[este-5.189,14.438],
    [29.981,11.266],[30.193,6.852],[este-4.992,1.048]])
  isla(site,[[-27.4,6.064],[-19.838,5.494],[-12.468,9.118],[-6.65,7.877],
    [-1.314,8.558],[-2.76,13.153],[-8.26,17.625],[-14.28,15.706],[-24.495,9.156]])
  isla(site,[[1.27,11.714],[3.854,15.262],[15.712,18.729],[22.301,21.157],
    [27.758,31.274],[25.825,36.21],[19.688,33.692],[-.016,20.268]])
  isla(site,[[4.364,-12.753],[8.536,-11.118],[8.983,-5.192],[12.271,-3.761],
    [13.711,-1.497],[7.636,1.185],[5.519,4.496],[-.473,3.291],[-1.935,.312],[.859,-2.841]])
  for(const [x,z] of [[-16.21,-22.841],[-8.61,-21.088],[-1.333,-23.186],[14.3,-21.668],
    [21.54,-22.354],[31.8,-21.113],[este-1.947,-13],[este-2.072,-4.68],[este-2.841,3.278],
    [este-2.117,11],[este-3.11,18.376],[este-3.157,26.814],[este-1.862,32.376],
    [20,29.03],[12.301,23.64],[6,19.422],[-16.72,10.177],[-22.818,8.279],
    [-9.33,13.771],[-4.934,10.838],[5.82,-6.968],[6.994,-2.45],[3.068,.428],
    [-33.118,-23.597],[-36.692,-17.907],[-35.084,-6.651],[-20.792,-23.395]]){
    arboles(site,[[x,z,7.861+site.rng()*3.711]],'extendida')
  }
  if(real)arboles(site,[[-41.184,-23.15],[-47.225,-21.858],[-45.639,-14.116],[-46.39,-2.068],
    [-36.38,1.211],[-24.143,11.158],[36.754,36.301],[41.046,46.835],[36.544,44.831]],'redonda',9.76)
  else arboles(site,[[-36.366,12.519],[-30.451,17.783],[-25.946,24.15],[28.557,43.211],
    [33.046,48.857],[15.995,43.315],[5.574,33.502],[-7.827,30.094]],'redonda',8.823)
  for(const [x,z] of [[-18.818,-16.347],[-8.272,-15.248],[-32.477,-4.24],[-24.776,6.712],
    [12.236,-5.103],[26.944,-18.74],[23.431,-1.127],[11.631,6.714],[26.157,14.161],
    [9.592,18.91],[25.72,24.376],[18.449,30.621],[32.617,35.889],[4.798,-17.623]])tree(x,z,'lamp',5.81)
  for(const x of [-19.543,-14.654,-8.836])tree(x,-14.388,'bench',.824,Math.PI)
  for(const x of [8.862,14.211,20.201])tree(x,17.667,'bench',.824)
  for(const z of [-15.674,-10.561,-5.36])tree(28.929,z,'bench',.824,-1.574)
  flores(site,[12.865,-20.882],[22.217,-21.378],0xf18a23)
  flores(site,[30.779,8.297],[34.141,6.415],0xdf5b7d)
  flores(site,[-21.45,7.914],[-14.053,9.85],0xfbbf2d)
  pergola(site,29.035,-10.525,Math.PI/2,4,3.038,2.369,0x537469)
}

function parque(site,borde){
  const {city,m,on}=site,real=!!city.survey
  solado(site,borde,0xe3d6c1,M.paving,.008)
  ribbon(site,borde,.322,0xa7937b,M.tile,.028,true)
  const paseos=[
    [[-9.17,21.62],[-1.426,14.627],[1.127,5.978],[17.886,.121],[25.114,-7.877],[25.652,-25.822]],
    [[real?-52.234:-39.367,-5.292],[-33.952,-1.341],[-19.623,3.701],[1.127,5.978],[22.071,5.26],[real?48:41,16.765]],
    [[-25.738,-27.675],[-21.373,-19.444],[-7.418,-12.938],[-.13,-13.85],[8.646,-18.035],[11.654,-26.53]],
    [[.328,-26.891],[-.13,-13.85],[-2.675,.654],[1.127,5.978],[23.272,17.872],[29.875,34.614],
      [real?40.999:36.67,real?54.553:54.694]]
  ]
  for(const [i,p] of paseos.entries())senda(site,p,2.926,0xe8cda7,M.paving,.023+.008*i,0xa46751)
  sombras(site,real)
  ola(site,-13.916,-5.88,12.822,7.649,mar)
  ola(site,-12.876,-2.24,4.99,2.965,naranja,.092)
  ola(site,-6.713,-8.473,5.99,4.178,verde,.088)
  ola(site,-28.284,-14.464,6.941,5.729,turquesa)
  ola(site,-30.411,-6.579,5.662,3.195,verde,.087)
  ola(site,17.115,-11.581,7.075,6.071,verde)
  ola(site,13.98,12.457,10.912,4.656,playa)
  // El travesaño se eleva 8 cm para dejar libre el barrido de los pies
  // en el extremo alto de esta isla de caucho.
  const columpio=mixedSwings(site,-28.321,-14.581,0x286884,0x9e643f,.153)
  columpio.swingPark='La Goleta'
  muelle(site,-32.15,-7.14,2.456,0xd95639)
  muelle(site,-28.651,-6.113,-2.741,0xf5c334)
  muelle(site,-25.419,-5.488,2.711,0x2d819e)
  for(let i=0;i<5;i++){
    const u=-22.89+i*1.472,v=-1.52+1.655*Math.sin(i*.661)
    const r=.293+.284*(i%2)
    m.ellipsoid(...on(u,v,.058),r,r*.736,r,[0xffb636,0xd4433e,0x2baba7][i%3],M.rubber,11,6)
    site.prop(u,v,r*.87,r*.746)
  }
  cartel(site,-3.121,10.138,.934,'LA GOLETA','PARQUE INFANTIL',mar)
  cartel(site,26.663,2.475,1.631,'LA GOLETA','PLAZA DE JUEGOS',turquesa)
  visita(site,'La Goleta','Ballena','La ballena del parque de La Goleta',[-5.334,5.936],
    [ballenaX-3.312,ballenaZ],-.072,14.461,['ballena azul','Árbol del Amor','tobogán','zona infantil'])
  visita(site,'La Goleta','Cupula','Cúpula y juegos de La Goleta',[20.64,.391],[17.115,-11.581],-.064,12.343,
    ['cúpula sensorial','puente de equilibrio','columpios','Árbol del Paraíso'])
}

export function* jardinesGoleta(world){
  const origen=world.city.survey?parqueGoleta.real:parqueGoleta.local
  plaza(world,parqueGoleta,parque,81,368)
  yield
  // La geometría fina de las tres estructuras solo se carga de cerca.
  forecourt(world,origen,site=>ballena(site,ballenaX,ballenaZ),28,213)
  yield
  forecourt(world,origen,site=>{
    cupula(site,17.115,-11.581)
    puente(site,13.812,12.294)
  },30,219)
  yield
}
