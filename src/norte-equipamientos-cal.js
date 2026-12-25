import { M } from './mesh.js'
import { offset } from './math.js'
import { letters } from './lettering.js'
import { slide, swings } from './columpios.js'
import { balancin } from './barrios-norte-amatisteros.js'
import { libre } from './levante-arquitectura.js'
import { arboles, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'

const blanco=0xfff7db,oro=0xeda931,verde=0x429362,rojo=0xc44a3a,azul=0x26839e
const real=[...offset([1063.54,-2473.42],-4.277,4.102,-.421),-.421]
const local=[1058.57,-2510.73,-.009]

function balanza({m,at,rect},x,z){
  at(x,z,0,()=>{
    for(const s of [-1,1]){
      m.box(0,.255,.221*s,.406,.879,.128,azul,M.metal)
      m.tube([0,.516,s*.271],[0,.516,s*.328],.124,.124,oro,M.metal,9)
      m.tube([s*1.41,.039,0],[s*1.41,.352,0],.139,.139,0x353942,M.rubber,9)
      m.box(s*1.567,.672,0,.498,.121,.394,verde,M.rubber)
      m.tube([s*1.214,.628,0],[s*1.214,1.034,0],.054,.054,rojo,M.metal,8)
      m.tube([s*1.214,1.034,-.228],[s*1.214,1.034,.228],.043,.043,azul,M.rubber,7)
    }
    m.box(0,.517,0,3.679,.211,.299,oro,M.iroko)
  })
  rect(x,z,3.655,.426,1.031)
}

// Las cuatro islas de caucho dejan dos pasos entre Cal y Buen Amigo.
function juegos(site){
  const {city,tree}=site
  // El extremo oeste es el único descansillo donde ambas sillas
  // pueden quedar a la misma altura respecto del caucho.
  const u=city.survey?-8.914:-6.49
  solado(site,[[-10.22,-9.207],[14.967,-9.207],[15.701,-8.344],[15.701,8.724],
    [14.374,9.824],[-9.232,9.824],[-10.22,8.976],[-10.22,5.344],[u-2.484,4.271],
    [u-2.484,-2.147],[-10.22,-3.266]],0xe4d8c6)
  for(const [x,z,w,d,c] of [[u,1.214,2.427,3.333,rojo],[-1.112,-2.588,2.076,4.573,azul],
    [4.724,-4.116,3.62,2.23,rojo],[5.393,2.931,3.665,2.242,verde]]){
    const r=.558
    solado(site,[[x-w+r,z-d],[x+w-r,z-d],[x+w,z-d+r],[x+w,z+d-r],[x+w-r,z+d],
      [x-w+r,z+d],[x-w,z+d-r],[x-w,z-d+r]],c,M.rubber,.033,2.689)
  }
  const inicio=city.swings?.length||0
  swings(site,u,1.214)
  // La cartografía incluida ya ofrece el viaje directo al columpio
  // de San Ignacio de Loyola dentro de la misma ficha de barrio.
  if(!city.survey)for(const asiento of city.swings.slice(inicio))asiento.swingPark='Los Almendros'
  slide(site,-1.139,-4.056,{floor:.029,slats:true})
  balanza(site,4.724,-4.116)
  for(const [x,z,a,c] of [[3.217,2.439,-.981,oro],[5.231,3.667,-1.46,azul],[7.647,2.483,-1.961,rojo]])
    balancin(site,x,z,a,c)
  for(const x of [-4.513,2.297])tree(x,7.823,'bench',1)
  tree(-9,-7.611,'lamp',4.484)
  tree(9.373,8.626,'lamp',4.684)
  tree(-5.864,7.828,'bin',1)
  isla(site,rueda(-6.631,-5.572,2.114,21,1.338),0x6a8b4e)
  isla(site,rueda(6.221,7.761,2.181,19,1.074),0x608757)
  flores(site,[4.961,8.12],[7.384,8.246],0xe49448)
  arboles(site,[[-6.836,-5.537,7.781],[-.887,8.463,7.37,'palm'],[6.586,7.366,6.854]])
}

// El rectángulo de albero de quince por cuatro metros acompaña al
// parque. El listón de madera y el marcador siguen la rasante del patio.
function petanca(site){
  const {m,h,at,rect}=site
  const x=12.386
  const pista=[[x-2,-7.5],[x+2,-7.5],[x+2,7.5],[x-2,7.5]]
  solado(site,pista,0xd3a06b,M.dirt,.037,2.401)
  ribbon(site,pista,.146,0x956647,M.iroko,.046,true,.059)
  ribbon(site,rueda(x,6.253,.286,22),.051,blanco,M.stripe,.057,true)
  for(const [u,v] of [[.217,-2.361],[.521,-2.732],[-.414,-1.171],[-.718,-2.132],
    [-.231,-2.41],[.192,-3.15]])m.ellipsoid(x+u,h(x+u,v)+.073,v,.037,.037,.037,0xb7bdc1,M.chrome,9,5)
  m.ellipsoid(x,h(x,-2.311)+.064,-2.311,.026,.026,.026,rojo,M.plaster,8,4)
  at(x,-8.283,0,()=>{
    for(const s of [-1,1])m.post(.844*s,-.228,0,2.086,.072,verde,M.metal,7)
    m.box(0,1.471,0,1.891,.743,.068,0x134d4e,M.metal)
    letters(m,'PETANCA',[0,1.657,.043],[1,0],1.466,.207,blanco)
    for(let i=0;i<14;i++){
      const u=(i-6.5)*.117
      m.box(u,1.326,.054,.096,.226,.025,blanco,M.plaster)
      letters(m,String(i),[u,1.326,.074],[1,0],.084,.124,0x25445d)
    }
    for(const s of [-1,1])m.post(.291*s,1.164,.09,.157,.041,s<0?oro:rojo,M.metal,7)
  })
  rect(x,-8.283,1.903,.138,1.851)
}

export function* juegosCal(world){
  const {city}=world,origen=city.survey?real:local
  const eje=offset(origen,2.714,.318,origen[2])
  if(!libre(city,...eje,26.043,19.086,origen[2]))return
  const sitio=plaza(world,{real,local},juegos,21.737,227)
  yield
  plaza(world,{real,local},petanca,19.654,154)
  visita(sitio,'Piedras Redondas','BuenAmigo','Los Almendros · Juegos y petanca',
    [-8.687,8.372],[.221,-1.556],.029,14.611,'Calle Cal Buen Amigo columpios',
    city.survey?[1055.777,-2445.588]:[1017.308,-2499.084])
}
