import { bikeCranks, bikeFork, bikeFrame, bikePedal, bikeWheel } from './bicycle.js'
import { dinamo } from './dinamo.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mul, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { delantera, eje, faro, pedal, rueda, trasera } from './pedaleo.js'

const crema=0xffefcb,teja=0xad352e,oro=0xe3aa45,tinta=0x203634,verde=0x258175

// Vitrina de recuerdo a escala. El marco de madera queda delante de
// la persiana del 59, con el rótulo de la fachada todavía encima.
function vitrina(m){
  m.box(0,1.396,.108,1.819,1.366,.089,tinta,M.iroko)
  paño(m,0,1.382,.159,1.726,1.297,crema,M.plaster)
  for(const s of [-1,1]){
    m.box(s*.869,1.39,.307,.083,1.363,.393,tinta,M.iroko)
    m.box(s*.87,1.39,.508,.033,1.327,.016,oro,M.metal)
  }
  m.box(0,.841,.335,1.797,.18,.413,tinta,M.iroko)
  m.box(0,.932,.335,1.687,.019,.397,0xb8936d,M.iroko)
  m.box(0,1.938,.339,1.837,.286,.448,teja,M.iroko)
  for(const y of [1.829,2.045])m.box(0,y,.576,1.806,.009,.014,oro,M.metal)
  letters(m,'CICLOS LÓPEZ MATEOS',[0,1.936,.58],[1,0],1.191,.133,crema,null,M.backlit)
  letters(m,'CALLE GRANADA   59',[0,.846,.559],[1,0],.886,.086,crema)
  for(const y of [1.051,1.108,1.14])paño(m,0,y,.164,1.674,y===1.051?.057:.018,verde)
  // Los dos apoyos sostienen la miniatura por los ejes. La rueda
  // que lleva la dinamo puede girar sin rozar el suelo.
  for(const z of [trasera,delantera]){
    const x=-z*escala
    m.box(x,.965,.298,.213,.044,.123,0x645246,M.iroko)
    m.box(x,1.088,.266,.036,.268,.033,oro,M.metal)
  }
  for(const s of [-1,1]){
    const x=.71*s
    m.box(x,1.663,.237,.018,.242,.018,tinta,M.metal)
    m.tube([x,1.607,.237],[x,1.552,.237],.032,.073,tinta,M.metal,9)
    m.ellipsoid(x,1.545,.24,.028,.034,.027,crema,M.backlit,7,3)
  }
}

const escala=.648,suelo=.989
function modelo(m){
  bikeFrame(m,verde,true)
  bikeFork(m,verde,true)
  m.tube([-.118,.708,.394],[-.098,.626,.295],.033,.034,0x5d6371,M.chrome,9)
  m.tube([-.098,.626,.295],[-.069,.588,.271],.012,.013,tinta,M.rubber,7)
  // Catadióptrico y timbre de latón junto a la empuñadura.
  m.ellipsoid(0,.833,.65,.046,.039,.037,teja,M.paint,8,4)
  m.ellipsoid(.153,1.093,-.407,.044,.037,.044,oro,M.metal,9,4)
}

function encendida(m){
  m.ellipsoid(faro[0],faro[1],faro[2]-.033,.062,.062,.055,0xfffcab,M.backlit,9,5)
  for(const i of [-1,0,1]){
    const a=[0,faro[1]+i*.043,faro[2]-.086]
    const b=[0,faro[1]+i*.142,faro[2]-(i?.241:.343)]
    m.tube(a,b,.011,.019,0xf5b431,M.backlit,6)
  }
}

function piezas(renderer){
  const piezas=[]
  function parte(fn){
    const m=new Mesh()
    fn(m,true)
    piezas.push(renderer.upload(m))
  }
  parte(vitrina)
  parte(modelo)
  parte(bikeWheel)
  parte(bikeCranks)
  parte(bikePedal)
  parte(encendida)
  parte(m=>{
    m.box(0,0,0,1.669,.093,.017,0x775241,M.metal)
    m.box(0,-.041,.014,1.669,.008,.015,0x4c3730,M.metal)
  })
  parte(m=>{
    for(const s of [-1,1])for(let i=0;i<2;i++){
      const p=a=>[.19,1.14+.027*i+.047*Math.cos(a),-.407+s*(.063+.028*i+.047*Math.sin(a))]
      for(let j=0;j<4;j++)m.tube(p(j*TAU/16),p((j+1)*TAU/16),.007,.007,teja,M.metal,5)
    }
  })
  return piezas
}

export function dibujar59(world,list,camera){
  const {x,y,z,giro}=world.city.recuerdo59
  const partes=world.vitrina59??=piezas(world.renderer)
  const {abierta,biela,rueda:giroRueda,luz,timbre}=dinamo(camera.recuerdo59,camera.time)
  const marco=pose(x,y,z,giro)
  const miniatura=pose(0,suelo,.351,Math.PI/2)
  for(let i=0;i<12;i++)miniatura[i]*=escala
  const bici=mul(marco,miniatura)
  const pon=(i,model,cast=false)=>list.push({mesh:partes[i],model,cast})
  pon(0,marco)
  pon(1,bici,true)
  pon(2,mul(bici,pose(0,rueda,delantera)),true)
  pon(2,mul(bici,pose(0,rueda,trasera,0,-giroRueda)),true)
  pon(3,mul(bici,pose(...eje,0,-biela)))
  for(const s of [-1,1])pon(4,mul(bici,pose(...pedal(s,biela))))
  if(luz>.01){
    // Escalar desde el faro para que la luz mengüe al frenar.
    const foco=pose(...faro)
    for(let i=0;i<12;i++)foco[i]*=luz
    pon(5,mul(bici,mul(foco,pose(...faro.map(v=>-v)))))
  }
  if(timbre>0)pon(7,mul(bici,pose(0,.059*(1-timbre),0)))
  if(abierta<1){
    for(let i=0;i<10;i++){
      const alto=.965+.09*i+.943*abierta
      if(alto<1.835)pon(6,mul(marco,pose(0,alto,.532)))
    }
  }
}
