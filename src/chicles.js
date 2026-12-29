import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mul, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const rojo=0xe13930,naranja=0xf88626,turquesa=0x16a8bc,cromo=0xe1e5e3,negro=0x302a31
const sabores=['fresa','limón','manzana','mora']
const colores=[0xf6436b,0xffd12d,0x68ba40,0x854bb8]
const radio=.044,rueda=.129,altura=.692

export function girarManivela(sim){
  if(sim.chicle && sim.time-sim.chicle.inicio<1.24)return true
  const sabor=((sim.chicle?.sabor??-1)+1)%sabores.length
  sim.chicle={inicio:sim.time,sabor,maquina:sim.nearbyGumballs}
  sim.camera.chicles=true
  sim.event('click',1)
  sim.announce('Chicle de '+sabores[sabor]+' · '+(sabor+1)+' de '+sabores.length)
  return true
}

// Encuadre breve de la manivela y la bandeja. Al andar, girar la
// cámara o cambiar de vista se vuelve al instante a la calle.
export function vistaChicles({x,y,z,giro},hour,aspect){
  const [u,v]=offset([x,z],-.476,1.628,giro)
  const [a,b]=offset([x,z],0,.176,giro)
  return {hour,eye:[u,y+1.116,v],target:[a,y+.884,b],hideActor:true,
    yaw:giro+Math.atan2(.476,1.628-.176),fov:2*Math.atan(Math.max(.522,.316/aspect))}
}

// En el Iceberg, el depósito es un cilindro de tapa amarilla.
// Dejar una franja vacía para ver los tirantes por encima de las bolas.
function depositoIceberg(m){
  m.post(0,.916,0,.517,.213,0x405e60,M.glass,16)
  for(let i=0;i<5;i++)for(let j=0;j<17;j++){
    const a=TAU*(j+.5*(i%2))/17,r=.254
    m.ellipsoid(r*Math.sin(a),.978+i*.086,r*Math.cos(a),radio,radio,radio,
      colores[(i*3+j+(j%3)*2)%4],M.metal,7,4)
  }
  for(const a of [-1.183,-.734,.926,1.715,3.291]){
    m.post(.307*Math.sin(a),.934,.307*Math.cos(a),.514,.009,cromo,M.chrome,5)
  }
  m.post(0,1.438,0,.023,.313,cromo,M.chrome,16)
  m.post(0,1.461,0,.048,.322,0xf9bd29,M.metal,16,.298)
}

function urna({m,prop},clasica){
  m.post(0,-.116,0,.341,.315,clasica?0xf9bd29:turquesa,M.metal,16,.224)
  // El cajetín oculta las otras tres bolas incluso a mitad del giro.
  m.box(0,.366,0,.438,.304,.427,clasica?rojo:naranja,M.metal)
  m.box(0,.691,0,.449,.391,.438,rojo,M.metal)
  paño(m,0,.693,.221,.275,.304,negro,M.metal)
  m.tube([0,altura,.222],[0,altura,.241],.119,.119,cromo,M.chrome,14)
  m.post(0,.865,0,.078,.297,clasica?rojo:naranja,M.metal,16,.326)
  // Una bandeja con reborde recibe la bola al final de la vuelta.
  m.box(0,.288,.256,.232,.057,.206,cromo,M.chrome)
  m.box(0,.421,.216,.214,.19,.021,negro,M.metal)
  m.box(0,.513,.225,.203,.016,.034,0xffd999,M.lamp)
  for(const s of [-1,1])m.box(.108*s,.334,.267,.021,.063,.193,cromo,M.metal)
  m.box(0,.336,.361,.241,.052,.025,rojo,M.metal)
  letters(m,'GIRA',[0,.837,.231],[1,0],.191,.061,0xfff0ac)
  if(clasica)depositoIceberg(m)
  else depositoRedondo(m)
  m.post(0,1.487,0,.058,.052,cromo,M.chrome,9)
  prop(0,.021,.325,1.541)
}

// La carga sigue el perfil de la esfera, por debajo de los aros.
function depositoRedondo(m){
  for(let i=0;i<6;i++){
    const v=(i-2.5)*.084,r=Math.sqrt(.291**2-v*v),n=Math.floor(TAU*r/(2*radio))
    for(let k=0;k<n;k++){
      const a=TAU*(k+.5*(i%2))/n
      m.ellipsoid(r*Math.sin(a),1.179+v,r*Math.cos(a),radio,radio,radio,
        colores[(3*i+k)%colores.length],M.metal,7,4)
    }
  }
  m.ellipsoid(0,1.171,0,.259,.266,.259,turquesa,M.glass,14,9)
  for(const a of [-1.273,-.813,1.084,1.731,3.291]){
    const p=t=>[.339*Math.cos(t)*Math.sin(a),1.179+.339*Math.sin(t),.339*Math.cos(t)*Math.cos(a)]
    for(let i=-4;i<5;i++)m.tube(p(i*.193),p((i+1)*.193),.006,.006,cromo,M.chrome,4,false)
  }
  m.post(0,1.414,0,.084,.257,rojo,M.metal,16,.175)
}

// La rueda tiene cuatro alojamientos. Sólo la bola orientada hacia el
// frente sale de la carcasa. Caída de 12 cm y un rebote en la bandeja.
export function salidaChicle(t,sabor){
  const caida=.12,g=9.81,impacto=Math.sqrt(2*caida/g)
  const d=Math.max(0,t-.65),bote=Math.max(0,d-impacto)
  const alto=d<impacto?caida-g*d*d/2:Math.max(0,.672*bote-g*bote*bote/2)
  const avance=smooth(.498,.695,t)*(1-smooth(3.2,3.418,t))
  return pose(0,.361+alto,.158*avance,TAU*sabor/colores.length)
}

export function maquinaCercana(city,p){
  for(const m of city.urnas){
    const x=p.x-m.x,z=p.z-m.z
    if(x*x+z*z<1.835**2 && z*Math.cos(m.giro)-x*Math.sin(m.giro)>.071)return m
  }
  return false
}

export function ponerMaquina(world,[x,z],giro,clasica=false){
  const nivel=clasica?.064:0,y=world.city.land.base(x,z)+nivel
  const origen=pose(x,y,z,giro),maquina={x,y,z,giro}
  ;(world.city.urnas??=[]).push(maquina)
  forecourt(world,[x,z,giro],site=>site.m.at(pose(0,nivel,0),()=>urna(site,clasica)),2,47)
  world.city.fixture(offset([x,z],.342,.981,giro),y+2.52,.484)
  const pomo=new Mesh(),bolas=new Mesh()
  pomo.box(0,0,.259,.204,.043,.046,negro,M.metal)
  pomo.tube([.081,0,.261],[.081,0,.341],.025,.032,cromo,M.chrome,8)
  for(const [i,c] of colores.entries()){
    const b=i*TAU/colores.length
    bolas.ellipsoid(Math.sin(b)*rueda,0,Math.cos(b)*rueda,radio,radio,radio,c,M.metal,10,6)
  }
  world.movingPart(pomo,x,z,23,(tiempo,activo,camara)=>{
    const t=camara?.chicle?.maquina===maquina?tiempo-camara.chicle.inicio:0
    return mul(origen,pose(0,altura,0,0,0,-TAU*smooth(0,.629,t)))
  })
  world.movingPart(bolas,x,z,23,(tiempo,activo,camara)=>{
    const bola=camara?.chicle?.maquina===maquina && camara.chicle
    return mul(origen,bola?salidaChicle(tiempo-bola.inicio,bola.sabor):pose(0,.42,0))
  })
  return maquina
}

export function maquinaChicles(world,t){
  const a=Math.atan2(t.dz,t.dx)
  world.city.chicles=ponerMaquina(world,offset(t.wall,2.508,.824,a),a-.229)
  const {x,z,giro}=world.city.chicles
  const access=offset([x,z],.579,1.313,giro),face=offset([x,z],-.314,0,giro)
  return {key:'Chicles',access,face,pitch:.305,hour:15.36,description:'Máquina de chicles · Méndez Núñez',
    activityInfo:{group:'games',icon:'valve',title:'Girar la manivela de los chicles',
      venue:'El Mundo de las Chuches · Méndez Núñez, 23',
      hint:'Gira la manivela para ver caer la bola. Prueba los cuatro sabores.',
      aliases:'máquina de bolas chuches golosinas fresa limón manzana mora'}}
}
