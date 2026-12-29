import { campanarioIldefonso, remateIldefonso } from './campanario-ildefonso.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xeed4a7,piedra=0xcab691,hierro=0x342f2b,gris=0x756960
const roble=0x513328,oro=0xc9a267,vidrio=0x3e4651,celeste=0x326482
const cornisa=8.581,atico=9.804,valle=5.712

function cruces(m){
  for(const s of [-1,0,1]){
    const x=s*.775,h=s?1.239:1.518
    m.box(x,h/2,0,.112,h,.118,cal,M.marble)
    m.box(x,.784,0,.799,.101,.118,cal,M.marble)
  }
}

function ranuras(m,x,y){
  for(let i=-1;i<=1;i++){
    const u=x+i*.836
    paño(m,u,y+3.721,.024,.191,6.54,gris)
    paño(m,u+.04,y+3.762,.033,.122,6.426,hierro,M.glass)
    const v=y+3.701
    if(i)m.box(u,v,.07,.217,.552,.088,crema,M.plaster)
    for(const j of [v-1.153,v+2.286])m.box(u,j,.075,.366,.071,.153,piedra,M.marble)
  }
}

function placa(m,x,y,nombre){
  m.box(x,y,.067,1.678,.395,.106,cal,M.porcelain)
  paño(m,x,y,.13,1.599,.326,celeste,M.porcelain)
  letters(m,nombre,[x,y,.145],[1,0],1.514,.169,cal)
}

function puerta(m,u,y,detalle){
  paño(m,u,y+1.846,.055,4.413,3.713,hierro)
  for(const s of [-1,1]){
    const x=u+s*1.082
    m.box(x,y+1.402,.079,2.139,2.801,.094,roble,M.iroko)
    if(!detalle)continue
    for(const j of [-1,1])for(let i=0;i<3;i++){
      const a=x+.508*j,h=y+.584+i*.821
      paño(m,a,h,.142,.913,.787,hierro)
      paño(m,a,h,.164,.811,.686,0x68402d,M.iroko)
    }
    m.box(u+s*.225,y+1.248,.193,.068,.736,.094,oro,M.chrome)
  }
  paño(m,u,y+3.213,.072,4.311,.81,vidrio,M.window)
  for(let k=-4;k<=4;k++)m.box(u+k*.501,y+3.215,.107,.041,.827,.103,hierro,M.metal)
  m.box(u,y+.041,.132,4.449,.145,.32,gris,M.granito)
}

// Soporte de pared sobre la franja peatonal, junto a la línea del cable.
function aplique(m,u,y){
  m.box(u,y,.113,.132,.52,.217,hierro,M.metal)
  m.tube([u,y-.18,.193],[u,y+.256,.85],.042,.036,hierro,M.metal,6)
  m.box(u,y+.257,.947,.343,.091,.491,hierro,M.metal)
  m.box(u,y+.181,.983,.276,.083,.349,0xffe0b3,M.lamp)
}

function frentePrincipal(m,lado,detalle,local=false){
  const {w,base,suelo}=lado
  const s=local?-1:1,entrada=s*(w/2-3.328)
  const y=suelo(entrada)
  puerta(m,entrada,y,detalle)
  const u=entrada-s*3.643
  paño(m,u,y+2.149,.045,2.58,.722,piedra,M.marble)
  letters(m,'PARROQUIA',[u,y+2.315,.071],[1,0],1.98,.211,hierro)
  letters(m,'SAN ILDEFONSO',[u,y+2.021,.071],[1,0],2.359,.268,hierro)
  const n=local?4:5
  for(let i=0;i<n;i++){
    const a=entrada+s*(.984-i*(local?2.894:3.231))
    ventana(m,a,base+5.967,.043,local?1.785:2.043,2.087,hierro,i===4?vidrio:0x735044,detalle,3,true)
  }
  const b=-s*(w/2-1.477)
  if(local)ranuras(m,b,suelo(b))
  if(detalle){
    m.box(0,base+3.979,.083,w,.039,.043,piedra,M.metal)
    for(const a of [-1,1]){
      const x=a*(w/2-.224)
      m.box(x,base+4.033,.085,.092,8.118,.117,piedra,M.metal)
    }
    if(!local){
      placa(m,-w/2+1.593,suelo(-w/2)+2.304,'ENRIQUE GRANADOS')
      for(const u of [-7.83,6.372])aplique(m,u,base+4.032)
    }
  }
}

// Portón de la hermandad, en la calle estrecha. El acceso diario
// de la iglesia y la placa de la parroquia quedan en Enrique Granados.
function porton(m,u,y,detalle){
  m.box(u,y+2.76,.046,4.992,5.63,.092,piedra,M.ashlar)
  paño(m,u,y+2.72,.121,4.579,5.433,hierro,M.iroko)
  for(const s of [-1,1]){
    const x=u+s*1.108
    m.box(x,y+2.691,.154,2.174,5.289,.046,0x644331,M.iroko)
    if(detalle){
      for(let j=0;j<5;j++){
        paño(m,x,y+.612+j*1.024,.193,1.912,.931,0x3c2b26)
        paño(m,x,y+.61+j*1.024,.212,1.776,.814,0x785038,M.iroko)
      }
      m.box(u+s*.182,y+1.357,.241,.074,.482,.082,oro,M.metal)
    }
  }
  m.box(u,y+5.537,.174,5.168,.168,.397,cal,M.marble)
  paño(m,u,y+6.253,.069,3.725,.659,0x254338,M.tile)
  letters(m,'ESPERANZA MACARENA',[u,y+6.256,.079],[1,0],3.451,.382,cal)
}

function celosia(m,x,w,y,top,detalle){
  const zocalo=y+1.559,alto=top-zocalo
  paño(m,x,(zocalo+y-.614)/2,.046,w,2.173,gris,M.granito,[0,0,w/3,.74])
  for(const h of [zocalo,top])m.box(x,h,.058,w+.082,.105,.197,cal,M.marble)
  if(!detalle){
    paño(m,x,zocalo+alto*.5,.062,w,alto,piedra,M.rail,[0,0,w*1.6,alto*2])
    return
  }
  const n=Math.max(2,Math.round(w/.356)),paso=alto/12
  for(let j=1;j<12;j++)m.box(x,zocalo+j*paso,.025,w,.091,.149,cal,M.plaster)
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),zocalo+alto/2,.016,.093,alto,.143,cal,M.plaster)
}

function chaflan(m,l,detalle){
  const {i,base,wall}=l
  wall()
  if(i===1){
    ranuras(m,0,base)
    ventana(m,0,base+8.411,.063,2.14,.757,hierro,vidrio,detalle,1)
  }
  if(i===5)ventana(m,0,base+8.337,.068,2.545,.819,hierro,vidrio,detalle,2)
  if(i===0)m.at(pose(0,l.top,-.246),()=>cruces(m))
}

function cierre(m,b,city,detalle){
  // La crujía baja en L es un patio ventilado. Sólo el zócalo tiene
  // cubierta opaca. Las barras de la celosía dejan ver el chaflán.
  const h=b.height
  return volumen(m,b,city,crema,({i,w,low,base,wall})=>{
    if(i>=2 && i<=4)return
    if(i===5){
      wall(-w/2,w/2,low,h)
      if(detalle)placa(m,0,base+2.436,'N. S. DE LAS MERCEDES')
    }else{
      wall(-w/2,w/2,low,base+1.531,gris,M.granito)
      celosia(m,0,w,base,h,detalle)
    }
  },1.381,0xb6a28d)
}

function nave(m,b,city,detalle,local=false){
  const y=city.land.base(b.cx,b.cz),nivel=b.height
  return volumen(m,b,city,crema,l=>{
    const {x,z,w,yaw,i,base,wall}=l
    const suelo=u=>city.land.base(...offset([x,z],u,0,yaw))-y
    wall()
    if(i===3)frentePrincipal(m,{...l,suelo},detalle,local)
    if(!local && i===9)porton(m,-w/2,suelo(-w/2),detalle)
    if(!local && i===10){
      ranuras(m,w/2-1.769,base)
      if(detalle){
        placa(m,w/2-2.067,base+2.506,'ACOSTA')
        aplique(m,w/2-3.719,base+4.038)
      }
    }
    if(local && i===0){
      const u=-w/2+7.928
      porton(m,u,suelo(u),detalle)
      const v=-w/2+2.253
      paño(m,v,valle/2,.021,4.51,valle,gris)
      celosia(m,v,4.508,suelo(v),valle,detalle)
      m.box(v,nivel+.639,-1.839,4.506,1.285,3.678,crema,M.plaster)
      m.at(pose(v,nivel+1.284,-.69),()=>cruces(m))
    }
    m.box(0,nivel-.081,.057,w+.084,.161,.163,crema,M.plaster)
  },nivel,0x9c8178)
}

export function sanIldefonso(city){
  const f=fincasCentro(city),real=city.survey
  const t=real?f(314.635,-694.145):f(239.68,-673.91)
  if(!t || t.facades || t.passages || contorno(t).length!==(real?11:4))return
  const p=contorno(t),ubicacion=(i,u,v)=>{
    const l=frente(p,i)
    return offset([l.x,l.z],u-l.w/2,v,l.yaw)
  }
  const lado=frente(p,3),y=city.land.base(t.cx,t.cz)
  const portal=ubicacion(3,real?lado.w-3.328:3.328,0)
  const salida=real?p[9]:ubicacion(0,7.928,0)
  const arriba=real?[310.74,-702.365]:ubicacion(3,3.889,-3.561)
  if(real){
    const c=f(328.585,-684.895),d=f(328.05,-691.33),a=f(...arriba)
    if(!a || !c || !d || [c,d,a].some(v=>v.name!==t.name))return
    const altura=(k,h)=>y+h-city.land.base(k.cx,k.cz)
    c.height=altura(c,valle)
    c.modelo=cierre
    const h=altura(d,atico)
    d.height=h+1.518
    d.modelo=(m,b,city,detalle)=>volumen(m,b,city,crema,l=>chaflan(m,{...l,top:h},detalle),h)
    a.height=altura(a,remateIldefonso)
    a.modelo=(m,b,city,detalle)=>{
      m.at(pose(b.cx,y,b.cz,lado.yaw),()=>campanarioIldefonso(m,detalle))
      return true
    }
    t.modelo=nave
    t.height=cornisa
  }else{
    t.modelo=(m,b,city,detalle)=>{
      nave(m,{...b,height:cornisa},city,detalle,true)
      m.at(pose(arriba[0],y,arriba[1],lado.yaw),()=>campanarioIldefonso(m,detalle))
      return true
    }
    t.height=remateIldefonso
  }
  return {portal,salida,arriba}
}
