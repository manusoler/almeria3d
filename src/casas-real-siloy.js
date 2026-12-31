import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xfff8ea,arena=0xefd6ad,miel=0xc89859,roble=0x754332,gris=0xa79c96
const zinc=0x474948,hierro=0x393336,azul=0x234d81,verde=0x154440

function rejas(o){
  const {m,w,nivel,cota,detalle,i}=o
  const sur=i===14,n=sur?3:5
  muro(o,sur?cal:0xd9bfa5,sur?arena:cal,0xc3ac99)
  balcones(o,n,1,{ancho:sur?1.27:1.518,marco:cal,salida:.364,persiana:sur?roble:0x95816d,curvo:true})
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n,y=cota(x),puerta=j===(sur?0:2)
    if(puerta){
      porton(m,x,y,1.687,nivel-y-.4,detalle,roble)
      if(!sur)numero(m,x+1.092,y+2.251,'44')
      continue
    }
    const h=nivel-y-1.305
    paño(m,x,y+.694+h/2,.033,1.532,h+.297,cal,M.marble)
    paño(m,x,y+.694+h/2,.051,1.32,h,gris,M.shutter,[0,0,.953,h*.847])
    paño(m,x,y+.694+h/2,.178,1.356,h+.23,hierro,M.rail,[0,0,1.578,h*.849])
    if(detalle)for(const u of [-.681,.681])m.box(x+u,y+.694+h/2,.113,.053,h+.23,.173,zinc,M.metal)
  }
}

function torre(o){
  const {m,w,y,top,detalle}=o
  paño(m,0,(y+top)/2,0,w,top-y,0xe3ceab)
  const piso=(top-y-.246)/7
  for(let j=0;j<7;j++){
    const base=y+j*piso
    for(const s of [-1,0,1]){
      const x=s*w/3
      balconera(m,x,base+.651,w/3-.469,piso-.987,cal,detalle,!!((j+s)%3))
      if(detalle)m.box(x-w/6+.061,base+piso/2,.211,.107,piso,.442,cal,M.marble)
    }
    vuelo(m,0,base,w-.246,.382,cal,detalle)
  }
}

function bajo(o){
  const {m,w,nivel,cota,detalle}=o
  muro(o,arena,cal,0xc6b09b)
  porton(m,.137,cota(.137),1.793,2.732,detalle,zinc,true)
  for(const s of [-1,1]){
    const x=w*.311*s,y=cota(x)
    paño(m,x,(y+nivel)/2,.049,3.126,nivel-y-.197,s<0?0x9ca5a3:0x746e6b,M.shutter,[0,0,2.476,2])
    if(detalle && s<0)m.box(x,y+.314,.068,3.126,.153,.045,0x45736f,M.metal)
  }
}

// La fachada del aparcamiento tiene una barrera y una parte que
// conserva balcones de forja. El vano en sombra no es un acceso al mapa.
function garaje(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xdec7b6,cal,0xdac7ac)
  const x=-3.878,y=cota(x),h=Math.min(3.125,nivel-y-.309)
  paño(m,x,y+h/2,.041,8.589,h+.395,0x19171c,M.metal)
  paño(m,x,y+h-.214,.062,8.39,.518,zinc,M.shutter,[0,0,5.424,.449])
  for(const u of [x-2.026,x+2.026]){
    const d=cota(u)
    m.box(u,d+h-.541,.086,1.885,.045,.112,cal,M.lamp)
    m.box(u-1.805,d+.523,.109,.343,1.046,.229,0x35527c,M.metal)
    m.box(u,d+.882,.196,3.432,.139,.063,cal,M.paint)
    if(detalle)for(let k=-2;k<=2;k++)m.box(u+.668*k,d+.882,.232,.312,.138,.016,0xe04136,M.paint)
  }
  paño(m,x,y+h+.645,.045,1.767,1.173,azul,M.metal)
  letrero(m,'P',x-.435,y+h+.645,.058,.561,.891,cal)
  letrero(m,'REAL',x+.37,y+h+.842,.059,.863,.246)
  letrero(m,'53-55',x+.37,y+h+.508,.059,.854,.208)
  for(const s of [-1,1]){
    const u=x+s*2.813
    for(let k=0;k<2;k++){
      const pie=nivel+.557+(top-nivel)*k*.5
      balconera(m,u,pie,1.435,(top-nivel)*.5-.866,cal,detalle,true)
    }
  }
  const b=4.376
  paño(m,b,nivel+(top-nivel)*.313,.024,7.955,(top-nivel)*.625,0xea9b90)
  for(const s of [-1,0,1]){
    const u=b+s*2.295
    balconera(m,u,nivel+.217,1.16,2.135,cal,detalle,false)
    if(!s)porton(m,u,cota(u),2.073,nivel-cota(u)-.282,detalle,roble)
    else porton(m,u,cota(u)+.54,1.446,nivel-cota(u)-.84,detalle,zinc,true)
  }
  vuelo(m,b,nivel+.085,7.396,.386,arena,detalle)
}

function piedra(o){
  const {m,cota,w,nivel,top,detalle}=o
  muro(o,0xd4c19e,arena,0xb7ae9b)
  const n=w>12?4:3
  for(let k=0;k<n;k++){
    const x=(k-(n-1)*.5)*w/n,y=cota(x)
    porton(m,x,y,w/n-.916,nivel-y-.284,detalle,k===1?roble:zinc,k!==1)
    const h=(top-nivel-.321)/2
    for(let j=0;j<2;j++){
      const v=nivel+h*j+.48
      balconera(m,x,v,w/n-.852,h-.846,gris,detalle,!!j)
    }
  }
}

function cuarentaYTres(o){
  const {m,w,cota,nivel,detalle}=o
  muro(o,0xf5dfb9,cal,0xdbbc8e)
  balcones(o,5,1,{ancho:1.55,marco:cal,salida:.334,persiana:0,curvo:true,tallado:true})
  for(const s of [-2,-1,0,1,2]){
    const x=s*w/5,y=cota(x),base=s?.44:0
    porton(m,x,y+base,s?1.614:2.144,nivel-y-base-.37,detalle,s?zinc:roble,!!s)
  }
  numero(m,1.399,cota(1.399)+1.922,'43')
}

function bloque(o){
  const {m,w,nivel,top,cota,detalle}=o
  muro(o,0xcc7850,cal,0xa3705b)
  const piso=(top-nivel-.311)/4
  for(let j=0;j<4;j++){
    const y=nivel+piso*j
    for(const s of [-1,0,1]){
      const x=w*.336*s,ancho=s?3.311:2.23
      balconera(m,x,y+.756,ancho,piso-1.024,gris,detalle,(j+s)%3!==0)
      if(s)vuelo(m,x,y+.12,ancho+.189,.517,arena,detalle)
    }
  }
  const x=.554,y=cota(x)
  porton(m,x,y,1.358,nivel-y-.31,detalle,hierro,true)
  numero(m,x+.923,y+2.251,'41')
  paño(m,4.223,(nivel+y)*.5,.045,2.833,nivel-y-.32,0x927c6a,M.shutter,[0,0,1.855,2.48])
}

function bosque(m,t,w,h,detalle){
  const alto=h-.714
  paño(m,0,h*.5-.158,.042,w,h+.332,verde,M.metal)
  vitrina(m,-1.053,.068,3.257,alto-.128,detalle,roble,M.showcase,3,.429)
  vitrina(m,1.734,.068,1.834,alto-.128,detalle,roble,M.showcase,3,.825,true)
  paño(m,0,alto+.359,.077,w-.126,.567,0x16352b,M.iroko)
  letrero(m,'EL BOSQUE ENCANTADO',0,alto+.348,.114,w-1.219,.372,0xffdb9c)
  farolDePub(m,t,detalle)
  if(detalle)for(const s of [-1,1]){
    const x=(w/2-.133)*s
    m.box(x,alto*.5,.087,.193,alto+.068,.117,roble,M.iroko)
    for(let i=0;i<5;i++){
      const a=x-i*s*.361,b=(alto+.001)-(i%2?.054:0)
      m.tube([a,b,.187],[a-.347*s,b+.115,.213],.024,.018,miel,M.paint,5)
      m.ellipsoid(a-.238*s,b-.049,.177,.167,.102,.069,i%2?0x659952:0x426245,M.plain,6,3)
      m.post(a,b-.123,.221,.103,.057,0xffd791,M.lamp,6)
    }
  }
  return true
}

function luque(o){
  const {m,w,cota,nivel,detalle,i}=o
  const impar=i===2
  muro(o,impar?0xe2a079:0xeadaad,cal)
  balcones(o,impar?3:2,impar?2:1,{marco:cal,corrido:true,persiana:impar?0x9a6e53:0x548665,salida:.393})
  for(const s of [-1,1]){
    const x=w*s*.227,y=cota(x)
    porton(m,x,y,w*.395,Math.min(3.127,nivel-y-.222),detalle,impar?0xac7963:0x466653,true)
  }
}

function siloy(o){
  const {m,w,cota,nivel,top,detalle,i}=o
  const n=i?4:3
  muro(o,0xead8b1,arena,0xc0ad9a)
  for(let k=0;k<n;k++){
    const x=(k-(n-1)/2)*w/n,y=cota(x)
    for(let j=0;j<2;j++){
      const p=nivel+(top-nivel)*j*.5
      balconera(m,x,p+.769,1.342,1.397,cal,detalle,(k+j)%2===0)
      if(j && k===n-1 || !j && !k)vuelo(m,x,p+.316,2.465,.413,cal,detalle)
    }
    if(i && k===2)porton(m,x,y,1.428,2.481,detalle,roble)
    else paño(m,x,(nivel+y)*.5,.047,2.548,nivel-y-.481,0xa89b8c,M.shutter,[0,0,2.382,2.127])
  }
}

export function* casasRealSiloy(city){
  const f=fachadasEduardo(city)
  f(-150.84,189.995,14,9.137,rejas)
  f(-113.95,189.39,0,9.246,bajo)
  f(-113.92,189.31,23,9.144,torre)
  f(-119.73,176.09,0,17.03,garaje)
  f(-126.6,162.52,0,15.46,piedra)
  f(-152.165,159.405,3,17.65,rejas)
  yield
  f(-124.375,137.56,0,8.737,piedra)
  f(-125.645,124.65,0,16.635,cuarentaYTres)
  const b=f(-120.955,118.125,0,11.986,bloque)
  f(-123.685,98.76,2,8.537,luque)
  f(-123.685,98.76,3,6.115,luque)
  yield
  f(-107.98,80.225,0,8.815,siloy)
  f(-107.98,80.225,1,12.176,siloy)
  if(!b || b.facades?.has(0))return
  const t=alta(city,b,0,.079,5.697,'food','El Bosque Encantado','41',bosque,'Calle Real')
  if(!t)return
  t.nombres=['Cafetería El Bosque Encantado','Bosque Encantado']
  luzDePub(city,t,2.373,4.055,.349)
  return t
}
