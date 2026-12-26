import { dulces } from './comercios-norte-escaparates.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const granate=0x8e1220,cal=0xfff4da,metal=0x424141,arenisca=0xd4b89b,marmol=0xb79c87
const lados=[-1,1]

function distintivo(m,x,y,z,w,lateral=0){
  const pos=(u,h)=>[x+(lateral?0:u),y+h,z-u*lateral]
  const n=14,a=1.73*Math.PI/n
  const p=j=>pos(.373*w*Math.cos(j*a+.337),.173*w*Math.sin(j*a+.337))
  for(let i=0;i<8;i++)m.tube(p(i),p(i+1),.023,.023,cal,M.metal,6,false)
  letters(m,'Capri',pos(.041*w,-.037),lateral?[0,-lateral]:[1,0],w*.609,w*.206,cal,null,M.backlit)
  letters(m,'DESDE 1940',pos(.178*w,-.148),lateral?[0,-lateral]:[1,0],w*.321,.086,cal)
}

function vano(m,x,d,h,k,t,detalle){
  const puerta=k===1,r=d*.305,base=h-.527,alto=base-1.071
  const p=(u,v,z)=>[x+r*u,base+.113*(1-u*u)+v,z]
  const n=detalle?8:4
  for(let j=0;j<n;j++){
    const a=2*j/n-1,b=2*(j+1)/n-1
    m.quad(p(a,-.08,.111),p(b,-.08,.111),p(b,0,.111),p(a,0,.111),puerta?granate:metal)
    m.quad(p(a,0,.224),p(b,0,.224),p(b,.168,.224),p(a,.168,.224),arenisca,M.marble)
    m.quad(p(a,0,.106),p(b,0,.106),p(b,0,.224),p(a,0,.224),marmol,M.marble)
  }
  paño(m,x,alto/2,.055,2*r,alto,0xffe6c1,M.services,puerta?[.404,.503,.601,.738]:[.104,.508,.414,.744])
  paño(m,x,(alto+base)/2,.083,2*r,base-alto,puerta?granate:metal,M.metal)
  for(const s of lados)m.box(x+s*(r+.048),base*.5,.109,.106,base+.269,.239,arenisca,M.marble)
  if(puerta){
    distintivo(m,x,alto+.531,.176,2*r)
    m.box(x,.085,.134,2*r,.116,.416,cal,M.marble)
    if(detalle)for(const s of lados)m.box(x+s*.561,1.187,.132,.029,.642,.084,0xd3c6b3,M.chrome)
  }else{
    const tipo=['BOMBONERÍA','','CONFITERÍA','CAFETERÍA'][k]
    m.box(x,alto+.077,.133,r*2,.183,.148,granate,M.metal)
    letters(m,tipo,[x,alto+.077,.214],[1,0],1.853*r,.167,cal,null,M.backlit)
    m.box(x,.374,.121,2*r,.568,.257,0xd0c8b7,M.marble)
    m.box(x,.66,.173,2*r,.095,.361,granate,M.metal)
    if(detalle){
      for(let j=0;j<12;j++)paño(m,x,alto+.23+.072*j,.107,r*2,.035,0x928979)
      letters(m,'Capri',[x,alto+.603,.132],[1,0],r*1.6,.396,granate)
      m.at(pose(x,.344,.047),()=>dulces(m,r*1.838,alto-.31,t))
    }
  }
  if(detalle){
    m.box(x,base+.364,.227,.332,.14,.208,metal,M.metal)
    m.box(x,base+.296,.242,.261,.033,.193,0xffedc4,M.lamp)
  }
}

// El portal del 21 es la segunda abertura de la confitería.
// Su ficha y la del negocio tienen destinos independientes en el plano.
export function entradaCapri(m,t,w,h,detalle){
  vano(m,0,w,h,1,t,detalle)
  letters(m,'21',[w*.391,h-1.024,.129],[1,0],.144,.173,metal)
  return true
}

export function confiteriaCapri(m,t,w,h,detalle){
  const d=w/2
  for(const k of [2,3])vano(m,(k-2.5)*d,d,h,k,t,detalle)
  return true
}

function banderola(m,x,y){
  m.box(x,y,.644,.122,.742,1.203,granate,M.metal)
  for(const s of lados){
    m.box(x,y+s*.353,.631,.137,.039,1.256,cal,M.metal)
    distintivo(m,x+s*.074,y,.632,1.19,s)
  }
}

export function casaCapri({m,w,y,top,nivel,detalle,cota,filas}){
  const d=w/5,h=(top-nivel)/2
  paño(m,0,(y+top)/2,0,w,top-y,0xe39c7c)
  paño(m,0,(y+nivel)/2,.006,w,nivel-y,0x92755e)
  const base=nivel-3.157
  m.box(0,(y+base)/2,.012,w,base-y,.033,marmol,M.marble)
  for(let k=0;k<8;k++)paño(m,0,nivel-(k+.5)*.3946,.019,w,.378,arenisca,M.marble)
  // El primer escaparate queda al otro lado de la puerta.
  const x=-d,z=cota(x)
  m.at(pose(x,z,0),()=>vano(m,0,d,nivel-z-.074,0,filas[2],detalle))
  banderola(m,-1.506*d,nivel-1.077)
  for(let j=0;j<2;j++){
    const v=nivel+h*j+.147
    m.box(0,v-.217,.072,w,.254,.293,arenisca,M.marble)
    for(let i=0;i<5;i++){
      const u=(i-2)*d
      balconera(m,u,v,1.456,h-.919,arenisca,detalle,true)
      vuelo(m,u,v,2.214,.597,0xb98d6a,detalle)
      if(!detalle)continue
      for(const s of [-1,0,1]){
        const a=u+s*.853
        m.tube([a,v-.409,.055],[a,v-.105,.488],.033,.046,metal,M.metal,6)
      }
      m.box(u,v+h-.617,.109,2.031,.127,.267,arenisca,M.marble)
    }
  }
  m.box(0,top-.231,.088,w,.419,.289,marmol,M.marble)
  m.box(0,top-.128,.136,w,.273,.512,arenisca,M.marble)
}
