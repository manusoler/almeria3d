import { balconera } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { acceso } from './portadas.js'

const marfil=0xffefce,cal=0xfff9ea,ocre=0xe5cc9d,metal=0x342f2b,castaño=0x795141,vidrio=0x566268
const azul=0x1e2c47,oro=0xe4c074
const galeria={x:9.655,w:4.768,d:1.123}

function mirador(m,y,h,detalle,{x,w,d}=galeria){
  const alto=h-.417
  m.box(x,y+alto/2,d/2,w,alto,d,marfil,M.plaster)
  m.box(x,y+alto-.062,d/2,w+.137,.142,d+.132,ocre,M.marble)
  const frente=(a,z,n)=>{
    const b=y+.99,t=alto-1.304
    paño(m,0,b+t/2,z,a,t,castaño,M.brick,[0,0,a/3,t/3])
    for(let i=0;i<n;i++){
      const u=a*((i+.5)/n-.5),w=a/n-.173
      paño(m,u,b+t/2,z+.025,w,t,cal,M.metal)
      paño(m,u,b+t/2,z+.042,w-.148,t-.167,vidrio,M.window)
      if(!detalle)continue
      const l=t*(n===1?.472:i===0?.572:i===1?.405:.363)
      paño(m,u,b+t*.5,z+.073,.054,t,cal,M.metal)
      paño(m,u,b+t-l/2,z+.099,w-.083,l,0xddcdb3,M.shutter,[0,0,w,l])
      m.box(u,b,z+.075,w+.024,.07,.159,cal,M.marble)
    }
  }
  m.at(pose(x,0,0),()=>frente(w,d+.018,3))
  for(const s of [-1,1]){
    m.at(pose(x+s*w/2,0,d/2,-s*Math.PI/2),()=>frente(d,.014,1))
    if(detalle)m.box(x+s*(w/2-.157),y-.107,.247,.165,.26,.517,castaño,M.metal)
  }
}

function balcon(m,l,r,y,detalle){
  const x=(l+r)/2,w=r-l,d=.807
  m.box(x,y+.284,.312,w,.653,d,marfil,M.plaster)
  m.box(x,y-.054,.346,w+.117,.173,d+.087,ocre,M.marble)
  m.box(x,y+.636,.349,w+.071,.08,d+.067,cal,M.marble)
  for(const h of [.771,.946])m.box(x,y+h,d-.076,w,.054,.051,metal,M.metal)
  if(!detalle)return
  const n=Math.ceil(w/1.351)
  for(let k=0;k<=n;k++)m.box(l+(r-l)*k/n,y+.811,d-.076,.041,.294,.046,metal,M.metal)
  for(const v of [l,r])m.box(v,y+.938,.319,.044,.055,d,metal,M.metal)
}

function moda(m,t,w,h,detalle){
  const d=(w-2.69)/2,u=(w-d)/2
  paño(m,0,h*.5-.233,.028,w,h+.454,0xf6f1e7,M.marble)
  const hueco=Math.min(3.256,h-.863)
  for(const s of [-1,1]){
    const x=u*s
    paño(m,x,hueco/2,.055,d-.447,hueco,azul,M.metal)
    paño(m,x,hueco/2+.033,.076,d-.665,hueco-.223,cal,M.showcase,[.135,.002,.845,.249])
    paño(m,s*.652,hueco/2,.074,1.261,hueco,0x354858,M.glass)
    m.box(x,hueco-.047,.146,d,.197,.31,cal,M.marble)
    if(!detalle)continue
    for(const j of [-1,1])m.box(x+j*d/6,hueco/2,.116,.044,hueco,.096,azul,M.metal)
    m.box(s*.231,1.077,.177,.042,.608,.046,oro,M.chrome)
    m.box(x,.153,.143,d-.513,.197,.234,0x908679,M.marble)
    m.box(s*1.436,hueco*.5,.146,.11,hueco,.262,azul,M.metal)
    for(let k=-1;k<=1;k++)m.box(x+k*d/4,hueco-.187,.227,.162,.126,.118,0xffddaa,M.lamp)
  }
  const y=hueco+.434
  m.box(0,y,.145,5.654,.813,.226,azul,M.metal)
  letters(m,'SPAGNOLO',[0,y,.279],[1,0],4.201,.726,cal,null,M.backlit)
  paño(m,0,y-.326,.274,1.995,.025,oro)
  return true
}

const plantaAlta=4.497

function alzado({m,w,y,top,detalle,cota}){
  const nivel=top-plantaAlta
  paño(m,0,(y+top)/2,0,w,top-y,marfil,M.plaster)
  const h=top-nivel
  for(const c of [nivel-.127,top-.572,top-.384,top-.109])
    m.box(0,c,.113,w+.064,.115,.318,c===top-.384?ocre:marfil,M.marble)
  for(let j=0;j<6;j++){
    const x=-11.437+j*3.192
    balconera(m,x,nivel+.098,1.45,h*.693,cal,detalle,true)
    paño(m,x,nivel+h*.365,.237,1.427,h*.676,0xf4e8d1,M.shutter,[0,0,.924,h*.72])
  }
  balcon(m,-12.941,-4.273,nivel,detalle)
  balcon(m,-3.284,5.742,nivel,detalle)
  mirador(m,nivel,h,detalle)
  acceso(m,5.912,cota(5.912)+.061,.026,.841,2.486,cal,detalle,0x342622)
  // El bajo que linda con la confitería tiene dos respiraderos y una
  // puerta de vidrio independiente, justo bajo el mirador encajonado.
  const x=10.194,b=cota(x),alto=nivel-b-1.071
  paño(m,x,b+alto/2,.039,4.889,alto+.282,cal,M.marble)
  paño(m,x,b+alto/2,.073,4.637,alto,0x91acae,M.services,[.175,.76,.723,.994])
  paño(m,x+.632,b+alto/2,.099,1.117,alto,0x30414d,M.glass)
  for(const s of [-1,1]){
    m.box(x+.621+s*.527,b+alto/2,.117,.063,alto,.142,cal,M.metal)
    paño(m,x+.564*s,nivel-.592,.048,.43,.478,0x696059,M.shutter)
  }
  // Entre los dos arcos del café y la tienda se conserva la portada.
  acceso(m,9.108-w/2,cota(9.108-w/2)+.034,.029,.584,2.983,cal,detalle,0x2a2929)
  if(!detalle)return
  for(let i=0;i<4;i++)m.tube([7.391,nivel-.184-i*.047,.12],[w/2,nivel-.196-i*.047,.119],.021,.021,metal,M.metal,4)
  m.box(7.069,cota(7.069)+1.56,.116,.232,.439,.159,0x948a7a,M.metal)
}

export function vueltaChamberi({m,w,y,top,detalle}){
  const nivel=top-plantaAlta
  paño(m,0,(y+top)*.5,0,w,top-y,marfil)
  for(const c of [nivel-.127,top-.572,top-.384,top-.109])
    m.box(0,c,.113,w+.064,.115,.318,c===top-.384?ocre:marfil,M.marble)
  for(const x of [-3.489,2.831]){
    balconera(m,x,nivel+.098,1.359,(top-nivel)*.693,cal,detalle,true)
    paño(m,x,nivel+(top-nivel)*.424,.237,1.329,(top-nivel)*.543,0xf4e8d1,M.shutter,[0,0,.924,2.952])
  }
  balcon(m,-w/2+.148,w/2-.276,nivel,detalle)
  mirador(m,nivel,top-nivel,detalle,{x:-.732,w:3.781,d:1.074})
}

export function reyes25(city,finca){
  const b=finca(151.64,166.78)
  if(!b || b.facades?.size || contorno(b).length!==5)return
  const {x,z,w,yaw}=frente(contorno(b),0)
  if(Math.abs(w-26.08)>.16 || !alta(city,b,0,9.964,17.355,'fashion','Spagnolo','25',moda))return
  b.frentesCentro=[alzado]
  // Los dos frentes del café comparten cornisa. El centro de la
  // parcela cae más de metro y medio por encima de esta esquina.
  b.height=9.194+city.land.base(...contorno(b)[0])-city.land.base(b.cx,b.cz)
  b.levels=2
  // Un tirante de verano debe terminar en el mirador si lo atraviesa.
  const p=(s,d)=>offset([x,z],galeria.x+s*galeria.w/2,d,yaw)
  b.miradorReyes=[p(-1,0),p(-1,galeria.d),p(1,galeria.d),p(1,0)]
}
