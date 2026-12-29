import { M } from './mesh.js'
import { letters } from './lettering.js'
import { along, offset, pose } from './math.js'
import { prism } from './facade.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { compressor, coolingShade, panel, windowFrame } from './viviendas.js'
import { forecourt } from './forecourt.js'
import { parasol, table } from './merenderos.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'
import { paving, surface } from './suelo.js'
import { fachadasVilches } from './vilches-fachadas.js'
import { casasDeLaPlaza } from './toros-casas.js'

const cal=0xf6f1e8,acero=0x5c6366,forja=0x2d3435,marfil=0xe6d4bb
const vilches='Avenida de Vilches',restoy='Calle Restoy'

// Las coordenadas de las direcciones se proyectaron a veces al patio,
// al testero o al otro lado de la manzana. Reusar las mismas fichas al
// situar cada portal en la cara pública, incluso al cambiar de parcela.
function portal(b,n,i,u,origen=b){
  if(!b || !origen?.facades)return
  for(const [j,fila] of origen.facades){
    const t=fila.find(p=>p.kind==='door' && p.number===String(n))
    if(!t)continue
    if(fila.length===1)origen.facades.delete(j)
    else origen.facades.set(j,fila.filter(p=>p!==t))
    const {w}=frente(contorno(b),i),c=w/2+u
    colocar(t,b,i,c-.731,c+.731)
    const caras=b.facades??=new Map()
    caras.set(i,[...caras.get(i)||[],t].sort((a,b)=>a.l-b.l))
    return t
  }
}

// Marcos, cierres y cartelas en coordenadas del paño. La pendiente
// bajo el dintel de cada comercio se mide en su propia puerta.
function edificio(b,h,color,caras,pintar,acera,azotea=h){
  if(!b)return
  // En las calles más estrechas la calzada del plano deja entre 28 y
  // 93 cm hasta el paramento. Retranquear sólo el paño correspondiente
  // del juego antes de colocar sus portales. La misma poligonal sirve
  // de fachada y de colisión, sin tocar el extracto ni el ancho vial.
  if(acera){
    const [i,d]=acera,p=contorno(b),{yaw}=frente(p,i)
    b.points=b.outer=p.map((q,j)=>j===i || j===(i+1)%p.length?offset(q,0,-d,yaw):q)
  }
  b.height=h
  b.modelo=(m,b,city,detalle)=>volumen(m,b,city,color,lado=>{
    const {i,x,z,w,yaw,low,wall}=lado
    wall()
    if(!caras.includes(i))return
    const nivel=u=>city.land.base(...offset([x,z],u,0,yaw))-city.land.base(b.cx,b.cz)
    const placa=(u,y,num)=>{
      if(!detalle)return
      m.box(u,y,.149,.246,.197,.025,cal,M.porcelain)
      letters(m,String(num),[u,y,.174],[1,0],.198,.138,0x1e435c)
    }
    const cristal=(u,y,an,al,hojas=2,c=cal,v=.064)=>{
      panel(m,u,y,v,an,al,forja)
      panel(m,u,y+.058,v+.013,an-.119,al-.114,0x425d68,M.window)
      if(!detalle)return
      for(let j=0;j<=hojas;j++)panel(m,u+(j/hojas-.5)*(an-.082),y+.036,v+.029,.062,al-.082,c,M.metal)
      for(const d of [.018,al-.085])panel(m,u,y+d,v+.036,an,.069,c,M.metal)
    }
    const puerta=(u,num,an=1.383,c=forja)=>{
      const y=nivel(u)
      panel(m,u,y-.113,.047,an+.344,2.978,0xcac0b2,M.marble)
      cristal(u,y+.08,an,2.604,2,c)
      if(detalle){
        panel(m,u,y+2.189,.109,an,.075,c,M.metal)
        panel(m,u,y+.104,.112,an,.192,c,M.metal)
        m.box(u-.089,y+1.079,.138,.047,.336,.067,0xd1bb93,M.metal)
        m.box(u+an/2+.102,y+1.414,.108,.122,.423,.058,acero,M.metal)
        placa(u+an*.394,y+2.785,num)
      }
    }
    const cierre=(u,an,al=2.617,c=0xa9a7a3)=>{
      const y=nivel(u)
      panel(m,u,y-.15,.051,an+.162,al+.24,acero)
      panel(m,u,y-.114,.067,an,al+.114,c,M.shutter,[0,0,an*.8,al*.8])
      if(detalle)m.box(u,y+.192,.091,an,.063,.029,acero,M.metal)
    }
    const ventana=(u,y,an,al,k,c=cal)=>{
      if(detalle)windowFrame(m,u,y,.056,an,al,k,true,c)
      else cristal(u,y,an,al)
    }
    const balcon=(u,y,an,fondo,c=forja,tablero)=>{
      m.box(u,y-.075,fondo/2,an,.153,fondo,cal,M.marble)
      panel(m,u,y,fondo-.046,an-.058,.881,tablero||c,tablero?M.plaster:M.rail,[0,0,an/1.49,1])
      if(!detalle)return
      for(const s of [-1,1]){
        m.box(u+s*(an/2-.046),y+.454,fondo/2,.055,.883,fondo-.045,c,M.metal)
        m.box(u+s*(an/2-.051),y+.891,fondo/2,.052,.054,fondo,c,M.metal)
      }
      for(const d of [.021,.783,.9])m.box(u,y+d,fondo-.04,an,.042,.058,c,M.metal)
      if(!tablero)return
      const n=Math.ceil(an/2.426)
      for(let j=0;j<=n;j++)m.box(u+(an-.12)*(j/n-.5),y+.45,fondo-.012,.079,.902,.066,c,M.metal)
    }
    const rotulo=(u,y,an,al,texto,fondo,c,letra)=>{
      m.box(u,y,.116,an,al,.144,fondo,M.metal)
      if(detalle)letters(m,texto,[u,y,.206],[1,0],an*.916,letra||al*.677,c)
    }
    const calle=(u,y,texto)=>{
      if(!detalle)return
      m.box(u,y,.154,1.254,.34,.058,cal,M.porcelain)
      panel(m,u,y-.143,.19,1.196,.286,0x2d537b)
      letters(m,texto,[u,y,.204],[1,0],1.081,.167,cal)
    }
    const bajo=(al,c,mat=M.granito)=>panel(m,0,low,.021,w,al-low,c,mat,[0,0,w/3,(al-low)/3])
    pintar({m,b,i,w,h,low,detalle,cristal,nivel,placa,puerta,cierre,ventana,balcon,rotulo,calle,bajo})
  },azotea)
  return b
}

function jijona({m,i,w,detalle,nivel,cristal,puerta,ventana,balcon,calle,bajo}){
  const norte=i===0,naranja=0xda7139,rojo=0xc23a2c
  bajo(1.286,naranja,M.plaster)
  const u=norte?0:1.877
  const y=nivel(u)
  panel(m,u,y-.21,.042,2.101,2.97,naranja)
  cristal(u,y,1.364,2.443,2)
  if(detalle){
    m.box(u-.483,y+1.047,.118,.039,.41,.062,cal,M.metal)
    panel(m,u,y+2.312,.114,1.379,.162,cal,M.shutter)
    m.box(u-.853,y+1.284,.07,.155,.238,.035,forja,M.metal)
  }
  const an=norte?5.444:3.789
  m.box(u,y+2.997,.113,an,.752,.166,cal,M.metal)
  panel(m,u+an*.171,y+2.669,.207,an*.639,.655,rojo,M.metal)
  if(detalle){
    letters(m,'ALACANT',[u-an*.317,y+3,.227],[1,0],an*.302,.297,rojo)
    letters(m,'HELADERÍA CAFETERÍA',[u+an*.17,y+3.156,.223],[1,0],an*.573,.151,cal)
    letters(m,'JIJONA',[u+an*.17,y+2.896,.223],[1,0],an*.52,.291,cal)
  }
  if(norte){
    for(const s of [-1,1]){
      const x=s*2.821
      cristal(x,nivel(x)+1.085,2.123,1.498,2,marfil)
      panel(m,x,nivel(x)+2.253,.106,2.114,.353,cal,M.shutter)
    }
  }else{
    panel(m,-2.253,y-.346,.038,3.376,3.892,0xe9e1d7)
    puerta(-2.083,33,1.68)
    calle(2.943,3.901,'AV. VILCHES')
  }
  m.box(0,3.585,.226,w,.243,.568,cal,M.plaster)
  panel(m,0,3.704,.018,w,9.583,0xebe6d9,M.plaster,[0,0,w/4,2.42])
  if(!norte)panel(m,-.334,3.68,.041,.799,9.65,0xe9b99a,M.buffBrick,[0,0,.411,3.57])
  for(let k=0;k<3;k++){
    const y=3.892+3.117*k
    if(norte){
      ventana(-2.49,y+.639,4.052,1.548,51+k*9)
      ventana(2.036,y+.639,3.406,1.548,106+k*7)
      panel(m,.063,y+.556,.063,.587,1.731,0xe1b89a,M.buffBrick)
    }else{
      ventana(1.965,y+.639,3.246,1.538,k*32+59)
      ventana(-2.193,y,1.753,2.173,7+k*33)
      balcon(-2.109,y,2.843,.87,0x284943)
    }
  }
}

function siempreBella({m,w,nivel,puerta,cristal,cierre,ventana,balcon,rotulo,bajo,detalle}){
  bajo(.863,0xa7a4a0)
  puerta(-4.326,31,1.112)
  cierre(3.135,3.422,2.713,0x716f72)
  const y=nivel(-1.029)
  cristal(-1.029,y+.066,3.19,2.57,3,forja)
  rotulo(-1.029,y+2.914,3.411,.523,'SIEMPRE BELLA NAILS',0x60454d,0xf5cbb4,.231)
  if(detalle){
    for(const u of [-1.852,-.776])panel(m,u,y+.821,.111,.87,.455,0xe6cbc0,M.paint)
    m.box(-.258,y+1.08,.109,.032,.354,.047,cal,M.metal)
  }
  for(let j=0;j<4;j++){
    const h=3.484+2.919*j
    for(const s of [-1,1])ventana(s*2.572,h+.104,2.127,2.195,j*24+(s+1)*8)
    balcon(0,h,w-.143,1.132,0x4c3a31,j%2?0xd4c19e:0xe6d7b6)
  }
}

function esquinaPar({m,i,w,nivel,puerta,cierre,ventana,balcon,bajo,calle,detalle}){
  const principal=i===2
  bajo(3.203,0xada39a,M.marble)
  m.box(0,3.244,.169,w,.221,.371,0xddcdb3)
  if(principal){
    puerta(3.106,50,1.157)
    cierre(-1.124,3.928)
    calle(-3.473,3.744,'AV. VILCHES')
  }else if(i===1)cierre(0,3.358)
  else{
    cierre(-1.946,3.222)
    if(detalle)panel(m,2.9,nivel(2.9)+1.1,.063,1.26,.842,acero,M.shutter)
  }
  for(let j=0;j<2;j++){
    const y=3.546+j*3.012
    for(const s of [-1,1]){
      if(!principal && i===1 && s===1)continue
      const u=i===1?-.528:s*w*.214
      const galeria=principal && j===0 && s<0
      ventana(u,y+.134,galeria?2.611:1.763,2.017,17*j+54+s*8)
      balcon(u,y,galeria?3.558:1.954,galeria?1.056:.305,cal)
    }
  }
}

function ladrillo({m,w,h,i,low,detalle,nivel,ventana,balcon,puerta,cierre,cristal}){
  if(i===0){
    cierre(-1.977,2.813)
    cierre(2.166,2.764)
    for(let k=0;k<3;k++)for(const s of [-1,1])ventana(s*2.198,4.463+k*2.942,1.437,1.313,107+31*k+s)
    return
  }
  panel(m,0,low,.018,w,h-low,0xd69874,M.buffBrick,[0,0,w/2.72,(h-low)/2.72])
  panel(m,0,low,.031,w,.866-low,0xb6aaa0,M.granito)
  puerta(-3.204,46,1.037)
  const y=nivel(-1.052)
  cristal(-1.052,y+.15,2.497,2.439,2,forja)
  panel(m,-1.052,y+1.794,.108,2.544,.863,acero,M.shutter)
  cristal(2.192,nivel(2.192)+.187,2.773,2.498,4,0x40393a)
  if(detalle){
    panel(m,2.192,nivel(2.192)+.211,.107,2.787,2.419,forja,M.rail,[0,0,1.788,2.683])
    panel(m,-1.062,y+2.829,.063,4.406,.542,0xe3c7b0,M.plaster)
  }
  for(let k=0;k<3;k++)for(const s of [-1,1]){
    const y=3.963+2.952*k,u=2.036*s
    ventana(u,y+.09,1.489,2.023,33+k*32+s*7)
    balcon(u,y,1.787,.748)
  }
  m.box(-2.098,h+.346,.044,4.163,.698,.25,0xd69874,M.buffBrick)
}

function medianeras({m,i,w,h,nivel,puerta,ventana,balcon,bajo,cierre}){
  if(h<8){
    if(i===4){
      cierre(0,1.178)
      ventana(0,4.205,1.012,1.473,64)
    }else{
      puerta(.037,44,1.131)
      ventana(.069,3.366,1.645,1.954,80)
      balcon(.039,3.243,2.235,.486)
    }
    m.box(0,3.153,.179,w,.178,.447,cal)
  }else{
    bajo(2.798,0xd8d4cd,M.marble)
    puerta(1.401,42,1.227)
    cierre(-1.323,1.861)
    for(const s of [-1,1]){
      ventana(s*1.173,3.308,1.116,2.168,13+s)
      balcon(s*1.173,3.223,1.393,.273)
    }
    ventana(0,6.994,3.234,1.528,113)
  }
}

function galeria(m,x,y,w,h,n,detalle){
  const perfil=0xe6e1d6
  m.box(x,y+h/2,.196,w,h,.417,perfil,M.marble)
  panel(m,x,y+.107,.414,w-.182,h-.219,0x40525e,M.window)
  if(!detalle)return
  const p=Math.ceil(h/.947)
  for(let k=1;k<n;k++)panel(m,x+w*(k/n-.5),y+.08,.432,.062,h-.16,perfil,M.metal)
  for(let k=1;k<p;k++)panel(m,x,y+h*k/p,.438,w-.167,.051,perfil,M.metal)
  m.box(x,y-.025,.213,w+.218,.089,.51,perfil,M.marble)
}

function diherpro({m,i,w,h,detalle,cristal,nivel,puerta,cierre,ventana,calle,rotulo,bajo}){
  bajo(3.393,0xcdc0af,M.marble)
  const frente=i===0 || i===6
  if(frente){
    const s=i===0?1:-1
    galeria(m,-s*(w*.5-2.14),3.493,4.173,9.279,5,detalle)
    if(i===0){
      galeria(m,4.601,3.519,2.947,9.378,3,detalle)
      puerta(4.485,2,1.825,acero)
      rotulo(4.485,nivel(4.485)+3.014,2.538,.363,'EDIFICIO DIHERPRO',marfil,forja,.194)
      calle(-5.664,2.939,'CV. PZ. TOROS')
      cristal(-3.321,nivel(-3.321)+.118,4.872,2.572,4,acero)
      cristal(1.088,nivel(1.088)+.118,2.447,2.572,3,acero)
    }else{
      puerta(-3.906,29,1.584,acero)
      cristal(3.12,nivel(3.12)+.118,5.935,2.715,5)
      if(detalle)coolingShade(m,3.12,nivel(3.12)+3.186,.097,6.42,0x963735)
      cierre(-.979,2.624)
      calle(5.96,3.022,'C. ARQUEROS')
    }
    for(let k=0;k<3;k++){
      const y=4.518+2.945*k
      for(const u of [-.934,1.496])ventana(s*u,y,1.214,1.372,k*61+38)
      if(i===6)ventana(-4.476,y,1.417,1.372,k*47+11)
    }
  }else{
    if(i===1)galeria(m,-1.694,3.492,3.118,9.318,4,detalle)
    const n=Math.floor(w/3.55)
    for(let j=i===1?1:0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      if(j%2)cierre(u,2.885)
      else cristal(u,nivel(u)+.785,1.946,1.827)
      for(let k=0;k<3;k++)ventana(u,4.401+k*2.983,1.497,1.33,k*17+23*j)
    }
  }
  m.box(0,h-.107,.059,w,.173,.186,cal)
}

const azoteaMatilde=10.947
function santaMatilde({m,b,i,w,low,detalle,cristal,nivel,puerta,cierre,ventana,balcon,calle,rotulo,bajo}){
  // La crujía de poniente tiene una planta menos. El hueco acristalado
  // de la escalera marca el cambio de altura a media calle.
  const final=2.379,parte=.679,corte=w*(.5-parte),ladrillo=0xe2b58a
  const muro=(l,r,alto)=>{
    panel(m,(l+r)/2,3.987,.021,r-l,alto-4.061,ladrillo,M.buffBrick,[0,0,(r-l)/3.466,(alto-4.061)/3.247])
    m.box((l+r)/2,alto-.029,0,r-l,.111,.276,cal,M.plaster)
  }
  if(i===1){
    const p=contorno(b),{x,z,yaw}=frente(p,1)
    const local=([u,v])=>offset([0,0],u-x,v-z,-yaw)
    const fondo=local(along(p[0],p[3],parte))
    prism(m,[local(p[0]),[-w/2,0],[final,0],fondo],azoteaMatilde,b.height,ladrillo,M.buffBrick)
    muro(-w/2,final,b.height)
    muro(final,w/2,azoteaMatilde)
    if(detalle){
      for(const u of [2.614,5.291])m.post(u,azoteaMatilde,-3.14,2.419,.061,cal,M.metal)
      m.box(3.806,azoteaMatilde+2.422,-4.162,3.612,.133,2.732,cal,M.metal)
    }
  }else if(i===3){
    muro(-w/2,corte,azoteaMatilde)
    muro(corte,w/2,b.height)
  }else muro(-w/2,w/2,i===0?b.height:azoteaMatilde)
  bajo(3.986,0xd7b39d,M.plaster)
  if(i===1){
    const izq=1.417-w/2
    galeria(m,izq,4.115,2.351,9.74,2,detalle)
    galeria(m,6.364,4.115,2.167,6.677,2,detalle)
    for(const u of [-9.949,-6.381,-2.61,1.038,10.177,13.418]){
      for(let j=0;j<2;j++)ventana(u,5.083+j*3.037,1.241,1.392,Math.round((u+21)*5)+j*21)
    }
    for(let j=0;j<4;j++)ventana(-9.925+j*2.47,10.643,1.236,2.247,41*j+16)
    balcon(-6.224,10.579,10.183,.799,cal)
    if(detalle){
      m.box(-6.224,13.209,.646,10.323,.148,1.496,cal)
      for(const x of [-11.204,-6.224,-1.243])m.post(x,10.593,.661,2.609,.063,cal,M.metal)
      compressor(m,-11.151,4.384,.104)
      compressor(m,2.817,9.188,.099)
    }
    const l=2.541
    panel(m,l,low,.039,3.265,3.927-low,0x725547,M.granito)
    puerta(l,72,1.833)
    cierre(6.558,3.534,2.56,0xc0b8b2)
    for(const u of [-12.241,-8.029,-4.194,-.947]){
      const an=u> -2?2.926:3.415,y=nivel(u)
      cristal(u,y+.151,an,2.539,3)
      if(!detalle)continue
      for(const q of [-1,1])for(let j=0;j<2;j++){
        const x=u+q*.892,y0=y+1.12+j*.588
        panel(m,x,y0,.108,.744,.465,cal,M.plain)
        panel(m,x,y0+.096,.121,.634,.331,0x79a0b1,M.window)
        panel(m,x,y0+.039,.122,.681,.027,0xba5842)
      }
    }
    // El rótulo de la inmobiliaria sigue el frente hasta el chaflán.
    const rojo=0xb64730,oro=0xe2a648,negro=0x48362d
    for(let j=0;j<2;j++){
      const u=-10.706+j*7.444,y=nivel(-6.984)+3.042
      rotulo(u-2.104,y,3.217,.667,'YGABSA',rojo,negro,.419)
      rotulo(u+.837,y,2.641,.667,'INMOBILIARIA',negro,oro,.192)
      rotulo(u+2.92,y,1.526,.667,'72',oro,negro,.282)
    }
    const x=11.741,y=nivel(x)
    cristal(9.959,nivel(9.959)+.733,1.999,1.791)
    cristal(12.977,nivel(12.977)+.116,2.461,2.466)
    rotulo(x,y+3.018,6.303,.664,'CARNICERÍA SÁEZ',cal,0xab4434,.389)
    if(detalle)coolingShade(m,12.969,y+2.785,.083,2.721,0xbda991,.478)
  }else{
    const n=Math.floor(w/3.297)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      if(i===0 && j===n-1){
        galeria(m,w/2-1.153,4.115,2.278,9.74,2,detalle)
        continue
      }
      if(j%2===0)cierre(u,2.624)
      else cristal(u,nivel(u)+.826,1.448,1.831)
      const plantas=i===0 || (i===3 && u>corte+.71)?3:2
      for(let k=0;k<plantas;k++)ventana(u,5.008+k*3.011,1.267,1.317,k*53+j*11)
    }
    if(i===0)calle(w/2-1.126,3.253,'C. RESTOY')
  }
}

function heladeria(world,b){
  const {x,z,yaw}=frente(contorno(b),0)
  forecourt(world,[x,z,yaw],s=>{
    const {m,city,h,y,p,rect,prop}=s
    const acera=[[-5.175,-.082],[4.957,-.082],[5.452,4.978],[4.291,6.062],[-4.519,6.062],[-5.175,5.344]]
    paving(s,acera,0xdac6a9,M.tile,.092,3.234,[],.634)
    surface(s,acera,.092)
    for(const lado of [-1,1]){
      const u=lado*2.692,v=3.032
      if(city.net.surface(...p(u,v),1.432) || city.collision(...p(u,v),1.418))continue
      const cota=h(u,v)+.097,giro=Math.PI/2,c=lado<0?0xc2ce43:cal
      m.at(pose(u,cota,v,giro),()=>{
        table(m,c,0,1,c)
        if(lado>0)parasol(m,.792,0,0,1.365,2.881,cal)
      })
      rect(u,v,.867,2.029,1.053,giro)
      if(lado>0)prop(u,v+.792,.063,2.83)
      const seat=freeTable(city,p(u,v),y+cota,yaw+giro)
      if(lado<0)vistaBarrio(city,'Plaza de Toros',{key:'CafeJijona',seat,access:seat.cafe.stand,
        description:'Café en la terraza de Jijona',face:p(0,12.445),pitch:-.114,hour:11.456,
        aliases:['Heladería de Vilches','Terraza de Jijona']})
    }
  },7,106)
}

export function* callesToros(world){
  const {city}=world,f=fincasCentro(city)
  const esquina=edificio(f(210.68,-691.98),13.325,cal,[0,3],jijona)
  if(esquina){
    portal(esquina,33,3,-2.083)
    alta(city,esquina,0,2.563,7.503,'cafe','Heladería Cafetería Jijona','33',null,vilches)
    heladeria(world,esquina)
  }
  const vecino=edificio(f(214.02,-682.89),15.738,cal,[3],siempreBella)
  if(vecino){
    portal(vecino,31,3,-4.326)
    alta(city,vecino,3,3.169,6.273,'studio','Siempre Bella Nails','31',null,vilches)
  }
  const par=edificio(f(245.2,-701.64),9.962,0xeee1c5,[0,1,2],esquinaPar)
  portal(par,50,2,3.106)
  const alto=edificio(f(250.21,-694.65),13.487,0xe2ccb3,[0,2],ladrillo)
  portal(alto,46,2,-3.204)
  const bajo=edificio(f(253.57,-689.37),6.516,0xe9ddd5,[4,5],medianeras)
  portal(bajo,44,5,.037,alto)
  portal(edificio(f(252.65,-683.89),9.821,cal,[0],medianeras),42,0,1.401)
  const diher=edificio(f(188.47,-692.62),13.323,0xe9dacc,[0,1,2,3,6],diherpro,[6,.828])
  if(diher){
    portal(diher,29,6,-3.906)
    const u=frente(contorno(diher),0).w/2+4.485
    const puerta=alta(city,diher,0,u-.772,u+.772,'door','','2',null,'Circunvalación Plaza de Toros')
    if(puerta)puerta.aliases='Edificio Diherpro'
  }
  yield
  const matilde=edificio(f(143.01,-731.97),14.037,0xe3c7ac,[0,1,2,3],santaMatilde,null,azoteaMatilde)
  if(matilde){
    const puerta=portal(matilde,72,1,2.541)
    if(puerta)puerta.aliases='Edificio Santa Matilde'
    alta(city,matilde,1,1.039,15.872,'office','Ygabsa','72',null,restoy)
    alta(city,matilde,1,24.002,29.872,'fresh','Carnicería Sáez','72',null,restoy)
  }
  yield* casasDeLaPlaza(city,f,edificio,portal)
}

export function* edificiosVilches(city){
  yield* fachadasVilches(city,edificio,portal)
}
