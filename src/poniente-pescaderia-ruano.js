import { M, UP, tint } from './mesh.js'
import { offset } from './math.js'
import { linen } from './brisa.js'
import { elevationUV } from './balcones.js'
import { edificio } from './fincas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { flatRoof } from './azoteas.js'
import { plaza, solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'

const real=[-1232,119.88,.297],p=(u,v)=>offset(real,u,v,real[2])
const local=[...p(-31.538,0),.1671]
const cal=0xfff4dc,carbon=0x323838,mar=0x356677,arena=0xefe1c7
const colores=[0x41857a,0x337095,0xcf794d,0xc79552,0xa84c3d]
const tendido=[0xad3f38,0xe0954d,0xfff6e8,0x658db8,0x275363]

// Tres hileras de cuatro alturas en los callejones perpendiculares
// a Ruano. El bloque que remata la plaza al sur tiene otra crujía.
const hileras=[
  [-1214.185,103.75,2],[-1197.805,109.335,2],[-1182.07,114.81,0],
  [-1218.44,117.055,2],[-1202.575,122.58,2],[-1186.745,128.01,0],
  [-1223.08,131.275,3],[-1206.63,135.56,0],[-1190.96,141.155,0],
  [-1212.93,147.585,2]
]
const aproximadas=[[-1271.562,99.718,3],[-1272.943,117.268,3],[-1251.296,120.92,3],
  [-1252.358,102.957,3],[-1247.755,85.95,3]]

function puerta(m,x,y,c){
  panel(m,x,y-.147,.033,2.053,2.729,c,M.porcelain,[0,0,1.71,2.463])
  panel(m,x,y-.036,.052,1.456,2.387,carbon,M.metal)
  for(const s of [-1,1]){
    panel(m,x+s*.357,y+.175,.069,.611,1.871,0x465768,M.glass)
    panel(m,x+s*.357,y+.182,.083,.614,1.859,carbon,M.rail,[0,0,.625,1])
  }
  m.box(x,y+2.557,.224,2.161,.135,.533,cal,M.plaster)
}

function ventana(m,x,y,h,k,c,baja){
  const alto=Math.min(1.476,h-.763)
  panel(m,x,y+.672,.037,1.368,alto+.11,carbon,M.metal)
  panel(m,x,y+.719,.049,1.261,alto,0x47616d,M.window)
  const l=alto*(k%5===1?.976:.121+k%4*.178)
  panel(m,x,y+.719+alto-l,.069,1.227,l,k%3?cal:arena,M.shutter,[0,0,1.22,l])
  panel(m,x,y+.656,.124,1.509,.099,c,M.marble)
  if(baja || k%3===0)panel(m,x,y+.726,.143,1.327,baja?alto:.746,carbon,M.rail,[0,0,1.327,1])
  if(baja || k%6!==1)return
  for(const s of [-1,1])m.tube([x+s*.703,y+1.293,0],[x+s*.703,y+1.293,.502],.018,.018,carbon,M.metal,4,false)
  m.tube([x-.705,y+1.294,.485],[x+.705,y+1.294,.485],.01,.01,carbon,M.metal,4,false)
  for(let i=0;i<2;i++){
    const u=x-.628+i*.662
    linen(m,[u,y+1.301,.495],[u+.548,y+1.299,.495],i?.514:.718,tendido[(k+i)%tendido.length])
  }
}

function bloque(k){
  const color=colores[k%colores.length]
  return (m,b,city,detalle,frente)=>{
    const y=city.land.base(b.cx,b.cz),n=b.levels??Math.max(1,Math.round(b.height/3.34))
    volumen(m,b,city,cal,({i,x,z,w,yaw,low,base,wall})=>{
      wall()
      if(w<2.1)return
      const paso=(b.height-base-.387)/n
      const desnivel=base+.569-low
      panel(m,0,low,.013,w,desnivel,color,M.plaster)
      panel(m,0,b.height-.371,.044,w,.282,color,M.plaster)
      if(!detalle){
        panel(m,0,base+.467,.026,w-.12,b.height-base-.928,cal,M.lime,elevationUV(M.lime,w,n,k))
        return
      }
      const lado=offset([x,z],0,.311,yaw)
      if(city.buildingAt(...lado,.059))return
      const entradas=i===frente?Math.ceil(w/20.451):0
      const tramos=entradas||1,t=w/tramos
      for(let j=0;j<tramos;j++){
        const u=(j+.5-tramos*.5)*t
        let vanos=Math.max(2,Math.floor(t/2.461))
        if(entradas && vanos%2===0)vanos++
        for(let l=0;l<vanos;l++){
          const v=u+t*((l+.5)/vanos-.5)
          const suelo=city.land.base(...offset([x,z],v,0,yaw))-y
          for(let piso=0;piso<n;piso++){
            const r=29*k+11*i+5*l+piso
            if(entradas && 2*l+1===vanos && !piso)puerta(m,v,suelo,color)
            else ventana(m,v,piso?base+piso*paso:suelo,paso,r,color,!piso)
          }
        }
      }
      if(!city.survey && k===2 && i===frente){
        panel(m,0,b.height-1.19,.175,5.121,.776,cal,M.porcelain)
        letrero(m,'PLAZA DE LOS PESCADORES',0,b.height-.806,.19,4.811,.363,mar)
      }
    })
    flatRoof(m,b,city,[contorno(b)],y+b.height,0xc88e71,tint(color,1.16),false,detalle)
    return true
  }
}

function mosaico({m,on},x,z,giro,c){
  const q=(u,v,h=.086)=>on(x+u*giro,z+v*giro,h)
  m.quad(q(-.284,-.021),q(.014,-.161),q(.271,.002),q(.014,.166),c,M.porcelain,undefined,UP)
  m.tri(q(-.217,.005),q(-.434,.157),q(-.434,-.157),c,M.porcelain,UP)
  m.tri(q(.115,-.043,.094),q(.156,.021,.094),q(.101,.016,.094),cal,M.porcelain,UP)
}

function plazoleta(site){
  const {city,tree}=site
  const a=city.survey?-4.97:-2.414,b=city.survey?3.663:2.358
  const inicio=city.survey?-24.66:-41.861,fin=city.survey?22.221:14.316
  const borde=[[a,inicio],[b,inicio],[b,fin],[a,fin]]
  solado(site,borde,0xe3ceab,M.paving,.029)
  ribbon(site,borde,.223,0xb17a5b,M.ashlar,.053,true)
  // La cenefa cerámica se dibuja a ras del suelo para dejar libre el
  // acceso a las tres calles y a los bancos que miran hacia la plaza.
  const onda=Array.from({length:69},(_,i)=>{
    const v=inicio+(fin-inicio)*(i+.5)/69
    const paso=city.survey?Math.min(1,Math.min(Math.abs(v+7.273),Math.abs(v+22.782))/2.7):1
    return [a+.623+paso*(.237+.317*Math.sin(i*.796)),v]
  })
  ribbon(site,onda,.198,mar,M.porcelain,.066)
  for(let j=0;j<7;j++){
    const v=inicio+(fin-inicio)*(j+.5)/7+(city.survey && j===2?2.151:0)
    for(let k=0;k<3;k++)mosaico(site,a+1.464+k*.341,v+k*.514,j%2?-1:1,k===1?mar:0x358a8a)
  }
  if(!city.survey)return
  for(const [x,z] of [[-3.184,-7.273],[-3.361,-22.782],[2.853,-21.55]]){
    const [u,v]=site.p(x,z)
    const pie=city.features.cell(u,v).find(t=>t.type==='tree' && Math.hypot(u-t.x,v-t.z)<.147)
    if(pie)pie.copa='ficus'
    const lado=.681
    const lateral=[[x-lado,z-lado],[x+lado,z-lado],[x+lado,z+lado],[x-lado,z+lado]]
    solado(site,lateral,0x986c49,M.dirt,.054)
    ribbon(site,lateral,.084,0xd3be95,M.marble,.084,true)
  }
  tree(-4.121,-14.279,'bench',.887,-Math.PI/2)
}

export function plazaPescadores(world){
  const {city}=world,osm=city.survey
  for(const [k,t] of (osm?hileras:aproximadas).entries()){
    edificio(city,{nombre:'',real:t,local:t,dibuja:bloque(k)})
  }
  plaza(world,{real,local},plazoleta,44,217)
  vistaBarrio(city,'Pescadería',{key:'Pescadores',description:'Plaza de los Pescadores',
    access:osm?p(1.347,-9.381):p(-32.485,-3.695),face:osm?p(.419,5.113):p(-27.143,9.755),
    pitch:osm?-.101:-.026,hour:osm?14.778:15.524,
    carAccess:osm?p(24.551,-27.977):p(-5.677,10.031)})
}
