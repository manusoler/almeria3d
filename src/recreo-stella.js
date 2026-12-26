import { M } from './mesh.js'
import { broadleaf } from './forecourt.js'
import { slide } from './parks.js'
import { bars } from './precinct.js'
import { pose } from './math.js'

const cal=0xefe2ca,granito=0xd6c6ab,verde=0x364c40,ocre=0xc09061

function tobogan(m){
  const azul=0x4d83a4,amarillo=0xf5c62c
  slide(m,0,1.361,0,2.788,0,amarillo)
  m.box(0,1.296,-.344,1.285,.123,.761,amarillo,M.metal)
  for(const s of [-1,1]){
    m.box(s*.594,1.648,-.298,.122,1.087,1.072,azul,M.metal)
    for(const z of [-.742,.074])m.post(s*.579,-.174,z,2.112,.084,0x77523c,M.iroko,7)
    m.tube([s*.522,.011,-1.242],[s*.522,1.314,-.712],.059,.059,azul,M.metal,6)
  }
  for(let i=1;i<=5;i++)m.box(0,i*.252,-1.242+i*.104,1.013,.071,.203,cal,M.iroko)
}

// Detrás de la pista pequeña, junto al cerramiento de colores.
export function patioInfantil({city,p,a,m,patch,at,rect,tree}){
  city.land.platform(...p(31.637,-68.819),6.942,5.25,a,1.309)
  patch(31.637,-68.819,13.963,10.484,0x565960,M.rubber,-.033,1.131)
  for(const s of [-1,1]){
    const x=31.637+s*2.844,z=-69.726
    at(x,z,0,()=>tobogan(m))
    rect(x,z+.795,1.362,4.088,2.211)
  }
  const colores=[0xe7be48,0xb35e56,0x61835b,0x468093]
  for(let i=0;i<8;i++){
    const x=25.673+i*1.713
    at(x,-73.769,0,()=>{
      m.box(0,.945,0,1.705,2.047,.096,colores[i%4],M.metal)
      m.box(-.846,1.071,0,.082,2.315,.138,verde,M.metal)
    })
  }
  rect(31.668,-73.769,13.716,.132,2.191)
  for(const x of [25.68,37.455])tree(x,-65.67,'tree',7.733)
}

function estatua(m){
  m.box(0,.113,0,2.096,.338,2.118,ocre,M.ashlar)
  m.box(0,1.078,0,1.283,1.774,1.121,granito,M.marble)
  m.box(0,2.016,0,1.45,.163,1.241,cal,M.marble)
  m.ellipsoid(0,1.427,-.56,.224,.268,.044,ocre,M.ashlar,8,6)
  for(let i=0;i<4;i++)m.box(0,.728+.076*i,-.571,.422+(i%2)*.164,.036,.044,0xb3865b,M.metal)
  m.box(0,2.164,0,.731,.179,.694,granito,M.marble)
  m.post(0,2.213,0,1.269,.378,cal,M.marble,8,.192)
  m.ellipsoid(0,3.717,0,.189,.293,.177,cal,M.marble,8,6)
  for(const s of [-1,1]){
    m.tube([s*.191,3.372,.026],[s*.423,2.823,.23],.138,.102,cal,M.marble,7)
    m.tube([s*.053,2.286,.23],[s*.035,3.312,.136],.085,.024,granito,M.marble,5)
  }
}

// El jardín separa los dos campos largos. En los extremos hay paso
// transversal, con bancos en la cara exterior de cada valla.
export function paseoVerde({m,at,rect,tree,h,rng}){
  const u=-6.183
  at(u,-35.738,Math.PI,()=>estatua(m))
  rect(u,-35.738,2.121,2.133,4.06)
  for(const s of [-1,1]){
    const x=u+s*4.312
    const parterre=x-s*1.221
    at(parterre,-35.025,0,()=>{
      m.box(0,.025,0,1.727,.433,4.776,granito,M.ashlar)
      m.box(0,.252,0,1.494,.069,4.552,0x765741,M.dirt)
      for(const z of [-1.46,0,1.46])m.at(pose(0,.256,z,0),()=>broadleaf(m,Math.floor(rng()*1899),1.142,0))
    })
    rect(parterre,-35.025,1.727,4.776,1.211)
    for(let i=0;i<10;i++){
      const v=-34.263-i*4.097
      at(x,v,Math.PI/2,()=>{
        m.box(0,.119,0,4.119,.508,.334,ocre,M.ashlar)
        m.box(0,.396,0,4.139,.089,.37,cal,M.marble)
        bars(m,4.102,0,.435,1.946,verde,.194)
        m.box(-2.024,1.154,0,.1,2.447,.127,verde,M.metal)
      })
      rect(x,v,.354,4.098,2.495)
      for(const d of [-1,0,1]){
        const a=x-s*.487,b=v+d*1.345
        m.ellipsoid(a,h(a,b)+.716,b,.752,.764+rng()*.278,.924,0x435939,M.grass,6,4)
      }
      if(i%2===0){
        at(x+s*.651,v,Math.PI/2,()=>{
          m.box(0,.486,0,2.515,.142,.637,cal,M.marble)
          for(const j of [-1,1])m.box(.889*j,.145,0,.31,.581,.553,granito,M.marble)
        })
        rect(x+s*.651,v,.623,2.47,.554)
      }
    }
    for(const v of [-40.32,-65.426,-73.816])tree(u+s*2.633,v,'palm',10.137+rng()*1.936)
  }
  for(let i=0;i<5;i++){
    const a=tree(-17.141+i*5.45,-86.556,'tree',8.052+rng()*1.811)
    if(a){a.copa='extendida';a.anchoCopa=4.51}
  }
}
