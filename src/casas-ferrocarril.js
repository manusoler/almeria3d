import { compresor } from './alzados-picos.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'
import { ventana } from './ventanas.js'

const teja=0xad503d,rojo=0x9a3e34,arcilla=0xc47852,claro=0xe7d1b3,acero=0x584540
const cal=0xfff8ec,vidrio=0x514f53,gris=0xbcaaa1

// Las cajas de escalera sobresalen de las cubiertas. La fila da un
// salto hacia el sur entre el segundo y el tercer portal. En el extremo
// de levante se deja sitio a la calle de servicio que termina en fondo de saco.
const cuerpos=[
  {pisos:4,alto:14.885,puertas:[0],
    p:[[57.573,16.014],[34.742,16.454],[35.002,24.845],[58.116,23.431]]},
  {pisos:4,alto:13.667,puertas:[0],
    p:[[77.032,15.222],[57.528,15.679],[57.573,16.014],[58.116,23.431],[78.185,23.168],[77.58,19.362]]},
  {pisos:6,alto:20.633,puertas:[-11.634,7.931],
    p:[[115.22,17.29],[77.58,19.362],[78.185,23.168],[78.834,28.311],[116.269,25.668]]}
]
const laterales=[-1,1]
const alto=.486,fondo=1.334,ancho=2.528,huella=.317

function acceso(m,x,y,h,n,detalle){
  const u=x-ancho*.5
  m.box(x,y+h*.5+.556,.106,ancho+.093,h+1.141,.288,teja,M.brick)
  paño(m,x,y+h*.5+.564,.255,ancho-.114,h+1.113,teja,M.brick,[0,0,1.102,h/2])
  for(const s of laterales)m.box(x+s*1.307,y+h*.5+.671,.169,.162,h+1.366,.528,rojo,M.brick)
  const c=y+alto
  paño(m,x,c+1.239,.271,ancho-.109,2.526,acero,M.metal)
  for(const s of laterales){
    paño(m,x+.593*s,c+1.081,.288,1.064,2.026,0x443c3a,M.glass)
    if(detalle){
      paño(m,x+.593*s,c+1.061,.311,1.058,2.071,acero,M.rail,[0,0,1.41,1])
      m.box(x+s*.128,c+1.043,.327,.072,.647,.077,claro,M.chrome)
      m.box(x+s*1.168,c+1.309,.27,.112,2.567,.166,acero,M.metal)
    }
  }
  paño(m,u+ancho-.334,c+2.291,.318,.483,.303,cal,M.porcelain)
  letters(m,'54',[u+ancho-.334,c+2.291,.333],[1,0],.387,.243,0x254285)
  m.box(x,c-.334,fondo/2,ancho,.667,fondo,gris,M.granito)
  if(detalle)for(let i=0;i<3;i++){
    const a=alto*(3-i)/4
    m.box(x,y+a*.5-.041,fondo+huella*(i+.5),ancho,a+.081,huella,claro,M.marble)
    m.box(x,y+a-.021,fondo+huella*(i+1),ancho,.043,.025,gris,M.metal)
  }
  for(let j=1;j<=n;j++){
    const a=y+.64+h*j/n
    paño(m,x,a,.265,1.955,.912,0xded1b4,M.rail,[0,0,2.761,1])
    if(detalle)for(let k=-2;k<=2;k++)paño(m,x,a+k*.201,.287,2.014,.054,teja,M.brick)
  }
}

function hoja(m,x,y,k,detalle,baranda){
  const h=1.476
  if(!detalle)return paño(m,x,y,.048,1.337,h,k%4?vidrio:claro,M.window)
  ventana(m,x,y,.039,1.365,h,claro,vidrio,true)
  const d=[.736,.144,1.387,.845,.321,.104,1.216][k%7]
  paño(m,x,y+(h-d)*.5,.146,1.296,d,cal,M.shutter,[0,0,.852,d])
  if(baranda){
    paño(m,x,y-.352,.243,1.494,.773,cal,M.rail,[0,0,1.323,1])
    m.box(x,y+.042,.251,1.526,.054,.062,cal,M.metal)
  }
  if(k%11===1)compresor(m,x+.941,y-.664)
}

function viviendas(m,b,city,detalle){
  const {alto:h,pisos,puertas}=b.ferrocarril
  const base=city.land.base(b.cx,b.cz)
  return volumen(m,b,city,arcilla,({i,x,z,w,yaw,low,wall})=>{
    const fachada=i===0,trasera=w>14 && Math.cos(yaw)>.8
    wall(-w/2,w/2,low,h,arcilla,M.brick)
    if(!fachada && !trasera)return
    const cota=u=>city.land.base(...offset([x,z],u,0,yaw))-base
    const t=h/pisos
    paño(m,0,h-.476,.012,w,.953,rojo,M.plaster)
    m.box(0,h-.966,.094,w,.094,.291,claro,M.marble)
    const dividir=(a,b)=>{
      const d=b-a,u=(a+b)*.5,y=cota(u)
      if(fachada){
        m.box(u,y-.074,fondo/2,d,1.161,fondo,rojo,M.plaster)
        m.box(u,y+alto,fondo*.5,d,.059,fondo+.052,gris,M.marble)
        if(detalle){
          const n=Math.ceil(d/2.037)
          for(let k=0;k<=n;k++)m.post(a+.05+(d-.1)*k/n,y+alto,fondo-.067,.897,.033,acero,M.metal,5)
          for(const j of [.23,.64,.911])m.box(u,y+alto+j,fondo-.067,d,.047,.048,acero,M.metal)
        }
      }
      const n=Math.round(d/2.725)
      for(let j=0;j<pisos;j++)for(let k=0;k<n;k++){
        const key=13*k+j*3+(b>0?7:2)
        hoja(m,a+d*(k+.5)/n,(j+.564)*t,key,detalle,fachada && j>0 && key%5!==1)
      }
    }
    let a=-w/2
    if(fachada)for(const [k,u] of puertas.entries()){
      dividir(a,u-ancho*.5)
      const y=b.cotasPortal[k]-base
      acceso(m,u,y,h-y,pisos,detalle)
      a=u+ancho*.5
    }
    dividir(a,w/2)
  },h,0xb05b4c)
}

function escalinatas(city,b){
  const {x,z,w,yaw}=frente(contorno(b),0)
  const q=(u,v)=>offset([x,z],u,v,yaw)
  const tramo=(u,v)=>city.solid(...q((u+v)*.5,fondo*.5),v-u,fondo,yaw,alto+.926)
  let a=-w/2
  b.cotasPortal=[]
  for(const u of b.ferrocarril.puertas){
    tramo(a,u-ancho*.5)
    // Tomar la rasante a pie del primer peldaño, incluso donde el borde
    // de la acera queda algo más alto que el terreno de la parcela.
    const base=walkLevel(city,...q(u,fondo+3*huella+.05))
    b.cotasPortal.push(base)
    city.addStep(...q(u,fondo*.5),ancho,fondo+.001,yaw,base+alto)
    for(let i=0;i<3;i++)city.addStep(...q(u,fondo+huella*(i+.5)),ancho,huella+.001,yaw,base+alto*(3-i)/4)
    a=u+ancho*.5
  }
  tramo(a,w/2)
  return q
}

export function portales54(city,p){
  const plantas=cuerpos.map(f=>f.p.map(([u,v])=>p(u,v)))
  if(plantas.some(points=>!city.available(points,bounds(points))))return
  const portales=[]
  for(const [i,points] of plantas.entries()){
    const f=cuerpos[i]
    city.addBuilding({points,height:f.alto,levels:f.pisos+1,type:'apartments'},bounds(points))
    const b=city.buildings.at(-1)
    b.ferrocarril=f
    b.modelo=viviendas
    const q=escalinatas(city,b)
    for(const u of f.puertas)portales.push({face:q(u,.255),access:q(u+.353,1.044)})
  }
  return portales
}
