import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { letrero } from './pubs-eduardo.js'

const a=Math.atan2(1.28,4.42)
export const esquinaMasnou=(u,v)=>offset([-148.74,233.44],u,v,a)
const cal=0xfff0cc,arena=0xd6b991,oscuro=0x343338,roble=0x684237
const pilares=[-.342,-4.176,-7.814],fondo=4.585

function alzado(o){
  const {m,i,nivel,cota,w,detalle}=o
  const bajo=i===5
  muro(bajo?o:{...o,y:nivel-.109},cal,arena)
  balcones(o,bajo?6:i===6?1:2,2,{bronce:true,persiana:0xe9d2a9,salida:.503,ancho:1.324})
  m.box(0,nivel+.033,.098,w,.194,.219,arena,M.marble)
  if(!bajo)return
  for(let i=0;i<6;i++){
    const x=(i-2.5)*w/6,y=cota(x),h=nivel-y
    if(i===3 || i===5){
      porton(m,x,y,1.688,h-.533,detalle,roble,i===5)
      if(i===3)numero(m,x+1.24,y+1.994,'15',0x163b73)
    }else{
      porton(m,x,y+.414,1.536,h-.951,detalle,oscuro,true)
      m.box(x,y+.397,.119,1.937,.137,.321,arena,M.marble)
    }
  }
}

function arco(m,y,z){
  const ancho=3.937
  const p=(j,t,h)=>[-4.478+j*ancho/10,y-.677+.488*(1-(j/5-1)**2)+h,z+t]
  for(let j=0;j<10;j++){
    m.quad(p(j,0,0),p(j+1,0,0),p(j+1,0,.392),p(j,0,.392),cal,M.plaster)
    m.quad(p(j,-.364,0),p(j+1,-.364,0),p(j+1,0,0),p(j,0,0),arena,M.marble)
  }
}

function soportal(m,detalle,suelo,y){
  m.at(pose(-148.74,0,233.44,a),()=>{
    m.box(-2.282,y-.023,-4.064,4.753,.192,8.094,cal,M.plaster)
    const b=suelo(-7.914)
    m.box(-4.748,(y+b)/2-.157,-7.908,.458,y-b+.392,.175,cal,M.plaster)
    arco(m,y,.016)
    for(const z of pilares){
      const h=suelo(z),x=-.242
      m.box(x,(y+h)/2-.197,z,.507,y-h+.411,.563,cal,M.marble)
      m.box(x,h+.284,z,.537,.752,.593,arena,M.ashlar)
      m.box(x,y-.483,z,.647,.113,.681,arena,M.marble)
      m.box(x,y-.241,z,.551,.419,.618,cal,M.marble)
      if(detalle)for(let i=0;i<4;i++)m.box(x,h+.813+.451*i,z,.519,.019,.576,arena,M.marble)
    }
    for(const z of [-2.167,-5.998]){
      m.box(-.242,y-.262,z,.502,.297,3.682,cal,M.marble)
      m.box(-2.271,y-.141,z,.847,.068,.168,0xffdb94,M.lamp)
    }
    // El paño del fondo mira a Real. El paso continúa hasta el
    // cambio de rasante, al pie del portal del 65 en la otra acera.
    m.at(pose(-fondo,0,-4.027,-Math.PI/2),()=>{
      const b=suelo(-4.035),h=y-b
      paño(m,0,b+h*.5-.243,.003,8.062,h+.567,cal,M.plaster)
      porton(m,2.284,b,1.867,h-.427,detalle,roble,true)
      vitrina(m,-1.653,b+.061,3.777,h-.527,detalle,oscuro,M.services,0,.557,true)
      numero(m,.717,b+2.033,'15',0x163b73)
    })
    m.box(-.236,2.209+suelo(-.342),-.039,.5,.443,.061,0x184b82,M.porcelain)
    for(const [text,h] of [['PLAZA',.087],['MASNOU',-.083]])
      letrero(m,text,-.236,2.209+h+suelo(-.342),-.004,.458,.127,cal,M.decal)
  })
}

export function porticoMasnou(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-160.615,226.24,5,22.591,alzado)
  if(!b || b.facades?.size || !fachada(b.cx,b.cz,6,4.6,alzado) || !fachada(b.cx,b.cz,7,8.18,alzado) ||
    !fachada(b.cx,b.cz,8,5.04,alzado))return
  const q=esquinaMasnou,y=city.land.base(b.cx,b.cz)+3.486
  b.clearance=3.486
  for(const i of [5,6,7,8])(b.dintelesCentro??=[])[i]=y
  b.passages=[{a:q(-1.66,1.352),b:q(-1.66,-9.207),width:fondo-1.66}]
  b.interiorPasaje=(m,d)=>soportal(m,d,z=>city.land.base(...q(-.242,z)),y)
  for(const z of pilares)city.solid(...q(-.242,z),.537,.593,a,3.731)
  city.addCeiling(...q(-2.292,-4.044),4.728,8.218,a,y-.119,true)
  city.fixture(q(-2.271,-2.167),y-.216,.326)
  return true
}
