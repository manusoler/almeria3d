import { bandas, guiaBillar, inicioBillar, mesaTrece, tapete, troneras } from './billar-fisica.js'
import { posicion } from './interior-deporte.js'
import { letters } from './lettering.js'
import { basis, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const {x:a,z:b,alto:h,radio:r,borde,labio}=tapete
const madera=0x8d4a2e,negro=0x15141a,rojo=0xc33039,granate=0x942131
const laton=0xd79c54,crema=0xfbecce,metal=0xaab5be,azul=0x2a88f6

// El paño y las bandas cambian de color de una sala a otra.
export function tablero(m,paño=rojo,banda=granate){
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*(a-.134),z=t*(b-.137)
      m.post(x,0,z,.065,.092,metal,M.chrome,10)
      m.post(x,.065,z,.437,.056,negro,M.metal,10,.108)
    }
    const x=s*(a+borde*.5),z=s*(b+borde*.5)
    m.box(x,.562,0,borde,.36,b*2,madera,M.iroko)
    m.box(0,.562,z,(a+borde)*2,.36,borde,madera,M.iroko)
    m.box(x,h-.048,0,borde,.112,2*b,laton,M.iroko)
    m.box(0,h-.048,z,2*(a+borde),.112,borde,laton,M.iroko)
    for(const i of [-3,-2,-1,1,2,3])
      m.post(x,h+.009,b*i/4,.003,.009,crema,M.light,6)
    for(const i of [-1,0,1])m.post(a*i/2,h+.009,z,.003,.009,crema,M.light,6)
    m.box(s*(a+borde-.003),.552,0,.026,.148,.936,negro,M.metal)
    for(let i=0;i<5;i++)m.ellipsoid(s*(a+borde+.007),.524,.316-i*.063,r,r,r,crema,M.paint,8,5)
    m.box(0,.539,s*(b+borde),.352,.083,.012,negro,M.metal)
    m.box(s*(a+borde-.003),.553,-.745,.029,.21,.173,metal,M.chrome)
    m.box(s*(a+borde+.011),.603,-.745,.012,.016,.073,negro,M.metal)
    for(const t of [-1,1]){
      m.box(s*(a+borde),h-.015,t*(b-.041),.015,.057,.137,metal,M.chrome)
      m.box(s*(a-.003),h-.015,t*(b+borde),.218,.057,.015,metal,M.chrome)
    }
  }
  m.box(0,h-.046,0,2*a,.092,2*b,paño,M.seat)
  for(const [x,z,u,v] of bandas){
    m.tube([x,h+.019,z],[u,h+.019,v],labio,labio,paño,M.paint,8)
    m.box((x+u)/2,h+.012,(z+v)/2,Math.abs(x-u)+.019,.043,Math.abs(z-v)+.019,banda,M.seat)
    for(const [i,j] of [[x,z],[u,v]])m.post(i,h-.009,j,.042,labio,banda,M.paint,9)
  }
  for(const [x,z] of troneras){
    m.post(x,h+.008,z,.005,.076,negro,M.rubber,18)
    m.post(x,h+.014,z,.002,.058,0x08070b,M.rubber,18)
  }
  // Cuadrado de tiza y triángulo de madera en los dos extremos.
  m.box(-.556,h+.022,-.552,.026,.024,.026,azul,M.paint)
  m.post(-.556,h+.034,-.552,.002,.008,0x1d3f72,M.paint,7)
  const marco=[[-.152,.627],[.152,.627],[0,.38]]
  for(let i=0;i<3;i++){
    const [x,y]=marco[i],[u,v]=marco[(i+1)%3]
    m.tube([x,y,b+borde+.026],[u,v,b+borde+.026],.011,.011,madera,M.iroko,6)
  }
}

export function lamparas(m){
  const cota=2.286
  m.tube([0,cota,0],[0,3.376,0],.024,.024,negro,M.metal,8)
  m.tube([0,cota,-.564],[0,cota,.564],.029,.029,negro,M.metal,8)
  for(const s of [-1,1]){
    const z=s*.564
    m.post(0,cota-.137,z,.166,.051,negro,M.metal,9)
    m.post(0,cota-.235,z,.133,.182,0x234973,M.metal,16,.049)
    m.post(0,cota-.248,z,.017,.175,laton,M.chrome,16)
    m.post(0,cota-.251,z,.006,.163,crema,M.lamp,16)
  }
}

function taco(m){
  const eje=(z,v,u,t,c)=>m.tube([0,0,z],[0,0,v],u,t,c,M.paint,9)
  eje(0,.013,.006,.006,azul)
  eje(.013,.029,.006,.0066,crema)
  eje(.029,.774,.0066,.011,0xe9bf7e)
  eje(.774,.79,.011,.011,laton)
  eje(.79,1.083,.011,.014,0x5d2921)
  eje(1.083,1.421,.014,.015,negro)
  eje(1.421,1.445,.015,.015,crema)
}

function esfera(m,n){
  const c=n===1?0xffce12:n===2?0x1766ef:n===8?0x181724:0xfff9f0
  m.ellipsoid(0,0,0,r,r,r,c,M.paint,16,11)
  if(!n)return
  for(const s of [-1,1])m.at(pose(0,0,0,0,-s*Math.PI/2),()=>{
    m.tube([0,0,r-.003],[0,0,r+.0002],.011,.011,crema,M.paint,14)
    letters(m,String(n),[0,0,r+.0006],[1,0],.011,.016,negro,null,M.paint)
  })
}

function rodamiento(q){
  const [x,y,z,w]=q.giro
  return basis([1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],
    [2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],
    [2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)],
    [q.x,h+r-q.caida*q.caida*.097,q.z])
}

function punteado(d,x,z,angulo,l,y,base){
  const u=Math.sin(angulo),v=-Math.cos(angulo)
  const n=Math.max(1,Math.floor(l/.038))
  for(let i=1;i<n;i++)d.push(mul(base,pose(x+u*l*i/n,y,z+v*l*i/n,angulo)))
}

export function montarBillar(m,r,sitio=mesaTrece,paño,banda,sombra=0x6a1723){
  const base=posicion(r,sitio),inicio=inicioBillar(sitio)
  const {u,v}=sitio
  m.at(pose(u,0,v),()=>tablero(m,paño,banda))
  r.block(u,v,(a+borde)*2,(b+borde)*2,h+.038)
  r.mobiles=[]
  const movil=(dibujar,transformacion)=>{
    const mesh=new Mesh(512)
    dibujar(mesh)
    r.mobiles.push({mesh,...transformacion})
  }
  // Los focos se apartan de las dos vistas de juego.
  movil(lamparas,{motion:(time,e)=>e?.practica?null:base})
  for(const q of inicio.bolas)movil(o=>esfera(o,q.n),{motion(time,e){
    const t=e?.practica?.bolas.find(b=>b.n===q.n)??q
    if(t.caida<1)return mul(base,rodamiento(t))
  }})
  movil(o=>o.post(0,0,0,.001,.031,sombra,M.seat,12),{copies(time,e){
    return (e?.practica??inicio).bolas.filter(q=>!q.fuera).map(q=>mul(base,pose(q.x,h+.001,q.z)))
  }})
  movil(taco,{motion(time,e){
    const p=e?.practica
    if(!p || p.fin || p.fase==='rodando')return
    const {x,z}=p.bolas[0],a=p.angulo
    const retiro=p.fase==='golpe'?1-smooth(0,.096,p.t):1
    const d=.031+(.034+.192*p.fuerza)*retiro
    return mul(base,pose(x-d*Math.sin(a),h+tapete.radio+.003,z+d*Math.cos(a),a,-.096))
  }})
  // Una misma malla para todos los puntos y una sola consulta de la guía.
  r.frame=(time,e)=>{
    const p=e?.practica
    if(p && (p.fase==='apuntar' || p.fase==='fuerza'))return guiaBillar(p)
  }
  movil(o=>o.box(0,0,0,.006,.003,.017,crema,M.light),{copies(time,e,g){
    const d=[]
    if(g){
      const p=e.practica,{x,z}=p.bolas[0]
      punteado(d,x,z,p.angulo,g.tramo,h+.023,base)
      if(g.toca)punteado(d,g.toca.x,g.toca.z,g.salida,.273,h+.023,base)
    }
    return d
  }})
  movil(o=>{
    const f=t=>[tapete.radio*Math.sin(t),0,tapete.radio*Math.cos(t)]
    for(let i=0;i<20;i++)o.tube(f(TAU*i/20),f(TAU*(i+1)/20),.002,.002,0x91f7de,M.light,4,false)
  },{motion:(time,e,g)=>g?mul(base,pose(g.u,h+.026,g.v)):null})
}
