import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const tinta=0x20212a,cal=0xf5f2e9,acero=0x989e9f

// Cuatro faldones sobre una planta cuadrada de esquinas recortadas.
// Un segundo paño más corto deja la salida de aire en la cumbrera.
export function quitasol({m,prop},u,v,y,r){
  const tope=2.382
  m.at(pose(u,y,v),()=>{
    m.post(0,0,0,.104,.329,acero,M.metal,9)
    m.post(0,.067,0,tope+.557,.037,tinta,M.metal,7)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,Math.PI*i/2),()=>{
      const frente=.834*r
      const a=[-frente,tope,r],b=[frente,tope,r],c=[r,tope,frente],n=[0,tope+.558,0]
      m.tri(a,b,n,cal,M.cloth)
      m.tri(b,c,n,cal,M.cloth)
      m.tube([0,tope+.451,0],b,.019,.016,acero,M.metal,5)
      const d=.261
      m.quad([-frente,tope-d,r],[frente,tope-d,r],b,a,tinta,M.cloth)
      m.quad([frente,tope-d,r],[r,tope-d,frente],c,b,tinta,M.cloth)
      letters(m,'BRUTUS',[0,tope-d/2,r+.011],[1,0],1.192,.234,cal)
      m.tri([-.361,tope+.514,.361],[.361,tope+.514,.361],[0,tope+.62,0],cal,M.cloth)
    })
  })
  prop(u,v,.088,tope+.625)
}

export function balizaAbril({m,h,prop,city,p,y},x,z){
  const n=h(x,z)
  m.post(x,n-.173,z,4.527,.072,acero,M.metal,7,.051)
  m.box(x,n+4.352,z-.269,.112,.103,.644,acero,M.metal)
  m.box(x,n+4.358,z-.604,.448,.135,.591,acero,M.metal)
  m.box(x,n+4.281,z-.604,.371,.038,.472,cal,M.lamp)
  prop(x,z,.079,4.426)
  city.fixture(p(x,z-.604),y+n+4.239,.739)
}
