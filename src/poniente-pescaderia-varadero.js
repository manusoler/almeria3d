import { M, tint } from './mesh.js'
import { along, offset, pose, TAU } from './math.js'
import { edificio } from './fincas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { explanada } from './poniente-pescaderia-maquinas.js'
import { vistaBarrio } from './vistas-barrio.js'

const piedra=0xe6c6a5,cal=0xfffbef,bronce=0x302d2e,marco=0x493634,vidrio=0x6a8089
const madera=0xc27937,oscuro=0x834724
const real=[-1396.31,358.11,-1.143],local=[-1399.113,367.199,2.94767]

// Las carpinterías de hierro se agrupan bajo una misma moldura de
// piedra. Solo los dos extremos se redondean hacia la clave.
function grupo(m,x,y,w,h,n,detalle){
  const paso=w/n
  panel(m,x,y-.201,.034,w+.329,h+.481,piedra,M.marble,[0,0,w/3,h/3])
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n*.5)*paso
    const ancho=paso*.786
    panel(m,u,y,.056,ancho,h,marco,M.metal)
    if(detalle){
      for(const s of [-1,1])panel(m,u+s*ancho*.231,y+.058,.075,ancho*.414,h*.728,vidrio,M.window)
      panel(m,u,y+h*.782,.076,ancho-.13,h*.191,vidrio,M.glass)
    }else panel(m,u,y+.059,.075,ancho-.13,h-.143,vidrio,M.window)
    if(detalle && (i===0 || i===n-1)){
      const s=i===0?-1:1,r=.371*ancho
      const a=u+s*ancho*.5,t=y+h
      const q=(j,d)=>[a+s*(d*Math.cos(j*Math.PI/8)-r),t-r+d*Math.sin(j*Math.PI/8),.087]
      for(let j=0;j<4;j++){
        m.tri([a,t,.087],q(j,r),q(j+1,r),piedra,M.marble,[0,0,1])
        m.quad(q(j,r),q(j,r-.055),q(j+1,r-.055),q(j+1,r),marco,M.metal,undefined,[0,0,1])
      }
    }
  }
  if(!detalle)return
  for(let k=0;k<=n;k++){
    const u=x+paso*(k-n*.5)
    m.box(u,y+h*.5-.087,.061,paso*.179,h+.647,.156,piedra,M.marble)
  }
  m.box(x,y-.103,.094,w+.476,.231,.218,piedra,M.marble)
  m.box(x,y+h+.194,.081,w+.439,.299,.179,piedra,M.marble)
}

function puerta(m,x,y,w,h,detalle){
  panel(m,x,y-.139,.052,w+.593,h+.441,piedra,M.marble)
  panel(m,x,y-.094,.082,w,h+.094,marco,M.metal)
  panel(m,x,y+h*.757,.093,w-.129,h*.221,vidrio,M.glass)
  for(const s of [-1,1]){
    const u=x+w*.243*s
    panel(m,u,y-.081,.101,w*.471,h*.743+.081,madera,M.iroko)
    if(!detalle)continue
    for(const [pie,luz] of [[.031,.16],[.208,.44],[.664,.067]]){
      panel(m,u,y+h*pie,.114,w*.346,h*luz,oscuro,M.iroko)
      panel(m,u,y+h*pie+.026,.126,w*.346-.057,h*luz-.052,0xb66a32,M.iroko)
    }
    panel(m,x+w*.066*s,y+1.013,.14,.059,.236,bronce,M.metal)
    m.box(x+s*(w*.5+.15),y+h*.5,.087,.284,h+.14,.203,piedra,M.marble)
  }
  if(detalle)m.box(x,y+h+.167,.094,w+.749,.321,.218,piedra,M.marble)
}

// Cada hoja corredera tiene tablones diagonales a inglete. Se recorta
// la fibra en los cuatro bordes sin superponerla al herraje central.
function porton(m,w,h,detalle){
  const pie=.139
  panel(m,0,pie-.118,.048,w+.947,h+.544,piedra,M.marble)
  panel(m,0,pie-.13,.069,w,h+.181,bronce,M.metal)
  const r=w*.472,alto=h-.077
  for(const s of [-1,1]){
    const x=s*w*.011
    panel(m,x+s*r*.5,pie,.084,r,alto,madera,M.iroko)
    if(!detalle)continue
    // Los dos cortes donde cambia de lado el extremo de la tabla son
    // límites de tramo. No se pierde ninguna esquina en las diagonales.
    const n=Math.ceil((r+alto)/.238)
    for(let i=0;i<n;i++){
      const a=(r+alto)*i/n,b=(r+alto)*(i+1)/n-.017
      const q=(v,t)=>[x+s*v,pie+t-v,.099]
      const pts=[q(Math.max(0,a-alto),a),q(Math.min(r,a),a)]
      if(a<r && b>r)pts.push(q(r,r))
      pts.push(q(Math.min(r,b),b),q(Math.max(0,b-alto),b))
      if(a<alto && b>alto)pts.push(q(0,alto))
      const c=tint(madera,.81+((i*3+13)%7)*.043)
      for(let k=a===0?2:1;k<pts.length-1;k++)m.tri(pts[0],pts[k],pts[k+1],c,M.iroko,[0,0,1])
    }
    m.box(s*(w*.5+.241),pie+h*.5,.052,.445,h+.187,.175,piedra,M.marble)
  }
  m.box(0,pie+h*.5,.094,.084,h+.164,.091,bronce,M.metal)
  panel(m,0,pie-.077,.142,.341,.285,bronce,M.metal)
}

function sello(m,y,r,detalle){
  if(!detalle){
    const q=(i,s)=>[s*r*Math.cos(i*TAU/12),y+s*r*Math.sin(i*TAU/12),.054]
    for(let i=0;i<12;i++){
      m.quad(q(i,1),q(i+1,1),q(i+1,.708),q(i,.708),bronce,M.metal)
    }
    panel(m,0,y-r*.411,.058,r*.307,r*.816,bronce)
    return
  }
  m.tube([0,y,.034],[0,y,.093],r,r,bronce,M.metal,36)
  m.tube([0,y,.094],[0,y,.104],r*.931,r*.931,cal,M.plaster,36)
  for(const [texto,a] of [['JUNTA DE OBRAS DEL PUERTO',2.296],['· ALMERÍA ·',-.731]]){
    for(let i=0;i<texto.length;i++){
      const t=a*(1-2*i/(texto.length-1))
      m.at(pose(0,y,.127,0,0,t),()=>{
        letrero(m,texto[i],0,(a>0?.728:-.731)*r,0,r*.151,r*.396,bronce)
      })
    }
  }
  // Ancla de hierro dentro de la leyenda circular de la Junta.
  m.tube([0,y+r*.35,.129],[0,y+r*.35,.137],r*.115,r*.115,bronce,M.metal,10)
  panel(m,0,y-r*.366,.141,r*.099,r*.745,bronce)
  panel(m,0,y+r*.149,.142,r*.521,r*.089,bronce)
  for(const s of [-1,1]){
    const q=(u,v)=>[u*r*s,y+v*r,.145]
    m.tri(q(0,-.418),q(.391,-.126),q(0,-.29),bronce,M.metal,[0,0,1])
    m.tri(q(.203,-.137),q(.394,-.059),q(.362,-.269),bronce,M.metal,[0,0,1])
  }
}

// El hueco octogonal del pretil atraviesa el muro y deja pasar la luz.
function pretil(m,x,y,w,n,detalle){
  const d=w/n,h=.689
  if(!detalle){
    panel(m,x,y,-.021,w,h,cal,M.plaster)
    panel(m,x,y+h,-.007,w,.104,piedra,M.marble)
    for(let i=0;i<n;i++)panel(m,x+d*(i+.5-n/2),y+.176,-.007,d*.488,.301,0x948b82)
    return
  }
  m.box(x,y+h+.057,-.039,w+.036,.123,.281,piedra,M.marble)
  for(let i=0;i<n;i++){
    const u=x+d*(i+.5-n/2)
    m.box(u-d*.481,y+.344,-.061,.089,h,.204,piedra,M.marble)
    for(const s of [-1,1]){
      const q=(a,b,z=.029)=>[u+a*d,y+h*.5+s*b*h,z]
      const anterior=[[-.5,0],[-.289,0],[-.288,.097],[-.148,.244],[.148,.244],[.288,.097],[.289,0],[.5,0]]
      for(let j=1;j<anterior.length;j++){
        const [l,f]=anterior[j-1],[r,g]=anterior[j]
        m.quad(q(l,f),q(r,g),q(r,.5),q(l,.5),cal,M.plaster,undefined,[0,0,1])
        if(j>1 && j<7)m.quad(q(l,f),q(l,f,-.187),q(r,g,-.187),q(r,g),0xc9ae8a,M.marble)
      }
    }
  }
}

function hastial(m,w,base,alero,h,principal,detalle){
  const a=.273*w,c=alero+.176
  m.tri([-a,alero,0],[a,alero,0],[0,h,0],cal,M.plaster)
  for(const s of [-1,1]){
    const x=s*(w*.5+a)*.5
    pretil(m,x,alero+.057,w*.5-a,w>24?6:4,detalle)
    grupo(m,x,1.203,(w*.5-a)*.704,alero-1.771,3,detalle)
    if(principal){
      puerta(m,w*.207*s,base,w*.046,alero-1.583-base,detalle)
    }else grupo(m,w*.181*s,1.201,w*.114,alero-1.763,2,detalle)
    const u=s*w*(principal?.141:.088),tope=h-(h-alero)*Math.abs(u)/a
    m.box(u,(tope+c)*.5,.073,.437,tope-c,.175,piedra,M.marble)
    if(detalle)m.box(u,tope-.197,.056,.55,.177,.239,piedra,M.marble)
    m.box(s*a,alero*.5,.074,.468,alero+.334,.189,piedra,M.marble)
    const r=principal?.141:.088
    m.box(w*r*s,alero*.5,.057,.414,alero,.144,piedra,M.marble)
    const ancho=Math.hypot(a,h-alero),giro=-s*Math.atan2(h-alero,a)
    m.at(pose(s*a*.5,(h+alero)*.5,.057,0,0,giro),()=>{
      m.box(0,-.057,0,ancho+.123,.187,.241,piedra,M.marble)
      if(detalle)m.box(0,-.109,.117,ancho+.2,.049,.048,0xc19675,M.marble)
    })
  }
  if(principal)grupo(m,0,.958,w*.246,alero-1.541,4,detalle)
  else porton(m,w*.155,alero-.614,detalle)
  sello(m,alero+(h-alero)*.425,Math.min(w*.039,(h-alero)*.27),detalle)
}

function cubierta(m,b,frente,y){
  const p=contorno(b),a=p[frente],d=p[(frente+1)%4],q=p[(frente+2)%4],r=p[(frente+3)%4]
  const alto=y+b.height,bajo=y+b.alero
  const v=([x,z],t)=>[x,t,z]
  for(const s of [-1,1]){
    const t=.5+s*.273
    const p0=v(along(a,d,.5),alto),p1=v(along(r,q,.5),alto)
    const p2=v(along(r,q,t),bajo),p3=v(along(a,d,t),bajo)
    const lado=s>0?[p0,p3,p2,p1]:[p3,p0,p1,p2]
    m.quad(...lado,s>0?0xafb6a6:0xbfc4b9,M.siding,[0,0,4.657,2.573])
  }
}

function maquinas(m,b,city,detalle,frente){
  const h=b.alero
  volumen(m,b,city,cal,({i,x,z,w,yaw,low,base,wall})=>{
    if(!city.survey && i%2===frente%2 && i!==frente){
      // En el plano local el muelle queda más de tres metros por debajo
      // de la calle. Prolongar el zócalo hasta la base del talud.
      const suelo=city.land.height(x,z)-city.land.base(b.cx,b.cz)-.481
      if(suelo<low)wall(-w/2,w/2,suelo,low,piedra,M.ashlar)
    }
    wall(-w/2,w/2,low,h)
    panel(m,0,low,.016,w,.781-low,piedra,M.ashlar,[0,0,w/3,(.781-low)/3])
    m.box(0,h-.065,.062,w+.264,.199,.218,piedra,M.marble)
    if(detalle){
      m.box(0,.761,.008,w+.069,.162,.071,piedra,M.marble)
      m.box(0,h-.189,.076,w+.224,.069,.235,0xd7b18b,M.marble)
    }
    for(const s of [-1,1]){
      m.box((w*.5-.211)*s,h*.5,.041,.472,h+.113,.185,piedra,M.marble)
      if(detalle)m.box((w*.5-.211)*s,h-.362,.052,.561,.254,.251,piedra,M.marble)
    }
    if(i%2===frente%2){
      const y=city.land.base(...offset([x,z],w*.207,0,yaw))-city.land.base(b.cx,b.cz)
      hastial(m,w,Math.min(base,y),h,b.height,i===frente,detalle)
      return
    }
    pretil(m,0,h+.062,w,12,detalle)
    for(const s of [-1,1])grupo(m,s*w*.25,1.202,w*.358,h-1.769,3,detalle)
    m.box(0,h*.5,.043,.461,h,.171,piedra,M.marble)
  },h,0xada99d)
  cubierta(m,b,frente,city.land.base(b.cx,b.cz))
  return true
}

export function varadero(world){
  const {city}=world,osm=city.survey
  const b=edificio(city,{nombre:'Sala Varadero',real:[-1396.31,358.11,2],local:[-1399.113,367.199,3],dibuja:maquinas})
  if(!b)return
  // Sin plantas en la cartografía. La estimación del hastial se limita
  // al volumen genérico. El alero fija la cota útil de oclusión.
  if(osm && !b.levels && b.height===3.1)b.height=8.94
  b.alero=b.height*.604
  const origen=osm?real:local,p=(u,v)=>offset(origen,u,v,origen[2])
  if(osm)explanada(world,real)
  vistaBarrio(city,'Pescadería',{key:'Varadero',description:'Antigua Casa de Máquinas del Varadero',
    access:osm?p(-11.34,19.86):p(3.095,30.98),face:osm?p(0,7.573):p(0,7.201),
    pitch:osm?-.146:-.074,hour:11.487,carAccess:osm?p(10.811,15.77):p(16.617,22.64)})
}
