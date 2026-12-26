import { along, bounds, offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { districtRooms, registerRoom } from './rooms.js'
import { rocodromo } from './climbbox.js'
import { gimnasio } from './o3.js'

const blanco=0xfbfafa,tinta=0x1d212a,rojo=0xf04328,acero=0xa9b3b9
const barrio='Cortijo Grande'

function cumbre(m,x,y,z,w,h,color){
  m.tri([x-w/2,y,z],[x+w/2,y,z],[x,y+h,z],color,M.plaster,[0,0,1])
}

// Portón plegable de chapa blanca con el pico negro que continúa hasta el dintel.
function benitagla(m,w,detalle){
  const u=1.732,l=-w/4-.42
  m.box(u,2.52,.045,5.75,5.12,.105,blanco,M.metal)
  for(const s of [-1,1])m.box(u+s*2.941,2.535,.092,.13,5.23,.184,acero,M.metal)
  if(detalle){
    for(let i=-22;i<=22;i++)
      m.box(u+i*.124,2.544,.105,.024,4.997,.035,0xe4e6ec,M.metal)
    for(const x of [-2.841,-1.421,0,1.421,2.841])paño(m,u+x,2.52,.13,.023,5.04,acero)
    for(const s of [-1,1])m.box(u+s*.161,1.2,.192,.041,.348,.112,tinta,M.metal)
    paño(m,l+.312,1.139,.053,1.012,2.324,0xb6babf,M.metal)
    m.box(l+.312,1.13,.076,.927,2.211,.059,0xecf0f3,M.metal)
    m.box(l+.68,1.08,.121,.038,.187,.055,tinta,M.metal)
  }
  for(const s of [-1,1])m.tri([u+2.847*s,1.136,.139],[u+2.847*s,4.449,.139],
    [u+s*.988,4.449,.139],tinta,M.plaster,[0,0,1])
  cumbre(m,u,4.448,.139,1.976,1.745,tinta)
  letters(m,'CLIMBBOX',[u,.626,.146],[1,0],5.42,1.156,tinta)
  m.box(l,4.725,.134,3.966,.93,.236,0x263344,M.metal)
  cumbre(m,l-1.42,4.492,.264,.678,.568,blanco)
  letters(m,'CLIMBBOX',[l+.378,4.728,.263],[1,0],2.713,.628,blanco)
  if(detalle)for(const y of [4.304,5.153])m.box(l,y,.255,3.855,.021,.027,acero,M.metal)
}

function victoria(m,w,detalle){
  m.box(0,2.251,.048,6.189,4.58,.151,tinta,M.metal)
  paño(m,0,2.089,.135,5.873,4.236,0x363943,M.window)
  for(const x of [-2.934,-1.997,-.967,0,.967,1.997,2.934])
    m.box(x,2.114,.159,.079,4.286,.095,tinta,M.metal)
  for(const y of [.15,2.522,3.433,4.223])m.box(0,y,.169,5.916,.103,.119,tinta,M.metal)
  paño(m,0,1.255,.215,5.991,.111,rojo)
  for(const s of [-1,1]){
    m.box(s*.131,1.149,.258,.047,.669,.102,acero,M.metal)
    m.box(s*3.18,2.198,.115,.163,4.44,.218,rojo,M.metal)
    if(detalle)for(const y of [1.052,1.471])m.box(s*2.445,y,.198,.942,.031,.061,0xcacdd1,M.metal)
  }
  m.box(0,4.357,.401,7.223,.139,.945,tinta,M.siding)
  m.box(0,4.358,.89,7.223,.097,.039,rojo,M.metal)
  m.box(0,5.329,.105,Math.min(w-.651,9.221),1.782,.203,tinta,M.metal)
  letters(m,'CROSSFIT',[-.88,5.34,.218],[1,0],5.96,1.303,blanco)
  letters(m,'O3',[2.983,5.34,.219],[1,0],1.858,1.792,rojo)
}

function taller(m,b,w,y,detalle){
  const col=[0x426b86,0x596873,0x317a79][b]
  m.box(-.919,2.32,.049,5.68,4.719,.103,col,M.metal)
  for(const s of [-1,1])m.box(-.919+s*2.82,2.37,.121,.162,4.836,.187,tint(col,.71),M.metal)
  if(detalle){
    for(let i=1;i<27;i++)paño(m,-.919,.173*i,.111,5.512,.016,tint(col,.64))
    paño(m,3.129,1.157,.041,1.13,2.352,col,M.metal)
    m.box(3.489,1.02,.08,.063,.212,.077,acero,M.metal)
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*1.522
    m.box(x,y-.88,.042,1.509,1.035,.152,acero,M.metal)
    paño(m,x,y-.88,.132,1.412,.941,0x61747c,M.window)
  }
  m.box(0,4.864,.36,w-.633,.121,.981,col,M.siding)
}

// Dos aguas con la cumbrera entre los centros de los testeros, aunque la
// medianera no sea perpendicular a la calle. Los lucernarios siguen el faldón.
function cubierta(m,b,city,i,y,rise,detalle){
  const p=contorno(b),a=p[i],q=p[(i+1)%4],r=p[(i+2)%4],l=p[(i+3)%4]
  const h=city.land.base(b.cx,b.cz)+y
  const cum=(a,b)=>{const [x,z]=along(a,b,.5);return [x,h+rise,z]}
  const A=cum(a,q),B=cum(l,r),C=([x,z])=>[x,h,z]
  const mix=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t)
  m.tri(C(a),C(q),A,blanco,M.siding)
  m.tri(C(r),C(l),B,blanco,M.siding)
  for(const [f,g] of [[a,l],[r,q]]){
    const u=f===a?A:B,v=f===a?B:A
    m.quad(C(f),u,v,C(g),0xc3c7c7,M.siding,[0,0,3.9,22])
    m.tube(C(f),u,.081,.081,acero,M.metal,5)
    m.tube(C(f),C(g),.099,.099,acero,M.metal,5)
    if(detalle){
      const punto=(x,z)=>{
        const t=mix(mix(C(f),C(g),z),mix(u,v,z),x)
        t[1]+=.019
        return t
      }
      for(const z of [.19,.44,.69])
        m.quad(punto(.28,z),punto(.86,z),punto(.86,z+.049),punto(.28,z+.049),0xe9f8ff,M.glass)
    }
  }
  m.tube(A,B,.105,.105,blanco,M.metal,6)
}

function modelar(b,i,tipo){
  const deporte=typeof tipo==='string',climb=tipo==='Climbbox'
  const alto=deporte?6.817:6.342+tipo*.146,rise=deporte?1.52:1.291
  b.height=alto+rise
  b.modelo=(m,b,city,detalle)=>{
    volumen(m,b,city,blanco,({i:lado,base,w,low,wall})=>{
      wall()
      if(lado!==i)return
      const h=alto-base
      m.at(pose(0,base,0),()=>{
        const color=climb?blanco:deporte?0x333943:0xe4e0d7
        paño(m,0,(h+low-base)/2,.009,w,h-low+base,color,M.siding,[0,0,w,h*2.49])
        if(climb){
          paño(m,-w/4-.41,2.945,.019,w/2-.918,6.472,blanco,M.buffBrick,[0,0,1.13,2.24])
          benitagla(m,w,detalle)
        }else if(deporte)victoria(m,w,detalle)
        else taller(m,tipo,w,h,detalle)
        m.box(0,h-.106,.087,w+.069,.231,.352,acero,M.metal)
        if(detalle){
          m.post(-w/2+.189,low-base,.121,h-low+base,.083,acero,M.metal)
          if(deporte){
            const x=climb?-1.479:3.685
            m.box(x,2.019,.063,.403,.322,.088,climb?tinta:rojo,M.metal)
            letters(m,climb?'28':'47',[x,2.018,.123],[1,0],.327,.295,blanco)
          }
        }
      })
    },alto)
    cubierta(m,b,city,i,alto,rise,detalle)
    return true
  }
}

// La fila que falta en el extracto queda entre Tejidos Ricardo y Mizoki.
// Se conserva cada medianera y se comprueba la disponibilidad parcela a parcela.
function hilera(city){
  const trasera=[[1831,398],[1841.67,393.02],[1851.71,387.07],[1862.1,381.55],[1872.66,375.71]]
  const calle=[[1851.2,433.4],[1861.6,427.53],[1871.63,421.98],[1882.04,416.24],[1892.55,409.86]]
  let box
  for(let j=0;j<4;j++){
    const lado=(fila,f)=>along(fila[j],fila[j+1],f)
    const a=lado(calle,.008),q=lado(calle,.992)
    const points=[a,q,along(lado(trasera,.992),q,.004),along(lado(trasera,.008),a,.004)],lim=bounds(points)
    if(!city.available(points,lim,true))continue
    city.addBuilding({points,type:'warehouse',levels:1,height:7.8},lim)
    const b=city.buildings.at(-1)
    if(j===2)box=b
    else modelar(b,0,j===3?2:j)
  }
  return box
}

function puerta(city,b,i,climb){
  if(!b)return
  const key=climb?'Climbbox':'O3',roomId=climb?districtRooms.climbbox:districtRooms.o3
  const street=climb?'Calle Benitagla':'Calle de Fuente Victoria',number=climb?'28':'47'
  const name=climb?'Rocódromo Climbbox':'CrossFit O3',u=climb?1.732:0,d=climb?18.97:19.45
  const {x,z,yaw,w}=frente(contorno(b),i)
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const acera=climb?3.162:2.671,access=p(u,acera),face=p(u-(climb?.857:0),.147)
  const aliases=climb?'climbox boulder búlder escalada':'crossfit o3 box entrenamiento'
  const view={key,access,face,aliases,pitch:-.294,hour:11.5,roomId,description:name+' · '+street+', '+number}
  connectStreet(city,view)
  // Separar el coche del tramo que une la puerta con la calzada. También
  // se vuelve al inicio de ese tramo al salir y pedir otra ruta al GPS.
  const calle=city.net.nearest(...p(u-5.3,acera),{walk:true,radius:22})
  if(calle)view.carAccess=[calle.x,calle.z]
  if(!vistaBarrio(city,barrio,view))return
  b.name=name
  modelar(b,i,key)
  const comercio=alta(city,b,i,w/2+u-1.6,w/2+u+1.6,'sport',name,number,null,street)
  if(comercio)Object.assign(comercio,{aliases,arrival:view})
  registerRoom(city,roomId,[...p(0,-d),1,yaw],city.land.base(...access)+.11,{
    name,label:name,aliases,doors:[[u,d+acera,acera-.117]],d,exit:[u,d-.5],
    carAccess:view.carAccess,streetWalk:view.streetWalk,...(climb?rocodromo:gimnasio)
  })
}

export function* navesDeporte(city){
  const local=!city.survey
  const nave=(x,z)=>city.blocks.cell(x,z).find(b=>!b.name && !b.modelo && !b.modelled && !b.facades &&
    !b.passages && !b.minHeight && !b.holes && Math.hypot(b.cx-x,b.cz-z)<.15 && contorno(b).length===4)
  puerta(city,local?nave(1725.9,362.05):nave(1826.6,378.3),local?3:0,true)
  yield
  puerta(city,local?nave(1928.64,382.1):hilera(city),local?3:0,false)
  yield
}
