import { forecourtSteps } from './forecourt.js'
import { pose } from './math.js'
import { parasol } from './merenderos.js'
import { M } from './mesh.js'
import { enUrrutia, giroUrrutia } from './paseo-silva.js'
import { mesaCalle } from './terrazas-centro.js'

const negro=0x343233,azafran=0xffc635,cal=0xefe9d4,barro=0xbb7e56

function taburete(m,x,z){
  m.post(x,.685,z,.086,.211,negro,M.metal,10)
  m.post(x,.757,z,.024,.213,0xcb965e,M.iroko,10)
  for(const s of [-1,1]){
    for(const k of [-1,1])m.tube([x+s*.203,0,z+k*.203],[x+s*.123,.713,z+k*.123],.026,.018,negro,M.metal,5)
    m.box(x+s*.184,.239,z,.038,.033,.361,negro,M.metal)
    m.box(x,.239,z+s*.184,.361,.033,.038,negro,M.metal)
  }
}

function altas({m,rect,city,p,y,h},u,v){
  const nivel=h(u,v)+.044
  m.at(pose(u,nivel,v),()=>{
    m.box(0,-.139,0,1.228,.277,2.097,barro,M.tile)
    m.post(0,0,0,1.068,.064,negro,M.metal)
    m.box(0,1.103,0,.796,.081,.811,0xd4a374,M.iroko)
    for(const s of [-1,1]){
      taburete(m,0,s*.724)
      m.post(.12,1.147,s*.191,.12,.068,0x56999e,M.glass,9)
    }
  })
  rect(u,v,.939,1.955,1.19)
  city.addStep(...p(u,v),1.228,2.097,giroUrrutia,y+nivel)
}

function vallado({m,at,rect},u,v){
  at(u,v,0,()=>{
    for(const y of [.173,1.027])m.box(0,y,0,.092,.084,3.546,negro,M.metal)
    for(let i=-9;i<=9;i++)m.box(0,.582,.188*i,.041,1.048,.052,negro,M.metal)
  })
  rect(u,v,.116,3.538,1.138)
}

export function* terrazaUrrutia(world){
  const sillas={}
  yield* forecourtSteps(world,[...enUrrutia(2.671,-10.141),giroUrrutia],function* (site){
    const {at,m,tree,prop}=site
    tree(2.761,-8.163,'tree',5.358)
    tree(4.361,-3.321,'tree',5.44)
    tree(5.248,5.416,'tree',5.736)
    yield
    const oeste=-.939,este=2.86
    // Las sillas del lado de la taberna miran al frente azul del 9.
    for(const [j,z] of [-2.117,1.442,5.016].entries()){
      const silla=mesaCalle(site,oeste,z,0,[1,0,3][j],null,azafran,.046)
      if(silla)sillas.joseba=silla
      at(oeste-.817,z-.229,0,()=>parasol(m,0,0,0,1.524,3.152,azafran))
      prop(oeste-.817,z-.229,.067,3.149)
    }
    yield
    for(const [j,z] of [-.117,3.539].entries()){
      vallado(site,.349,z)
      altas(site,1.277,z)
      at(2.131,z,0,()=>parasol(m,0,0,0,1.569,3.117,cal))
      prop(2.131,z,.064,3.091)
      const silla=mesaCalle(site,este+.229,z,Math.PI,j,null,negro,.044)
      if(silla)sillas.late=silla
    }
  },14,192)
  return sillas
}
