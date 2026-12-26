import { replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'

// El lado de Juan Lirola no forma exactamente 90 grados con Orberá.
// u recorre la fachada hacia el Apolo, d mide el fondo desde la acera.
export const borde=13.429,izq=-3.868,der=3.951,fondo=6.121,vuelo=4.318,puente=10.692
const escalones=6,huella=.393,alzada=.153,rellano=alzada*escalones
const muro=11.008,fin=10.657,entrada=8.873
export const paso=3.493
export const fondoDer=2.101
const codo=der+(fondoDer-der)*paso/fondo
const suelo=0xc6beb4,gris=0x5c6166,metal=0x303742,humo=0x283039,cal=0xf5f2e9
const columnas=[[5.049,1.127],[8.745,1.127],[12.52,1.127],[12.71,4.573],[12.84,8.205]]

export function accesoEscuela(city,b,i){
  const perfil=contorno(b).slice(),lateral=(i+1)%perfil.length
  if(!city.survey){
    // En el plano aproximado dos parcelas dejan sólo medio metro entre
    // sí. Reservar un paso hasta la rampa dentro de la propia escuela.
    const a=frente(perfil,i).yaw
    for(const j of [lateral,(lateral+1)%perfil.length])perfil[j]=offset(perfil[j],-1.397,0,a)
  }
  const f=frente(perfil,i),s=f.w/(borde*2)
  const lado=frente(perfil,lateral),giro=lado.yaw-f.yaw
  const pendiente=Math.cos(giro)/-Math.sin(giro)
  const p=(u,d)=>offset([f.x,f.z],u*s,-d*s,f.yaw)
  const esquina=borde+pendiente*fin
  // Sólo se recorta la planta baja. El piano y la cubierta se apoyan
  // sobre la traza completa, incluida la galería del acceso lateral.
  const planta=perfil.slice()
  const saliente=[p(izq,0),p(izq,fondo),p(fondoDer,fondo),p(codo,paso),p(muro,paso),p(muro,fin),p(esquina,fin)]
  planta.splice((i+1)%perfil.length,1,...saliente)
  replantear(city,b,planta)

  // El relieve medido sube casi dos metros dentro de la parcela. La
  // plataforma termina en la acera sin nivelar la calzada de Orberá.
  const {land}=city
  const v=land.base(f.x,f.z)-(city.survey ? .142 : 0)
  const centro=p((izq+esquina)/2,fin/2)
  land.platform(...centro,(esquina-izq+1.23)*s/2,(fin+.65)*s/2,f.yaw,2.14*s,v)
  land.solado(...centro,(esquina-izq)*s,fin*s,f.yaw)
  const y=walkLevel(city,f.x,f.z)+.007
  const medio=(izq+der)/2
  for(let k=0;k<escalones;k++){
    const d=k*huella
    city.addStep(...p(medio,(d+fondo)/2),(der-izq)*s,(fondo-d)*s,f.yaw,y+(k+1)*alzada*s)
  }
  city.addCeiling(...p(medio,fondo/2),(der-izq)*s,fondo*s,f.yaw,y+puente*s)
  const h=y+rellano*s
  city.addStep(...p((der+borde)/2,paso/2),(borde-der+.014)*s,paso*s,f.yaw,h)
  city.addCeiling(...p((der+borde)/2,paso/2),(borde-der)*s,paso*s,f.yaw,y+vuelo*s)
  const eje=(muro+esquina)/2
  city.addStep(...p(eje,fin/2),(esquina-muro)*s,fin*s,f.yaw,y,(u,z)=>{
    const d=fin/2-z/s
    if(eje+u/s>borde+pendiente*d+.013)return null
    return nivelRampa(d)*s
  })
  city.addCeiling(...p(eje,fin/2),(esquina-muro)*s,fin*s,f.yaw,y+vuelo*s)
  city.solid(...p((der+borde)/2,.172),(borde-der)*s,.367*s,f.yaw,2.037*s)
  const anchoLado=entrada/Math.cos(giro+Math.PI/2)
  city.solid(...p(borde+pendiente*entrada/2-.172,entrada/2),anchoLado*s,.354*s,lado.yaw,2.084*s)
  for(const [x,d] of columnas)city.prop('wall',...p(x,d),f.yaw,.242*s,vuelo*s)
  city.fixture(p(-.364,4.215),h+2.803*s,.516)
  city.fixture(p(7.561,2.154),h+2.622*s,.293)
  const vuelta=fin/Math.cos(giro+Math.PI/2)
  return {perfil,f,s,y,giro,pendiente,p,anchoLado,lateral,vuelta}
}

function nivelRampa(d){
  return d<=paso?rellano:d>=entrada?0:rellano*(entrada-d)/(entrada-paso)
}

function peldaños(m,detalle){
  const w=der-izq,x=(der+izq)/2
  for(let k=0;k<escalones;k++){
    const h=(k+1)*alzada,z=-huella*k
    m.box(x,h-.272,z-huella/2,w,.544,huella+.002,suelo,M.marble)
    if(detalle)m.box(x,h-.014,z+.001,w,.027,.02,gris,M.metal)
  }
  const inicio=escalones*huella
  m.box(x,rellano-.188,-(inicio+fondo)/2,w,.376,fondo-inicio,suelo,M.marble)
  // El canto del rellano queda detrás de las ranuras de la placa.
  // Si llega al borde, el mármol y las letras se pisan al mover la cámara.
  const retiro=.35
  m.box((der+muro)/2,rellano-.51,-(paso+retiro)/2,muro-der,1.02,paso-retiro,suelo,M.marble)
  paño(m,(der+muro)/2,.553,-retiro+.004,muro-der,.37,humo,M.metal)
  m.at(pose(der,0,0,Math.PI/2),()=>{
    for(let k=0;k<escalones-1;k++){
      const h=alzada*(k+1)
      paño(m,-(k+.5)*huella,(rellano+h)/2,.002,huella,rellano-h,suelo,M.marble)
    }
  })
}

function rampa(m,{pendiente},detalle){
  const punto=(x,d)=>[x,nivelRampa(d),-d]
  const canto=d=>borde+pendiente*d
  for(const [a,b] of [[0,paso],[paso,entrada],[entrada,fin]]){
    const l=punto(muro,a),r=punto(canto(a),a)
    m.quad(l,r,punto(canto(b),b),punto(muro,b),suelo,M.marble,[0,0,1,(b-a)/2])
    if(a===entrada)m.quad([muro,-.45,-b],[canto(b),-.45,-b],punto(canto(b),b),punto(muro,b),gris)
  }
  if(!detalle)return
  const barra=(d,h)=>[muro+.132,nivelRampa(d)+h,-d]
  for(const h of [.682,.931]){
    for(const [a,b] of [[paso-.253,paso],[paso,entrada],[entrada,entrada+.316]])
      m.tube(barra(a,h),barra(b,h),.025,.025,cal,M.metal,6)
  }
  for(let i=0;i<5;i++){
    const d=paso+(entrada-paso)*i/4
    m.tube(barra(d,.03),barra(d,.937),.019,.019,cal,M.metal,6)
  }
}

function placa(m,ancho,texto,detalle){
  const x=ancho/2,alto=1.054
  m.box(x,.044,-.172,ancho,.68,.344,gris,M.marble)
  m.box(x,.894,-.172,ancho,.321,.344,0x939497,M.marble)
  const n=3
  for(let j=0;j<=n;j++){
    const u=.369+j*(ancho-.738)/n
    m.box(u,.56,-.172,.733,.354,.344,0x8c8f93,M.marble)
  }
  if(!detalle)return
  m.box(x,alto+.012,-.14,ancho,.026,.162,0x9993cf,M.lamp)
  letters(m,texto,[x,1.367,-.107],[1,0],ancho-.163,1.386,0x73787c)
  letters(m,texto,[x+.024,1.385,-.084],[1,0],ancho-.163,1.386,0xaab8cf,null,M.backlit)
}

export function portico(m,datos,detalle){
  const {giro,pendiente,anchoLado}=datos,extremo=borde+pendiente*fin
  peldaños(m,detalle)
  rampa(m,datos,detalle)
  m.at(pose(der,0,0),()=>placa(m,borde-der,'ESCUELA MUNICIPAL',detalle))
  m.at(pose(borde,0,0,giro),()=>placa(m,anchoLado,'DE MÚSICA Y ARTES',detalle))
  // Las aulas del piano cubren también la vuelta sobre la rampa.
  m.quad([der,vuelo,0],[codo,vuelo,-paso],[borde+pendiente*paso,vuelo,-paso],[borde,vuelo,0],gris,M.metal)
  m.quad([muro,vuelo,-paso],[muro,vuelo,-fin],[extremo,vuelo,-fin],[borde+pendiente*paso,vuelo,-paso],gris,M.metal)
  for(const [x,d] of columnas)m.post(x,nivelRampa(d)-.05,-d,vuelo-nivelRampa(d)+.079,.242,metal,M.metal,12)
  const w=muro-codo
  paño(m,codo+w/2,2.291,-paso,w,4.182,humo,M.window)
  for(let j=0;j<=6;j++)m.box(codo+w*j/6,2.366,-paso+.046,.085,4.115,.131,metal,M.metal)
  m.at(pose(muro,0,-paso,-Math.PI/2),()=>{
    paño(m,(fin-paso)/2,1.95,0,fin-paso,4.852,0x4d565f,M.metal)
    for(let i=0;i<4;i++)paño(m,.74+i*1.728,2.463,.027,.729,1.684,humo,M.window)
  })
  paño(m,(muro+extremo)/2,1.927,-fin,extremo-muro,4.854,0x697177,M.metal)
  if(detalle){
    for(let j=0;j<4;j++)m.post(4.576+j*2.347,vuelo-.022,-1.876,.05,.114,0xccbaff,M.lamp,8)
    for(let j=0;j<3;j++)m.post(11.98,vuelo-.022,-4.812-j*2.318,.05,.114,0xccbaff,M.lamp,8)
  }
}
