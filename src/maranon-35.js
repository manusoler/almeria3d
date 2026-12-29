import { edificio } from './edificio-calle.js'
import { letters } from './lettering.js'
import { contorno, frente, maceta, paño, reja } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const cal=0xffefd7,ladrillo=0xbd8266,arena=0xbaa084,aluminio=0xf0f0ee,hierro=0x3c3934

// Dos cuerpos casi simétricos. A la izquierda está cerrada toda la
// primera terraza. En las de arriba hay tanto correderas como balcones.
function ala({m,w,h,i,low,ventana,balcon,detalle},s){
  const u=s*w*.257,d=w*.431,x=-s*w*.178
  paño(m,0,(low+h)/2,.011,w,h-low,ladrillo,M.brick,[0,0,w/3,h/3])
  paño(m,s*w*.072,(3.27+h)/2,.025,w*.212,h-3.27,cal)
  paño(m,0,.052,.034,w,1.017,arena,M.ashlar,[0,0,w/2,.613])
  for(let k=0;k<4;k++){
    const y=k*3.133+.856
    ventana(x,y,1.351,1.46,21*k+i)
    m.box(x,y+1.558,.139,1.705,.248,.18,cal,M.plaster)
    if(!k){
      ventana(u,y,d-.129,1.46,36+i)
      if(detalle){
        reja(m,u,y+.742,.239,d,1.66,aluminio)
        reja(m,x,y+.742,.233,1.562,1.67,aluminio)
      }
      continue
    }
    const base=y-.782,cerrada=s<0?k!==2:k===2
    if(cerrada){
      m.box(u,base+1.361,.298,d,2.799,.713,aluminio,M.metal)
      paño(m,u,base+1.819,.665,d-.128,1.581,0x4c6069,M.window)
      if(detalle){
        for(let l=-1;l<=1;l++)paño(m,u+l*d*.25,base+1.795,.679,.054,1.798,aluminio,M.metal)
        paño(m,u,base+2.403,.687,d-.111,k===2?.755:.362,0xe5ddd0,M.shutter)
      }
    }else{
      ventana(u,base,d*.732,2.314,8*k+i)
      if(detalle)maceta(m,u-s*d*.274,base,.422,.183)
    }
    balcon(u,base,d+.124,.741,hierro,s<0 && k===1?aluminio:null)
  }
  m.box(0,h-.107,.128,w+.102,.214,.419,cal,M.marble)
  m.box(0,3.124,.126,w,.189,.281,cal,M.plaster)
}

function escalera({m,w,puerta,detalle}){
  puerta(0,35,1.548)
  paño(m,0,7.743,.044,1.287,8.936,0x827667,M.window)
  for(const s of [-1,1])m.box(.69*s,7.76,.141,.129,8.991,.24,cal,M.plaster)
  if(detalle){
    for(let i=0;i<5;i++)paño(m,(i-2)*.24,7.743,.106,.043,8.964,arena,M.metal)
    for(let j=0;j<=29;j++)paño(m,0,3.285+j*.307,.118,1.284,.049,arena,M.metal)
  }
  m.box(0,13.821,-1.14,w+.131,1.477,2.286,cal,M.plaster)
  m.box(0,14.611,-1.111,w+.422,.144,2.537,arena,M.marble)
  if(detalle)for(const u of [-.51,0,.51])paño(m,u,13.852,.056,.177,.67,hierro)
}

function portal(datos){
  const {m,w,i,h,low,detalle,ventana,calle}=datos
  if(i===3 || i===9)return ala(datos,i===3?-1:1)
  if(i===6)return escalera(datos)
  paño(m,0,(low+h)/2,.018,w,h-low,ladrillo,M.brick,[0,0,w/3,h/3])
  if(w<1.891)return
  const n=Math.max(1,Math.floor(w/2.744))
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*w/n
    for(let k=0;k<4;k++){
      const y=.869+k*3.133
      ventana(x,y,1.218,1.47,11*i+5*j+k)
      if(!k && detalle)reja(m,x,y+.741,.194,1.324,1.531,aluminio)
    }
  }
  if(i===2 && detalle)calle(w/2-.898,2.712,'HERMANOS PINZÓN')
}

// La cancela queda abierta entre los dos muretes. Se comparte su
// anchura de paso con los obstáculos y con el camino hasta la puerta.
function muro(m,x,y,z,yaw,w,detalle){
  m.at(pose(x,y,z,yaw),()=>{
    for(const s of [-1,1]){
      const u=s*(w/4+.4),d=w/2-.8
      m.box(u,.323,0,d,.998,.262,arena,M.ashlar)
      m.box(u,.843,0,d,.094,.343,cal,M.marble)
      m.box(s*.977,.916,0,.354,2.157,.401,arena,M.granito)
      if(!detalle)continue
      reja(m,u+s*.143,1.403,.033,d-.318,1.048,hierro)
      m.at(pose(s*.842,.021,-.389,s*Math.PI/2),()=>reja(m,0,.919,0,.839,1.822,hierro))
      maceta(m,u,.905,.017,.24,s>0?0xc84354:0xf0c675)
    }
    m.box(-.981,1.514,.221,.32,.233,.056,cal,M.porcelain)
    letters(m,'35',[-.981,1.51,.259],[1,0],.238,.188,0x243b53)
  })
}

export function maranon35(city,finca){
  const b=city.survey?finca(648.7,221.5):finca(672.78,186.76)
  if(!b || b.facades || contorno(b).length!==(city.survey?22:4))return
  const p=contorno(b)
  if(!city.survey){
    // En el trazado aproximado el frente es más corto. Recortar el
    // zaguán dentro de esa misma finca, sin desplazar a sus vecinos.
    const {x,z,yaw,w}=frente(p,3),q=(u,v)=>offset([x,z],u,v,yaw)
    const mitad=.177*w
    b.outer=b.points=[...p,q(-mitad,0),q(-mitad,-3.65),q(-1.459,-4.171),
      q(1.459,-4.171),q(mitad,-3.65),q(mitad,0)]
  }
  const q=contorno(b),{x,z,yaw,w}=frente([q[4],q[9]],0)
  const y=city.land.base(x,z),g=(u,v)=>offset([x,z],u,v,yaw)
  const v=frente(q,6)
  for(const s of [-1,1]){
    city.solid(...g(s*(w/4+.4),0),w/2-.8,.362,yaw,2.037)
    city.solid(...g(s*.852,-.403),.095,.864,yaw,1.889)
  }
  edificio(b,13.186,cal,[0,1,2,3,4,5,6,7,8,9,10,16,19],datos=>{
    portal(datos)
    if(datos.i!==6)return
    const base=y-city.land.base(b.cx,b.cz)
    const [u,d]=offset([0,0],x-v.x,z-v.z,-v.yaw)
    muro(datos.m,u,base,d,yaw-v.yaw,w,datos.detalle)
  })
  return {entrada:g(0,.162),acceso:g(0,1.284),portal:offset([v.x,v.z],0,1.472,v.yaw),face:[v.x,v.z]}
}
