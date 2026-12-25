import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { contorno, frente, libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { plaza, solado, visita } from './plazas.js'

const ladrillo=0xc47a58,hueso=0xf0dfc9,cal=0xfcf9f0,rojo=0xc32320,amarillo=0xf8d75b
const sombra=0x32353a,metal=0xa7adae,azul=0x284965,negro=0x28272a

function rueda(m,s,z){
  const eje=(l,r,radio,c,mat)=>m.tube([l*s,.511,z],[r*s,.511,z],radio,radio,c,mat,12)
  eje(.802,1.202,.511,negro,M.rubber)
  eje(1.202,1.22,.304,metal,M.metal)
  eje(1.219,1.247,.182,0x535756,M.metal)
  eje(1.248,1.271,.084,metal,M.chrome)
}

// Las autobombas son escenografía del hangar. La cabina se orienta hacia
// la salida y los dos ejes apoyan en la rasante del patio de maniobras.
function autobomba(site,x,larga,n,tono){
  const {m,h,rect}=site
  const frente=larga?7.617:3.166
  const base=h(x,frente-1.228)
  const pendiente=Math.atan2(h(x,frente-5.704)-base,4.476)
  m.at(pose(x,base,frente-1.228,0,pendiente),()=>{
    const color=n%2?cal:amarillo
    for(const s of [-1,1])rueda(m,s,0)
    m.box(0,.808,-.042,1.7,.457,2.284,negro,M.metal)
    m.box(0,1.531,-.14,2.398,1.046,2.48,tono,M.metal)
    m.box(0,2.547,-.232,2.282,1.079,2.286,azul,M.glass)
    m.box(0,3.126,-.152,2.396,.179,2.479,tono,M.metal)
    m.box(0,1.861,1.109,2.397,.278,.077,cal,M.metal)
    letters(m,'BOMBEROS',[0,1.864,1.154],[1,0],1.698,.188,rojo)
    m.box(0,1.338,1.122,1.465,.629,.134,negro,M.metal)
    for(let i=0;i<5;i++)m.box(0,1.086+i*.115,1.196,1.406,.042,.023,metal,M.metal)
    m.box(0,.809,1.113,2.458,.453,.357,cal,M.metal)
    paño(m,0,.736,1.296,.503,.143,0x494959,M.metal)
    m.box(0,3.251,.622,1.947,.11,.284,metal,M.metal)
    m.box(0,3.344,.625,.843,.167,.256,cal,M.metal)
    for(const s of [-1,1]){
      for(const z of [-1.32,-.681,.882])m.box(s*1.151,2.552,z,.095,1.154,.121,tono,M.metal)
      m.tube([s*1.15,3.023,.768],[s*1.45,3.023,.806],.037,.037,negro,M.rubber,5)
      m.box(s*1.414,2.727,.813,.174,.555,.178,negro,M.metal)
      m.box(s*1.161,1.334,-.028,.116,.174,2.188,color,M.metal)
      m.box(s*1.141,.732,.85,.127,.434,.586,rojo,M.metal)
      m.box(s*1.179,.601,.847,.138,.081,.584,metal,M.chrome)
      m.tube([s*1.14,2.009,1.062],[s*.27,2.206,.996],.021,.021,negro,M.rubber,5)
      m.box(s*.913,.876,1.299,.447,.225,.043,negro,M.metal)
      m.box(s*.903,.876,1.328,.381,.142,.037,0xfffcdd,M.glass)
      m.box(s*1.146,.876,1.331,.087,.164,.037,0xf57d0b,M.metal)
      m.box(s*.677,3.344,.624,.556,.187,.286,0x1751bc,M.glass)
      m.box(s*.94,1.396,1.121,.209,.132,.064,0x104ecc,M.glass)
    }
    if(!larga)return
    m.box(0,.814,-3.775,1.524,.41,4.762,negro,M.metal)
    m.box(0,2.099,-3.774,2.446,2.046,4.701,tono,M.metal)
    m.box(0,3.146,-3.774,2.51,.111,4.826,metal,M.metal)
    for(const s of [-1,1]){
      rueda(m,s,-4.476)
      m.box(s*1.228,1.219,-3.777,.064,.175,4.706,color,M.metal)
      for(let j=0;j<3;j++){
        const z=-2.217-1.545*j
        m.box(s*1.229,2.176,z,.067,1.644,1.433,0xbec5c4,M.metal)
        for(let i=0;i<8;i++)m.box(s*1.269,1.491+i*.192,z,.024,.021,1.425,0x607079,M.metal)
        m.box(s*1.284,1.407,z,.059,.089,.581,sombra,M.metal)
      }
      m.box(s*.365,3.334,-3.572,.083,.162,5.201,metal,M.chrome)
    }
    for(let i=0;i<16;i++)m.box(0,3.338,-1.146-i*.318,.69,.067,.067,metal,M.metal)
  })
  rect(x,frente/2,2.526,frente+.214,3.382)
}

function cuartel(cara,ancho){
  return (m,b,city,detalle)=>volumen(m,b,city,ladrillo,({i,w,low,base,wall})=>{
    wall(-w/2,w/2,low,b.height,ladrillo,M.brick)
    const acceso=i===cara,planta=base+3.777
    m.box(0,b.height-.041,.051,w+.086,.146,.204,hueso,M.ashlar)
    paño(m,0,(low+base+.691)/2,.028,w,base+.691-low,hueso,M.ashlar)
    if(acceso)paño(m,0,(low+planta)/2,.063,ancho,planta-low,sombra,M.metal)
    if(w<3.274)return
    const n=Math.floor(w/3.166)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(!acceso)ventana(m,x,base+1.96,.073,1.877,1.426,hueso,azul,detalle,2)
      for(let y=planta+2.717;y<b.height-.93;y+=3.022){
        ventana(m,x,y,.078,2.24,1.488,hueso,azul,detalle,3)
        if(detalle)m.box(x,y+.809,.289,2.519,.144,.693,hueso,M.ashlar)
      }
    }
  })
}

function salida(site,n,paso){
  const {m,h,rect,patch}=site
  const real=site.city.survey,w=n*paso,d=real?5.67:3.72
  const borde=real?[[-w/2,0],[w/2,0],[w/2,18.19],[-w/2,10.44]]:
    [[-w/2,0],[w/2,0],[w/2,9.06],[-w/2,11.38]]
  solado(site,borde,0x928e87,M.paving,.008)
  // El alero y las jambas se prolongan hasta las columnas de la cochera.
  m.box(0,4.089,d/2,w+.62,.311,d+.174,ladrillo,M.brick)
  m.box(0,4.487,d,w+.641,1.187,.415,ladrillo,M.brick)
  m.box(0,5.088,d,w+.69,.103,.524,hueso,M.ashlar)
  const ancho=real?11.785:8.832
  m.box(0,4.514,d+.227,ancho,1.255,.064,cal,M.metal)
  letters(m,'BOMBEROS',[0,4.525,d+.269],[1,0],ancho-.496,1.026,rojo)
  for(const s of [-1,1]){
    const x=s*(w/2+.102),y=Math.min(h(x,d),h(x,0))-.191
    m.box(x,(5.063+y)/2,d/2,.424,5.063-y,d+.34,ladrillo,M.brick)
    m.box(x,5.054,d/2,.493,.122,d+.401,hueso,M.ashlar)
    rect(x,d/2,.473,d+.388,5.1)
  }
  for(let i=1;i<n;i++){
    const x=(i-n/2)*paso
    m.box(x,3.874,d/2,.129,.229,d,metal,M.metal)
    if(i===n/2){
      const y=h(x,d)
      m.post(x,y-.176,d-.317,4.174-y,.215,hueso,M.plaster,12)
      rect(x,d-.317,.417,.417,4.134)
    }
    patch(x,4.906,.103,9.664,amarillo,M.stripe,.033)
  }
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*paso
    m.box(x,3.896,d*.499,1.608,.077,.189,cal,M.light)
    autobomba(site,x,real && (j===1||j===4),j,j%3?rojo:0xc83626)
  }
}

export function bomberos(world){
  const {city}=world,real=city.survey
  const [u,v,cara,n,paso]=real?[1056.18,-1037.65,18,6,4.17]:[1058.46,-1022.14,0,2,4.918]
  const b=parcela(city,u,v,'')
  if(!b)return
  const {x,z,yaw}=frente(contorno(b),cara)
  const d=real?8.258:4.352
  if(!libre(city,x-(d*.5+.628)*Math.sin(yaw),z+(d*.5+.628)*Math.cos(yaw),n*paso+.694,d,yaw))return
  const origen=[x,z,yaw]
  b.modelo=cuartel(cara,n*paso)
  const site=plaza(world,{real:origen,local:origen},s=>salida(s,n,paso),real?24.67:14.19,266)
  visita(site,'San Luis','Bomberos','Parque de Bomberos · Santa Bárbara',
    real?[8.206,14.818]:[-5.58,9.729],[0,3.287],real?-.104:-.117,real?9.645:13.231,
    'autobombas parque de bomberos',real?[1050.593,-1073.785]:[1058.969,-999.089])
}
