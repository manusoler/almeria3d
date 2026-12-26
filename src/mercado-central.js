import { prism, frontage } from './facade.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { armadura, lateralMercado, ventanal } from './estructura-mercado.js'

// Frente oeste a Aguilar de Campoo. El eje corto prolonga el paso de
// Martínez de Castro hasta Juan Leal. En García Alix la puerta queda
// retranqueada entre los dos cuerpos con chaflán del extremo de levante.
export const mercado=[121.93,-38.143,-.124]
const hierro=0x304846,zinc=0x72827e,sillar=0xeed4a9
const planta=.052
const centros=[-26.381,-19.814,-13.247,-6.68,6.68,13.247,19.814,26.381]

// Un chaflán algo mayor del lado de Orberá deja pasar bajo el voladizo
// de la floristería fuera de la rampa. La última crujía acaba en él.
const chaflan=s=>s<0?1.406:0
const finLevante=s=>32.358-chaflan(s)

function levante(m,volumen){
  for(const s of [-1,1]){
    const p=[[31.628,2.218],[36.134,2.218],[36.134,15.752-chaflan(s)],[finLevante(s),19.416],[30.872,19.416],[31.628,17.738]]
      .map(([u,v])=>[u,s*v])
    volumen(p,6.221)
    prism(m,p,-.96,6.216,0xbf7559,M.brick,0x71817e)
    for(const i of [1,2]){
      const [a,b]=s>0?[p[i+1],p[i]]:[p[i],p[i+1]]
      frontage(m,a,b,w=>{
        const n=i===1?4:2
        for(let j=0;j<n;j++)m.at(pose(w*((j+.5)/n-.5),0,0),()=>ventanal(m,w/n))
        m.box(0,6.172,.057,w+.175,.288,.483,hierro,M.metal)
      })
    }
    m.box(33.815,3.012,2.217*s,4.532,6.182,.169,sillar,M.ashlar)
    m.box(35.973,3.039,2.375*s,.596,6.366,.624,sillar,M.ashlar)
    for(const h of [.81,4.983,6.14])m.box(35.978,h,2.375*s,.724,.218,.776,zinc,M.metal)
  }
  m.box(34.15,4.096,0,4.2,.149,4.838,hierro,M.metal)
  m.box(34.15,3.996,0,3.132,.073,.193,0xffedc2,M.lamp)
  m.box(36.104,4.237,0,.131,.638,4.576,hierro,M.metal)
  letters(m,'MERCADO',[36.181,4.263,0],[0,-1],4.039,.591,0xfff0cf)
  // El testero y el dintel son de vidrio. Se conserva el vano central
  // y el paso de un lado al otro por debajo de la marquesina.
  m.box(31.771,5.188,0,.15,2.427,4.655,0x56716d,M.glass)
  m.box(31.76,8.094,0,.27,3.592,16.243,0x657e80,M.glass)
  for(let i=-5;i<=5;i++)m.box(31.896,8.094,i*1.592,.17,3.634,.132,hierro,M.metal)
  for(const h of [6.358,8.813,9.803])m.box(31.886,h,0,.262,.166,16.509,hierro,M.metal)
  for(const s of [-1,1])m.tri([31.721,7.877,8*s],[31.721,6.164,8*s],[31.721,6.164,19.388*s],zinc,M.metal)
}

function envolvente(m,frente,rect,volumen){
  m.floor(0,planta,0,71.81,38.847,0xccc6bc,M.tile,[-10,-6,10,6])
  m.at(pose(-35.24,0,0,Math.PI/2),()=>frente(m,true))
  for(const s of [-1,1]){
    rect(-35.18,s*9.564,2.123,13.114,9.37)
    const p=[[-33.459,15.91],[-36.39,15.91],[-36.39,17.114],[-34.029,19.418],[-33.459,19.418]]
      .map(([u,v])=>[u,s*v])
    volumen(p,6.312)
    prism(m,p,-.812,6.312,sillar,M.ashlar,0x71817e)
    const [a,b]=s>0?[p[3],p[2]]:[p[2],p[3]]
    frontage(m,a,b,w=>ventanal(m,w))
    m.at(pose(0,0,s*19.338,s===1?0:Math.PI),()=>lateralMercado(m,s,rect,finLevante(s)))
  }
  levante(m,volumen)
}

function puestos(site,dibuja){
  const {m,city,p,y,a,rect}=site
  // Dos hileras de cuatro puestos por cada mitad del mercado.
  // El hueco en el centro deja expedito el pasillo transversal.
  const fila=5.017
  m.at(pose(0,planta,0,Math.PI/2),()=>dibuja(m,null,fila,centros))
  for(const s of [-1,1])for(const [i,v] of centros.entries()){
    rect(-v,s*fila,5.617,3.254,4.16)
    const [x,z]=p(-v+Math.sin(i*2.7)*1.58,s*(fila+.572))
    city.vendors.push({x,y:y+planta,z,yaw:a+(s>0?0:Math.PI),style:1+(i+(s===1?3:0))%7,phase:i+s,gait:0,speed:0})
  }
}

export function* mercadoCentral(world,frente,dibuja){
  const {city}=world,[x,z,a]=mercado
  const p=(u,v)=>offset(mercado,u,v,a)
  const rect=(u,v,w,d,h)=>city.solid(...p(u,v),w,d,a,h)
  const volumen=(puntos,h)=>city.solidShape(puntos.map(q=>p(...q)),h)
  const y=city.land.platform(x,z,36.1,19.554,a,4.732,city.land.base(...p(-35,0)))
  city.halls.push({name:'Mercado Central',x,y,z,cos:Math.cos(a),sin:Math.sin(a),w:35.905,d:19.424,h:9.785,floor:planta})
  const puerta=city.entrances.get(14)
  Object.assign(puerta,{p:[x,z],face:p(-35.24,-2.295),access:p(-48.378,-2.537),pitch:-.293,
    description:'Calle Aguilar de Campoo'})
  // El último tramo se separa del eje de la calle para llegar a la
  // puerta desde el lado de la joyería, también al bajar del coche.
  connectStreet(city,puerta)
  const tramo=(distancia,fn)=>{
    const m=new LandmarkMesh()
    m.at(pose(x,y,z,a),()=>fn(m))
    world.attachLandmark(x,z,m,46,distancia,.68,distancia>150)
  }
  tramo(1157,m=>envolvente(m,frente,rect,volumen))
  yield
  tramo(1157,m=>armadura(m,rect))
  yield
  tramo(113,m=>puestos({m,city,p,y,a,rect},dibuja))
  yield
}
