import { M } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { cancha } from './molinos-barrio-chocillas.js'
import { paving } from './suelo.js'
import { libre, parcela, paño, reja, volumen } from './levante-arquitectura.js'
import { cristalera, ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const albero=0xf6d687,ocre=0xedab58,marfil=0xfff0cc,rojo=0xb0452b
const pino=0x275947,acero=0x838579,vidrio=0x49616c

function letrero(m,y,detalle){
  m.box(0,y,.126,7.976,1.437,.211,pino,M.metal)
  m.box(0,y+.737,.14,8.127,.116,.327,marfil,M.plaster)
  letters(m,'C.E.I.P. SAN GABRIEL',[.213,y,.249],[1,0],5.726,.68,marfil)
  if(!detalle)return
  for(let i=0;i<16;i++){
    const p=(j,r)=>[-3.281+r*Math.cos(j*TAU/16),y+r*Math.sin(j*TAU/16),.253]
    m.tri(p(i,.229),p(i+.5,.502),p(i+1,.229),albero,M.tile)
    m.tri(p(i,.229),p(i+1,.229),p(0,0),ocre,M.tile)
  }
}

function hueco(m,x,y,w,bajo,detalle){
  paño(m,x,y,.041,w+.29,1.525,albero)
  ventana(m,x,y,.08,w,1.277,acero,vidrio,detalle,4)
  if(!detalle)return
  m.box(x,y+.698,.097,w+.277,.129,.332,0xffe6b3,M.marble)
  if(bajo){
    reja(m,x,y,.207,w+.059,1.366,0x565951)
    for(const s of [-1,1])m.box(x,y+s*.456,.22,w+.067,.039,.037,acero,M.metal)
  }else{
    const alto=.127+.075*(Math.round((x+15)*3)%4)
    paño(m,x,y+.612-alto*.5,.173,w-.089,alto,marfil,M.metal)
  }
}

// Los dos pabellones tienen planta baja y alta con huellas diferentes.
// Cada franja de ladrillo remata en la banda amarilla que une los pilares.
function bloque(puerta,cartel,gimnasio=false){
  return (m,b,city,detalle)=>volumen(m,b,city,marfil,({i,x,z,w,yaw,low,base,wall})=>{
    const alto=b.minHeight || 0,tope=b.height,pañoAlto=tope>5
    wall(-w/2,w/2,low,tope,gimnasio?ocre:marfil,gimnasio?M.plaster:M.brick)
    if(!alto){
      paño(m,0,(low+base+.411)*.5,.019,w,base+.411-low,0xbb9672,M.ashlar)
      m.box(0,3.051,.045,w+.031,.528,.143,albero,M.plaster)
    }
    if(pañoAlto){
      m.box(0,tope-.311,.042,w+.052,.697,.166,albero,M.plaster)
      m.box(0,tope+.039,.088,w+.086,.102,.276,acero,M.metal)
    }
    if(w<3.036)return
    const n=Math.max(1,Math.floor(w/4.083)),paso=w/n
    const ventanaW=Math.min(paso-1.119,3.041)
    if(i===cartel)letrero(m,tope-1.666,detalle)
    for(let j=0;j<n;j++){
      const u=paso*(j-(n-1)*.5)
      const cota=base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
      if(!alto){
        if(i===puerta && Math.abs(u)<paso*.61){
          const d=Math.min(ventanaW+.46,3.443)
          cristalera(m,u,cota-.082,d,2.489,pino,vidrio,detalle)
          m.box(u,cota+2.464,.447,d+.292,.193,1.174,pino,M.metal)
          for(const s of [-1,1])m.box(u+s*(d+.135)/2,cota+1.174,.096,.178,2.567,.332,marfil,M.plaster)
        }else hueco(m,u,Math.min(cota+1.767,1.956),ventanaW,true,detalle)
      }
      if(pañoAlto && (i!==cartel || Math.abs(u)>4.129+ventanaW*.5)){
        hueco(m,u,tope-1.589,ventanaW,false,detalle)
      }
      if(detalle && j>0 && j%2===0){
        const x=u-paso*.5
        if(i===cartel && Math.abs(x)<4.137)continue
        m.post(x,low,.138,tope-low,.062,acero,M.metal,6)
        for(let y=tope-.238;y>low;y-=1.716)m.post(x,y,.138,.059,.089,rojo,M.metal,6)
      }
    }
  },b.height,0xcab08a)
}

function aularios(city){
  const primerPiso=(x,z)=>city.blocks.cell(x,z).find(b=>b.type==='school' && b.minHeight===3.1 &&
    Math.hypot(b.cx-x,b.cz-z)<.027 && !b.modelled && !b.modelo && !b.facades && !b.passages)
  const patio=parcela(city,1569.43,-503.56,''),arriba=primerPiso(1562.68,-500.6)
  const deportivo=parcela(city,1563.57,-539.29,''),anexo=primerPiso(1563.57,-539.24)
  if(!patio || !arriba || !deportivo || !anexo)return false
  patio.modelo=bloque(8,-1)
  arriba.modelo=bloque(-1,16)
  deportivo.modelo=bloque(0,-1,true)
  anexo.modelo=bloque(-1,-1,true)
  return true
}

export function sanGabriel(world){
  const {city}=world,real=city.survey
  const origen=real?[1550.9,-526.6,0]:[1578.61,-526.86,-.29]
  const p=(u,v)=>offset(origen,u,v,origen[2])
  if(real){
    if(!aularios(city))return
  }else{
    const patio=parcela(city,1576.05,-535.3,'')
    if(!patio)return
    patio.height=6.446
    patio.modelo=bloque(1,1)
  }
  const [x,z]=real?p(-.833,7.82):p(-9.678,7.196)
  const a=real?Math.PI/2:origen[2],w=real?27.316:22.345,d=real?11.996:11.657
  if(libre(city,x,z,w,d,a))forecourt(world,[x,z,a],site=>{
    if(real){
      const limite=[[1543.07,-498.9],[1552.24,-498.97],[1557.42,-506.99],
        [1557.3,-517.3],[1557.04,-536.81],[1542.58,-536.9]]
      paving(site,limite.map(([u,v])=>offset([0,0],u-x,v-z,-a)),0xc4a482,M.paving,-.062)
    }
    cancha(site,w,d,true,0xc99c68,0x608e7d)
  },23,261)
  vistaBarrio(city,'El Diezmo',{key:'SanGabriel',description:'CEIP San Gabriel · Patio de recreo',
    access:real?p(-4.286,-4.625):p(-14.297,13.026),face:real?p(13.932,8.361):p(-1.532,-.264),
    carAccess:real?[1537.42,-525.841]:[1558.699,-501.786],pitch:real?-.088:-.085,hour:11.738})
}
