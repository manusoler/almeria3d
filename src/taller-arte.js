import { forecourt } from './forecourt.js'
import { grabado, solar } from './laminas-arte.js'
import { letters } from './lettering.js'
import { mix, mul, offset, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { estampa } from './torculo.js'

const verde=0x23595b,crema=0xffecc9,laton=0xd49d54,acero=0x353639,plata=0xc4d0d0
const radio=.107,altura=1.036,carrera=.781

function mesa({m,rect}){
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      m.box(s*.508,.089,t*.523,.162,.126,.184,acero,M.metal)
      m.box(s*.508,.408,t*.523,.097,.832,.107,verde,M.metal)
    }
    m.box(s*.51,.278,0,.072,.077,1.103,verde,M.metal)
    m.box(s*.515,.748,0,.087,.133,1.573,verde,M.metal)
    // Dos cojinetes con el husillo y la tuerca de ajuste de presión.
    m.box(s*.522,1.054,0,.112,.502,.216,verde,M.metal)
    m.box(s*.522,altura,0,.124,.15,.233,laton,M.metal)
    m.post(s*.522,1.295,0,.124,.026,plata,M.metal)
    m.post(s*.522,1.314,0,.05,.058,acero,M.metal,6)
    m.tube([s*.522,1.404,-.071],[s*.522,1.404,.071],.013,.013,acero,M.metal)
    m.box(s*.402,.434,0,.081,.166,.531,0xb88955,M.iroko)
  }
  m.box(0,.27,0,1.116,.046,1.135,verde,M.metal)
  for(let i=0;i<4;i++)m.box(-.188,.31+i*.023,.113,.688,.022,.536,i%2?crema:0xc29876)
  m.box(0,.808,0,1.147,.054,1.589,0xbc8a58,M.iroko)
  m.box(0,.839,0,.918,.019,1.531,acero,M.metal)
  m.box(0,.72,.757,1.145,.139,.071,verde,M.metal)
  letters(m,'ESTAMPACIÓN',[0,.722,.796],[1,0],.693,.107,crema)
  // El fieltro cubre la mitad de entrada. La hoja va apareciendo bajo
  // el rodillo sin recortar el dibujo cada vez que cambia la cámara.
  m.box(0,.916,-.387,.899,.018,.761,0xaab8ad,M.cloth)
  for(const s of [-1,1])m.box(.389*s,.926,-.396,.019,.004,.719,crema)
  m.tube([-.609,altura,0],[.716,altura,0],.039,.039,acero,M.metal)
  rect(.096,0,1.433,1.589,1.434)
}

function rueda(){
  const m=new Mesh()
  m.tube([-.471,0,0],[.471,0,0],radio,radio,plata,M.chrome,18)
  for(const s of [-1,1]){
    const p=s*.438
    m.tube([p-.013,0,0],[p+.013,0,0],radio+.002,radio+.002,laton,M.metal,16)
  }
  m.tube([.613,0,0],[.724,0,0],.068,.068,laton,M.metal,12)
  const punto=a=>[.672,.361*Math.cos(a),.361*Math.sin(a)]
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    m.tube(punto(a),punto(a+TAU/24),.023,.023,verde,M.metal,6,false)
    if(i%4===0)m.tube([.672,0,0],punto(a),.028,.017,verde,M.metal,6,false)
  }
  m.tube(punto(0),[.825,.361,0],.029,.023,laton,M.metal,10)
  m.ellipsoid(.825,.361,0,.032,.032,.032,0x743c26,M.iroko,8,4)
  return m
}

function piezas(renderer){
  const soporte=new Mesh()
  soporte.box(0,-.021,0,.883,.043,.663,0xb88651,M.iroko)
  soporte.box(0,.002,0,.846,.004,.622,0x563732)
  return [rueda(),soporte,grabado(0),grabado(1),grabado(2),
    solar(0xf6aa17),solar(0xf45139),solar(0x0faba0)].map(m=>renderer.upload(m))
}

export function dibujarTaller(world,list,camera){
  const {x,y,z,giro}=world.city.torculo
  if((x-camera.eye[0])**2+(z-camera.eye[2])**2>22**2)return
  const partes=world.prensaArte??=piezas(world.renderer)
  const {plancha,tinta,avance,alzar}=estampa(camera.torculo,camera.time)
  const base=pose(x,y,z,giro),d=carrera*(avance-.5)
  const mueve=(h,v,a=0)=>mul(base,pose(0,h,v,0,a))
  list.push({mesh:partes[0],model:mueve(altura,0,-d/radio),cast:true})
  list.push({mesh:partes[1],model:mueve(.893,d),cast:true})
  const model=mueve(.903+alzar*.394,mix(d,.403,alzar),mix(-Math.PI/2,-.662,alzar))
  list.push({mesh:partes[2+plancha],model,cast:true},{mesh:partes[5+tinta],model})
}

export function* tallerArte(world){
  const {city}=world,real=city.survey,t=city.vistasBarrio?.get('Centro')
  const patio=t?.get('Claustro'),virgen=t?.get('VirgenMar')
  if(!patio || !virgen || real && !patio.streetWalk)return
  const punto=real?[-47.137,319.679,.232]:[-73.916,311.866,-3.11]
  const [x,z,giro]=punto,acceso=offset(punto,0,1.71,giro)
  const paso=real?[virgen.carAccess,virgen.access,...patio.streetWalk.points]:
    [[-66.781,325.903],[-72.62,325.598],[-82.237,324.064],[-85.771,320.539],
      [-87.851,310.11],patio.streetGate,patio.access]
  const zona=paseoBarrio(city,'Centro',13.28)
  const taller=zona.vista('Torculo','Taller de estampación en el claustro',acceso,[x,z],.361,paso,
    {activityInfo:{group:'culture',title:'Estampar una lámina',icon:'photo',
      venue:'Escuela de Arte · Patio de Santo Domingo',aliases:'grabado tórculo taller estampa tinta imprimir lámina centro',
      hint:'Elige tu dibujo y la tinta del sol. Mira cómo sale la lámina del rodillo y pulsa otra vez para hacer otra.'}})
  if(!taller)return
  const {y}=forecourt(world,punto,mesa,2.1,62)
  city.torculo={x,y,z,giro}
  city.fixture([x,z],y+3.156,.335)
  yield
  if(real)yield* zona.enlazar(t.get('PabloCazard')?.parkWalk)
  else yield* zona.enlazar([],[],[
    ['Plaza de la Virgen del Mar',virgen.access,t.get('EscuelaArte').access,paso[4]]
  ])
}
