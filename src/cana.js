import { M, Mesh } from './mesh.js'
import { clamp, heading, len2, mix, mul, offset, pose, smooth, TAU } from './math.js'
import { alturaBoya, distanciaPesca, tension, vuelo } from './pesca.js'
import { pezMarino } from './pesca-peces.js'

const naranja=0xff4b20,oro=0xffcc52,negro=0x15243a,plata=0xd4e7ef
const tramo=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))

function flotador(){
  const m=new Mesh()
  m.post(0,-.183,0,.603,.019,negro,M.plain,8)
  m.ellipsoid(0,0,0,.092,.146,.092,0xfffcf6,M.plain,12,8)
  m.post(0,.037,0,.035,.092,negro,M.plain,12,.083)
  m.post(0,.067,0,.098,.085,naranja,M.plain,12,.042)
  m.post(0,.152,0,.165,.029,oro,M.plain)
  m.post(0,.302,0,.131,.037,naranja,M.lamp)
  return m
}

function mango(){
  const m=new Mesh()
  // El eje local del mango es +Y. El pie del carrete va por debajo.
  m.post(0,-.267,0,.518,.032,negro,M.rubber,10)
  m.post(0,.231,0,.32,.029,0x96673b,M.iroko,10)
  for(const a of [-.24,.198,.263,.5,.534])m.post(0,a,0,.018,.034,oro,M.metal,10)
  m.box(0,.37,.061,.026,.097,.079,plata,M.metal)
  m.post(0,.307,.117,.18,.054,negro,M.metal,12)
  m.post(0,.416,.117,.053,.055,0x63acbe,M.plain,12)
  for(const a of [.404,.471])m.post(0,a,.117,.012,.06,oro,M.metal,12)
  m.tube([-.116,.369,.114],[.08,.369,.114],.014,.014,plata,M.metal)
  m.tube([-.115,.37,.113],[-.115,.468,.119],.012,.013,plata,M.metal)
  m.tube([-.115,.468,.119],[-.179,.468,.119],.023,.024,negro,M.rubber)
  return m
}

function seccion(j){
  const m=new Mesh(160),r=.019-.0025*j
  m.post(0,-.011,0,1.022,r,negro,M.plain,8,r-.0025)
  m.post(0,.911,0,.082,r+.003,j===5?naranja:oro,M.plain)
  m.tube([0,.933,0],[0,.933,.042],.006,.005,plata,M.metal,5)
  return m
}

function sedal(){
  const m=new Mesh()
  m.post(0,0,0,1,.0054,0xfff8d9,M.plain,4)
  return m
}

function corona(){
  const m=new Mesh()
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+.79)/32
    const p=(a,r)=>[r*Math.cos(a),0,r*Math.sin(a)]
    m.quad(p(a,.921),p(b,.921),p(b,1),p(a,1),0xd6faff)
  }
  return m
}

function entre([x,y,z],[u,v,w],largo=true){
  const dx=u-x,dy=v-y,dz=w-z
  const m=pose(x,y,z,Math.atan2(-dx,dz),Math.atan2(len2(dx,dz),dy))
  if(largo){m[4]=dx;m[5]=dy;m[6]=dz}
  return m
}

function escala(mat,k){
  for(let i=0;i<11;i++)mat[i]*=k
  return mat
}

function lance(j){
  const {fase:f,t}=j,dt=t-j.desde,agua=alturaBoya-j.puesto.y
  const sacar=f==='sale'||f==='mostrar'||f==='suelta',tirar=f==='tira'
  const k=f==='sale'?smooth(0,1.125,dt):f==='suelta'?1-smooth(0,1.012,dt):+(f==='mostrar')
  const devuelto=f==='fin'&&!j.motivo
  const d=tirar || f==='sale'?distanciaPesca(j):f==='vuelta'?j.retorno:
    sacar||devuelto?j.puesto.cerca:j.distancia
  const bob=[.073*Math.sin(2.4*t),agua+.037*Math.sin(t*4.85),-d]
  const reposo=[.029+.17*Math.sin(2.52*t),.96+.054*Math.sin(t*5.04),-3.035+.14*Math.cos(1.76*t)]
  let pulso=0,flex=0,blanco=bob,zoom=0,aro=-1
  if(f==='apunta'||f==='fin'){
    blanco=reposo
    if(devuelto){
      aro=dt
      zoom=1-smooth(.165,.935,dt)
    }
  }else if(f==='vuelo'||f==='vuelta'){
    const a=f==='vuelo'?smooth(.127,vuelo,dt):1-smooth(0,.788,dt)
    pulso=f==='vuelo'?Math.sin(Math.PI*smooth(0,.575,dt))*.74:.32*Math.sin(Math.PI*a)
    blanco=tramo(reposo,bob,a)
    blanco[1]+=Math.sin(Math.PI*a)*(f==='vuelo'?3.09:1.55)
    zoom=a*a
  }else if(sacar){
    const soltar=f==='suelta'
    blanco=tramo(bob,[-.11,1.378,-.872],k)
    blanco[1]+=Math.sin(k*Math.PI)*(soltar?1.013:.674)
    if(soltar)blanco[1]-=.242*(1-smooth(0,.068,k))
    pulso=k*.689
    zoom=1-k
  }else{
    zoom=1
    if(f==='espera'){
      const golpe=dt-j.amago
      if(golpe>0 && golpe<.735)bob[1]-=.133*Math.sin(golpe*Math.PI/.735)*Math.abs(Math.sin(golpe*12.3))
      aro=dt
    }else if(f==='picada'){
      bob[1]-=.376*smooth(0,.254,dt)+.058*Math.sin(dt*13)
      flex=.235
      aro=dt
    }else if(tirar){
      const tiron=t-j.tiron
      pulso=.422*Math.sin(Math.PI*smooth(0,.516,tiron))
      flex=tension(j)*.765
      bob[1]-=.173+.128*Math.cos(11*t)
      bob[0]+=.316*Math.sin(6.241*t)
      aro=tiron
    }
  }
  return {pulso,flex,blanco,zoom,aro,k,sacar,d,agua}
}

export function vistaPesca(j,hour,aspect){
  const {x,y,z,yaw}=j.puesto,a=lance(j)
  const {k,d,zoom,agua}=a
  const punto=([u,h,v])=>{
    const [e,s]=offset([x,z],u,v,yaw)
    return [e,y+h,s]
  }
  const alto=clamp(1/aspect-1,0,1.74)
  const cerca=clamp((d-5.3)/12,0,1)
  const tele=zoom*(.511+.489*cerca)
  const general=.986+.318*alto
  const eye=punto([-.023,1.593+.063*tele,.558+.148*k])
  const centro=[0,agua-.062*d,-d]
  const base=tramo([.064,1.145,-4],centro,zoom)
  // Seguir el salto sin esconder el pez tras el marcador al devolverlo.
  const objetivo=a.sacar?tramo(centro,[-.108,1.275,-.872],k):base
  if(a.sacar)objetivo[1]+=Math.sin(Math.PI*k)*(j.fase==='suelta'?.666:.35)
  const target=punto(objetivo)
  const fov=mix(mix(general,.357+.184*alto,tele),.591+.248*alto,k)
  return {eye,target,yaw:heading([eye[0],eye[2]],[target[0],target[2]]),hour,
    fov,hideActor:true,pesca:j,lance:a}
}

function gota(){
  const m=new Mesh(64)
  m.ellipsoid(0,0,0,.027,.059,.027,0xe4fcff,M.plain,5,4)
  return m
}

// La cámara y el dibujo comparten el lance, incluido el punto exacto
// donde el sedal toca el agua. Ver la escena dos veces no mueve la boya.
export function dibujarPesca(world,list,camera){
  if(camera.pesca)return montar(world,list,camera.pesca,camera.lance)
  // Una caña en reposo identifica el puesto desde el paseo. Reutiliza
  // el mismo equipo del juego, sin coste de mallas al cargar el mapa.
  const [x,,z]=camera.eye
  if(z<800 || !world.city.pesqueros)return
  for(const puesto of world.city.pesqueros){
    if((puesto.x-x)**2+(puesto.z-z)**2>27**2)continue
    const reposo={puesto,t:camera.time??0,fase:'apunta',distancia:0}
    montar(world,list,reposo,lance(reposo))
  }
}

function montar(world,list,j,a){
  const {puesto:p,t}=j
  const {pulso,flex,blanco,sacar,k,aro}=a
  const base=pose(p.x,p.y,p.z,p.yaw)
  const equipo=world.equipoPesca??=new Map()
  const pieza=(id,crear,modelo)=>{
    if(!equipo.has(id))equipo.set(id,world.renderer.upload(crear(id)))
    list.push({mesh:equipo.get(id),model:mul(base,modelo),far:61})
  }
  const punto=q=>{
    const ang=.31+pulso-flex*q*q*.58+.014*Math.sin(t*2.7)
    return [.456-.249*q+.018*q*Math.cos(2.813*t),.877+3.095*q*Math.sin(ang),-.314-3.095*q*Math.cos(ang)]
  }
  const raiz=punto(0),tope=punto(1)
  pieza('mango',mango,entre(raiz,punto(.17),false))
  for(let i=0;i<6;i++)pieza(i,seccion,entre(punto(.16+i*.14),punto(.3+i*.14)))
  let anzuelo
  if(sacar){
    const vuelta=j.fase==='suelta'?1-k:0
    const inclina=-.533+.097*Math.sin(6.32*t)+1.497*vuelta
    const giro=.198*Math.sin(t*6.574)+.082+vuelta*1.04
    const modelo=escala(pose(...blanco,giro,0,inclina),j.cm/100)
    pieza('pez'+j.pez,()=>pezMarino(j.pez),modelo)
    anzuelo=[modelo[12]-modelo[0]/2,modelo[13]-modelo[1]/2,modelo[14]-modelo[2]/2]
  }else{
    const r=mix(.56,1,a.zoom)
    pieza('flotador',flotador,escala(pose(...blanco,0,Math.sin(t*4.85)*.12,.084*Math.cos(t*3.1)),r))
    anzuelo=[blanco[0],blanco[1]+r*.163,blanco[2]]
  }
  if(j.fase!=='suelta'){
    const medio=tramo(tope,anzuelo,.531)
    medio[1]-=(1-k)*(.187+.049*Math.sin(2*t))*(1-flex)
    pieza('sedal',sedal,entre(tope,medio))
    pieza('sedal',sedal,entre(medio,anzuelo))
  }
  if(aro>=0 && aro<1.17){
    const [u,,v]=j.fase==='fin'?[0,0,-p.cerca]:blanco
    for(const i of [0,.38]){
      const dt=aro-i
      if(dt<=0 || dt>=.769)continue
      const r=.161+dt*1.14
      pieza('corona',corona,escala(pose(u,.059-p.y,v,dt),r))
    }
    for(let i=0;i<11 && aro<.662;i++){
      const a=i*2.4,r=.084+aro*(i%3+.81),h=(1.87+i%4*.428)*aro-4.905*aro*aro
      if(h>0)pieza('gota',gota,pose(u+r*Math.sin(a),h-p.y+.03,v+r*Math.cos(a),a,aro*1.8))
    }
  }
}
