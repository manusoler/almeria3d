import { clamp } from './math.js'

// Coordenadas en el plano del paño. La blanca sale desde el lado +Z.
// Las bandas terminan en labios redondeados, abiertos hacia las seis troneras.
export const tapete={x:.495,z:.99,alto:.786,radio:.0286,borde:.103,labio:.014}
export const mesaTrece={tipo:'billar',nombre:'Billar',accion:'Jugar al billar',color:0xffba70,
  u:-1.577,v:1.886,yaw:0,acceso:[-.398,2.053,1.08],meta:3}

const {x:a,z:b,radio:r,labio}=tapete
// Con el radio de la bola y del labio, la zona de rebote se solapa
// con la de caída incluso entre dos pasos de un tiro a máxima fuerza.
const abertura=.085
export const troneras=[],bandas=[]
for(const s of [-1,1]){
  troneras.push([s*(a+.022),0])
  bandas.push([-(a-abertura),s*(b+labio),a-abertura,s*(b+labio)])
  for(const t of [-1,1]){
    troneras.push([s*(a+.011),t*(b+.011)])
    bandas.push([s*(a+labio),t*.079,s*(a+labio),t*(b-abertura)])
  }
}

function bola(n,x,z){
  return {n,x,z,vx:0,vz:0,giro:[0,0,0,1],caida:0,fuera:false}
}

export function inicioBillar(sitio=mesaTrece){
  const bolas=[bola(0,0,.49),bola(1,-.253,-.256),bola(2,.216,-.047),bola(8,.249,-.492)]
  return {sitio,bolas,fase:'apuntar',angulo:direccion(bolas[0],bolas[1]),fuerza:0,tiempo:0,
    golpes:0,faltas:0,t:0,resto:0,girando:0,fin:false,metidas:[],golpe:0,anotadas:0,sonido:0}
}

const direccion=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z)
export function taco(p){
  if(p.fase==='apuntar'){
    p.t=p.girando=0
    p.fase='fuerza'
    p.fuerza=.12
    return true
  }
  if(p.fase!=='fuerza')return false
  p.fase='golpe'
  p.t=0
  return true
}

// La guía se detiene en el primer contacto. En un corte, la otra bola
// saldrá por la línea entre los centros en el instante del choque.
export function guiaBillar(p){
  const [blanca,...colores]=p.bolas
  const dx=Math.sin(p.angulo),dz=-Math.cos(p.angulo)
  const {x,z}=blanca
  const tope=(u,d,l)=>d===0?Infinity:((d>0?l:-l)-u)/d
  let tramo=Math.max(0,Math.min(tope(x,dx,a-r),tope(z,dz,b-r)))
  let toca
  for(const q of colores){
    if(q.fuera)continue
    const u=q.x-x,v=q.z-z,normal=dx*v-dz*u,dist=u*dx+v*dz
    if(dist<=0 || Math.abs(normal)>=2*r)continue
    const antes=Math.max(0,dist-Math.sqrt(4*r*r-normal*normal))
    if(antes>tramo)continue
    tramo=antes
    toca=q
  }
  const u=x+tramo*dx,v=z+tramo*dz
  const salida=toca?direccion({x:u,z:v},toca):0
  return {u,v,tramo,toca,salida}
}

// Acumula el giro de rodadura alrededor del eje perpendicular al avance.
// Cada tramo conserva la orientación que dejó el rebote anterior.
function rodar(q,vel,dt){
  const t=vel*dt/(2*r),s=Math.sin(t)/vel
  const dx=q.vz*s,dz=-q.vx*s,w=Math.cos(t)
  const [i,j,k,l]=q.giro
  q.giro[0]=w*i+dx*l-dz*j
  q.giro[1]=w*j+dz*i-dx*k
  q.giro[2]=w*k+dz*l+dx*j
  q.giro[3]=w*l-dx*i-dz*k
}

function choque(p,q,o){
  const x=o.x-q.x,z=o.z-q.z,dist2=x*x+z*z
  if(dist2>=4*r*r)return
  const d=Math.sqrt(dist2),dx=d?x/d:1,dz=d?z/d:0,k=(2*r-d)*.5
  q.x-=k*dx;q.z-=k*dz
  o.x+=k*dx;o.z+=k*dz
  const v=(q.vx-o.vx)*dx+(q.vz-o.vz)*dz
  if(v<=0)return
  const impulso=v*.974
  q.vx-=impulso*dx;q.vz-=impulso*dz
  o.vx+=impulso*dx;o.vz+=impulso*dz
  p.golpe=Math.max(p.golpe,v)
}

function cojin(p,q,x,z,u,v){
  const l=x===u?clamp((q.z-z)/(v-z),0,1):clamp((q.x-x)/(u-x),0,1)
  const dx=q.x-x-l*(u-x),dz=q.z-z-l*(v-z),d2=dx*dx+dz*dz
  if(d2>=(r+labio)**2 || !d2)return
  const d=Math.sqrt(d2),k=(r+labio-d)/d
  q.x+=k*dx;q.z+=k*dz
  const vn=(q.vx*dx+q.vz*dz)/d
  if(vn>=0)return
  q.vx-=1.784*vn*dx/d;q.vz-=1.784*vn*dz/d
  p.golpe=Math.max(p.golpe,-vn*.57)
}

function mover(p,q,dt){
  if(q.fuera){
    if(q.caida>=1)return
    q.caida=Math.min(1,q.caida+dt/.206)
    q.x+=(q.hoyo[0]-q.x)*dt*18
    q.z+=(q.hoyo[1]-q.z)*dt*18
    return
  }
  const v=Math.hypot(q.vx,q.vz)
  if(v){
    const sigue=v-dt*.332
    q.x+=q.vx*dt;q.z+=q.vz*dt
    rodar(q,v,dt)
    const freno=sigue>.014?sigue/v:0
    q.vx*=freno;q.vz*=freno
  }
  if(Math.abs(q.x)<a-r && Math.abs(q.z)<b-r)return
  for(const hoyo of troneras){
    if((q.x-hoyo[0])**2+(q.z-hoyo[1])**2>.056**2)continue
    q.hoyo=hoyo
    q.fuera=true
    q.vx=q.vz=0
    if(q.n)p.metidas.push(q.n)
    else p.faltas++
    p.anotadas++
    return
  }
  for(const banda of bandas)cojin(p,q,...banda)
}

function sacar(p){
  const [blanca,...colores]=p.bolas
  // Deja espacio para que la blanca nunca aparezca dentro de otra bola.
  for(const x of [0,.121,-.121,.242]){
    if(colores.some(q=>!q.fuera && Math.hypot(q.x-x,q.z-.49)<r*2+.002))continue
    Object.assign(blanca,bola(0,x,.49))
    return
  }
}

function paso(p,dt){
  p.t+=dt
  p.tiempo+=dt
  if(p.fase==='golpe'){
    if(p.t<.096)return
    p.fase='rodando'
    p.anotadas=0
    p.golpes++
    const v=.23+2.764*p.fuerza
    p.bolas[0].vx=v*Math.sin(p.angulo)
    p.bolas[0].vz=-v*Math.cos(p.angulo)
    p.golpe=v*.83
    p.t=0
  }
  for(const q of p.bolas)mover(p,q,dt)
  for(const [i,q] of p.bolas.entries()){
    if(q.fuera)continue
    for(let j=i+1;j<p.bolas.length;j++){
      const o=p.bolas[j]
      if(!o.fuera)choque(p,q,o)
    }
  }
  if(p.bolas.some(q=>q.fuera?q.caida<1:q.vx || q.vz))return
  const [blanca,...colores]=p.bolas
  const objetivo=colores.find(q=>!q.fuera)
  p.aviso=blanca.fuera?'Blanca · +1':p.anotadas?'¡Dentro!':''
  p.fase=objetivo?'apuntar':'fin'
  p.fin=!objetivo
  p.t=p.fuerza=p.girando=0
  if(!objetivo)return
  if(blanca.fuera)sacar(p)
  p.angulo=direccion(blanca,objetivo)
}

// Un toque corto mueve el taco con precisión. Mantener permite girar
// a cualquier otra banda. La fuerza se fija con la segunda pulsación.
export function avanzarBillar(p,dt,eje=0){
  if(p.fin)return
  if(p.fase==='apuntar' || p.fase==='fuerza'){
    const g=eje*p.girando<0?0:Math.abs(p.girando)
    const recorrido=t=>.164*t+1.736*(t>.629?t-.434:.39*acelera((t-.239)/.39))
    p.angulo+=clamp(eje,-1,1)*(recorrido(g+dt)-recorrido(g))
    p.girando=Math.sign(eje)*(g+dt)
    p.t+=dt
    p.tiempo+=dt
    if(p.fase==='fuerza')p.fuerza=.12+.88*(1-Math.abs(1-p.t/1.316%2))
    return
  }
  p.resto+=dt
  const h=1/240
  while(p.resto>=h-1e-10){
    p.resto-=h
    paso(p,h)
    if(p.fase!=='golpe' && p.fase!=='rodando'){p.resto=0;break}
  }
}

function acelera(t){
  return t<=0?0:t*t*t*(1-.5*t)
}
