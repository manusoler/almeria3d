import { broadleaf } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'

export const mostrador={ancho:4.064,fondo:3.214}
const plata=0xb3ada0,acero=0x625e55,blanco=0xfff0cc,rojo=0x9b1836,lona=0xffe9cb
const granito=0x89766b,negro=0x272623,vidrio=0x42545b,marco=0xe0d4bd
const lados=[-1,1]

function toldo(m,w,texto){
  const n=2*Math.round(w/.416)+1,d=w/n
  const p=(j,t)=>[j*d-w/2,2.833-.548*t,.041+t*1.042]
  for(let j=0;j<n;j++){
    m.quad(p(j,0),p(j,1),p(j+1,1),p(j+1,0),j%2?0xd34554:lona,M.cloth)
    m.quad(...[p(j,0),p(j+1,0),p(j+1,1),p(j,1)].map(([x,y,z])=>[x,y-.009,z]),
      j%2?0x993340:0xe9cba7,M.cloth)
  }
  m.tube(p(0,1),p(n,1),.027,.027,blanco,M.metal,8)
  m.box(0,2.105,1.083,w,.354,.022,lona,M.cloth)
  m.box(0,1.935,1.084,w,.015,.026,rojo,M.cloth)
  for(const s of lados){
    const u=s*(w/2-.078)
    m.tube([u,2.025,-.104],[u,2.279,1.079],.016,.016,acero,M.metal,6)
    m.tube([u,2.704,-.104],[u,2.276,1.079],.012,.012,plata,M.metal,6)
  }
  letters(m,texto,[0,2.111,1.099],[1,0],w-.173,.32,0x76283b)
}

// Letras de remates rectos y sombra baja del rótulo sobre el alero.
function nombre(m,y,z,color){
  let u=-1.071
  for(const [letra,w] of [['A',.357],['M',.443],['A',.357],['L',.312],['I',.194],['A',.357]]){
    const horizontal=(l,r,t,d=.051)=>paño(m,u+w*(l+r)/2,y+t,z,(r-l)*w,d,color)
    const trazo=(l,b,r,t,d=.069)=>{
      const p=(x,h,s)=>[u+x*w+s*d/2,y+h,z]
      m.quad(p(l,b,-1),p(l,b,1),p(r,t,1),p(r,t,-1),color,M.plain,undefined,[0,0,1])
    }
    if(letra==='A'){
      trazo(.2,.039,.434,.316)
      trazo(.806,.039,.567,.316,.082)
      horizontal(.245,.767,.125,.043)
      horizontal(.326,.68,.306)
      horizontal(0,.428,.026)
      horizontal(.572,1,.026)
    }else if(letra==='M'){
      for(const s of lados){
        const x=.5+s*.324
        trazo(x,.024,x,.316)
        trazo(.5,.087,.5+s*.256,.316,.078)
        horizontal(x-.169,x+.169,.026)
        horizontal(x-.169,x+.169,.306)
      }
    }else{
      const x=letra==='L'?.298:.5
      trazo(x,.024,x,.312,.082)
      horizontal(0,1,.026)
      horizontal(0,x*2,.306)
      if(letra==='L')trazo(.9,.026,.9,.154,.064)
    }
    u+=w+.024
  }
}

function letrero(m){
  m.box(0,3.349,0,2.434,.692,.137,rojo,M.metal)
  paño(m,0,3.35,.072,2.343,.608,0xffe5b3,M.lamp)
  nombre(m,3.142,.077,0x8c1d32)
  nombre(m,3.167,.081,0xffe5b3)
  nombre(m,3.203,.085,rojo)
}

// La parte de arriba de las correderas conserva su cuadrícula incluso
// con la barra abierta. Las dos esquinas llevan jardineras de granito.
function barra(m,w,corto,texto){
  const ancho=w-.236,hueco=ancho-.316
  m.box(0,.419,-.141,ancho,1.188,.255,granito,M.marble)
  paño(m,0,.572,-.01,ancho-.053,.892,granito,M.cliff,[0,0,ancho*3.2,2.88])
  m.box(0,.106,-.015,ancho,.058,.061,plata,M.chrome)
  m.box(0,1.061,-.036,w+.027,.09,.455,acero,M.chrome)
  m.box(0,1.109,-.036,w+.029,.023,.462,0xb2afb0,M.metal)
  for(let i=-1;i<=1;i++){
    const u=i*(ancho/2-.067)
    m.box(u,.455,.006,.132,1.134,.063,acero,M.metal)
    for(const s of lados)m.box(u+.046*s,.45,.04,.019,1.114,.012,plata,M.chrome)
    if(i===0)continue
    m.box(u,1.925,-.114,.183,1.643,.221,acero,M.metal)
    m.box(u,1.677,.009,.15,.866,.02,blanco,M.plaster)
    for(let j=0;j<12;j++)paño(m,u,1.351+.044*j,.021,.12,j%4?.013:.027,j%4?0x725942:rojo)
    if(!corto)continue
    m.box(u,.202,.191,.502,.624,.482,0x736b62,M.marble)
    m.box(u,.505,.191,.528,.047,.508,acero,M.metal)
    m.at(pose(u,.512,.183),()=>broadleaf(m,i+318,.369,0))
  }
  const n=corto?10:14,d=hueco/n
  m.box(0,2.395,-.096,hueco,.64,.046,vidrio,M.glass)
  for(const h of [2.068,2.369,2.682])m.box(0,h,-.052,hueco,.037,.067,marco,M.metal)
  for(let i=0;i<=n;i++)m.box((i-n/2)*d,2.39,-.042,.029,.662,.043,marco,M.metal)
  m.box(0,2.753,-.097,w,.115,.157,0x273b4d,M.metal)
  m.box(0,2.851,-.094,w+.307,.139,.581,acero,M.metal)
  m.box(0,2.914,-.071,w+.398,.061,.639,plata,M.metal)
  for(const s of lados)m.box(s*hueco*.302,2.786,.089,.294,.022,.097,0xffefc9,M.lamp)
  toldo(m,ancho+.121,texto)
  if(corto)m.at(pose(0,0,.048),()=>letrero(m))
}

function cafetera(m,s){
  const u=s*1.647
  m.box(u,1.312,-.603,.47,.449,.578,plata,M.metal)
  m.box(u+s*.227,1.306,-.603,.047,.291,.483,negro,M.metal)
  m.box(s*1.932,1.139,-.603,.216,.035,.507,acero,M.chrome)
  m.box(s*1.938,1.451,-.603,.185,.092,.567,acero,M.metal)
  for(const lado of lados){
    const v=-.603+lado*.129
    m.box(s*2.035,1.454,v,.012,.031,.087,lado<0?rojo:blanco,M.lamp)
    m.post(s*1.957,1.334,v,.077,.034,plata,M.chrome,8)
    m.post(s*1.957,1.156,v,.086,.038,blanco,M.porcelain,9,.053)
    m.tube([s*1.949,1.374,v],[s*2.139,1.346,v-.049],.017,.021,negro,M.metal,6)
  }
  for(let i=-1;i<=1;i++)m.post(u,1.529,-.603+i*.151,.099,.063,blanco,M.porcelain,9,.049)
}

function interior(m){
  m.box(0,.955,0,2.238,1.842,.533,negro,M.iroko)
  for(let k=0;k<2;k++){
    const y=1.318+k*.313
    m.box(0,y,0,2.263,.043,.763,plata,M.metal)
    for(let j=-7;j<=7;j++){
      const u=j*.143,c=[0x3c523d,0x873423,0x684029,0xa18e6c,0x414549][(j+8+k)%5]
      const v=k?.283:-.283
      m.post(u,y+.023,v,.166,.049,c,M.glass,7)
      m.post(u,y+.183,v,.099,.021,c,M.metal,6)
      m.post(u,y+.07,v,.071,.051,j%3?blanco:rojo,M.plaster,7)
    }
  }
  for(const s of lados){
    const u=s*1.647
    cafetera(m,s)
    m.post(u,1.105,.789,.112,.104,plata,M.metal,10)
    m.post(u,1.217,.789,.276,.097,0xff9a32,M.glass,12)
    m.post(u,1.493,.789,.022,.11,plata,M.chrome,10)
    m.box(s*1.947,1.192,.499,.094,.145,.167,0xfff9ef,M.metal)
    m.post(s*1.947,1.121,.276,.143,.05,0xb5734b,M.glass,9)
    m.post(s*1.947,1.261,.276,.043,.052,plata,M.chrome,9,.041)
  }
}

function cupula(m){
  m.box(0,2.965,0,4.217,.11,3.351,0x938a7c,M.metal)
  const p=(j,i)=>{
    const a=TAU*j/16,t=i*1.473/6,r=Math.cos(t)
    return [1.961*r*Math.cos(a),3.008+.884*Math.sin(t),1.506*r*Math.sin(a)]
  }
  for(let i=0;i<6;i++)for(let j=0;j<16;j++){
    m.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),j%2?0xaea697:0xb4ac9e,M.metal)
    if(j%2===0)m.tube(p(j,i),p(j,i+1),.018,.018,acero,M.metal,5,false)
  }
  m.post(0,3.854,0,.062,.36,plata,M.chrome,16)
  m.ellipsoid(0,3.899,0,.326,.153,.326,0xeee7d6,M.plaster,16,6)
  m.post(-.617,3.4,.719,1.374,.026,plata,M.metal,7)
  m.ellipsoid(-.617,4.203,.719,.253,.251,.051,0xebe4d9,M.metal,14,7)
  m.tube([-.931,4.753,.719],[-.317,4.753,.719],.012,.012,acero,M.metal,4)
}

export function puestoAmalia({m,city,a,p,y},nivel){
  const {ancho,fondo}=mostrador
  m.at(pose(0,nivel,0),()=>{
    for(const s of lados){
      m.at(pose(s*(ancho/2-.19),0,0,-s*Math.PI/2),()=>
        barra(m,fondo,true,s===1?'CAFÉ & AMERICANOS':'CAFÉ'))
      m.at(pose(0,0,s*(fondo/2-.19),s===1?0:Math.PI),()=>
        barra(m,ancho,false,s===1?'GRANIZADOS Y HELADOS':'HORCHATA Y GRANIZADOS'))
      const [x,z]=p(s*1.231,.326)
      city.vendors.push({x,y:y+nivel,z,yaw:a+s*Math.PI/2,style:s>0?6:1,phase:s,gait:0,speed:0})
      city.fixture(p(s*1.276,0),y+nivel+2.151,.477)
    }
    interior(m)
    cupula(m)
  })
}
