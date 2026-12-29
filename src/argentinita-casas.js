import { edificio } from './edificio-calle.js'
import { contorno, frente } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const cal=0xfff9ee,arena=0xceb596,gris=0x475159,rojo=0xba2724,madera=0x8e482f

// En Concha Mar los pisos bajos llevan lamas oscuras. Los vuelos
// de la manzana del 82 tienen en cambio antepechos de color teja.
function galeria({m,detalle,cristal},x,y,w,concha,piso){
  cristal(x,y+.073,w-.537,2.214,3,gris)
  const c=concha?gris:madera
  m.box(x,y-.05,.56,w,.155,1.271,cal,M.marble)
  m.box(x,y+.5,1.095,w,.946,.162,c,concha?M.metal:M.iroko)
  for(const s of [-1,1])m.box(x+s*(w/2-.062),y+.454,.548,.123,.957,1.142,c,M.metal)
  if(!detalle)return
  for(let i=0;i<5;i++)m.box(x,y+.126+.178*i,1.19,w,.025,.048,concha?0x858889:0x663e2e,M.metal)
  m.box(x,y+1.086,1.121,w,.043,.08,gris,M.metal)
  for(const u of [-.47,0,.47])m.box(x+w*u,y+1.023,1.131,.031,.127,.046,gris,M.metal)
  if(concha && piso<2)for(let k=0;k<8;k++)
    m.box(x,y+1.192+k*.212,1.112,w-.034,.156,.118,0x676863,M.metal)
}

function viviendas(lado,concha){
  const {m,b,h,w,detalle,ventana}=lado
  if(w<2.356)return
  const base=b.minHeight||3.694,n=Math.max(1,Math.round((h-base-.736)/3.087))
  const alto=(h-base-.584)/n
  const largo=w>13
  const fajas=concha?[0]:[-.318,.318]
  if(largo)for(const frac of fajas){
    const u=w*frac
    panel(m,u,base,.032,5.119,h-base-.144,0x3f4548)
    for(const s of [-1,1]){
      m.box(u+s*2.628,(base+h)*.5,.614,.196,h-base,1.349,concha?arena:cal,M.plaster)
      if(!concha)panel(m,u+s*3.661,base,.038,1.687,h-base-.18,gris,M.metal)
    }
  }
  for(let k=0;k<n;k++){
    const y=base+k*alto
    if(largo)for(const frac of fajas)galeria(lado,w*frac,y,5.037,concha,k)
    const huecos=largo?concha?[-.371,-.211,.211,.371]:[-.083,.083]:
      w<6?[0]:[-.229,.229]
    for(const [j,frac] of huecos.entries())
      ventana(frac*w,y+.668,w<7?1.172:1.591,1.461,k*17+j*31+Math.floor(b.cx),concha?cal:gris)
    if(detalle && !concha && largo)for(const frac of fajas)
      m.box(w*frac+Math.sign(frac)*2.671,y+.014,.366,.397,.124,.932,cal,M.marble)
  }
  m.box(0,h-.151,.087,w,.328,.212,cal,M.marble)
  if(w<8.64)return
  m.box(0,h+.264,-.079,w,.534,.142,concha?arena:cal,M.plaster)
  if(detalle)for(const s of [-1,1]){
    m.box(s*w*.217,h+.375,-2.631,1.822,.817,.895,0xbec5c2,M.metal)
    panel(m,s*w*.217,h+.091,-2.178,1.538,.557,gris,M.rejilla)
  }
}

function concha(b,i,num){
  if(!b || b.facades?.size || contorno(b).length!==4)return
  edificio(b,25.371,arena,[0,1,2,3],lado=>{
    const {w,m,puerta,bajo,cierre,rotulo,calle}=lado
    bajo(3.711,0xc3ac93,M.marble)
    if(lado.i===i){
      puerta(w*(num===84?.224:.313),num,2.26,gris)
      rotulo(0,2.637,5.58,.553,num===84?'CONCHA MAR I':'CONCHA MAR II',gris,cal)
      calle(-w*.37,3.126,num===84?'ARGENTINITA':'A. FERRÁNDIZ')
      for(let j=0;j<4;j++)panel(m,(j-2.37)*w*.101,1.431,.079,w*.086,.635,gris,M.shutter)
    }else if(lado.i===2)cierre(0,3.843,2.666,gris)
    viviendas(lado,true)
  })
}

function pizzeria({m,w,nivel,detalle,cristal,rotulo,cierre,calle},x){
  const y=nivel(x),an=Math.min(w-1.715,9.341)
  panel(m,x,y-.146,.056,an,3.65,cal)
  cristal(x,y,1.819,2.592,2,rojo,.078)
  for(const s of [-1,1]){
    const u=x+s*(an+1.613)*.25
    cristal(u,y+.317,an/2-1.42,2.18,3,gris,.078)
    m.box(u,y+.847,.148,an/2-1.421,.129,.054,rojo,M.metal)
  }
  rotulo(x,y+3.038,an-.141,.781,'PIZZA LÓPEZ',cal,rojo,.561)
  if(detalle)for(const s of [-1,1]){
    m.box(x+s*(an/2-.053),y+1.641,.18,.129,3.593,.246,rojo,M.metal)
    if(s===1)m.box(x,y+3.482,.24,an+.116,.083,.46,rojo,M.metal)
  }
  if(x-an/2>-w/2+4)cierre((-w/2+x-an/2)/2,3.15,2.697,gris)
  calle(-w/2+1.315,y+3.1,'ARGENTINITA')
}

function ventas(lado,local){
  const {w,cristal,rotulo,nivel,b}=lado
  const locales=local?[{title:'La Pedanía',u:w*.243},{title:'Q Café',u:w*.729}]:b.facades?.get(1)||[]
  for(const [j,t] of locales.entries()){
    const x=(local?t.u:(t.l+t.r)/2)-w/2,y=nivel(x)
    const an=local?w*.449:t.r-t.l-.269
    cristal(x,y-.073,an,2.628,5,cal)
    const c=[0x235996,0x6a3726,0x30463d][j]||gris
    rotulo(x,y+2.982,an+.112,.748,t.title.toUpperCase(),c,cal)
  }
}

function bloque(b,caras,pie){
  if(!b)return
  edificio(b,b.height,cal,caras,lado=>{
    if(!b.minHeight){
      lado.bajo(3.699,0xddd4c7,M.ashlar)
      pie?.(lado)
    }
    // Los locales de Marsillach comparten volumen con seis plantas de
    // viviendas. El ático retranqueado ocupa otra parcela del extracto.
    if(b.height>5.3)viviendas(lado,false)
  })
}

// Conservar la puerta del buscador, la pared y el número incluso
// en el plano aproximado, donde la misma manzana ocupa menos espacio.
export function* casasArgentinita(city){
  const f=fincasCentro(city),real=!!city.survey
  if(real){
    concha(f(1824.905,999.3),3,84)
    concha(f(1861.31,994.05),1,21)
    yield
    bloque(f(1839.8,1076.6),[0,3,13],l=>{
      if(l.i===13)l.puerta(0,82,2.601)
    })
    bloque(f(1870.9,1036.4),[6,8,10,14,17,20,23,25])
    const tiendas=f(1848.785,1107.14)
    if(tiendas?.facades?.get(1)?.length===3)bloque(tiendas,[0,1,2,3],l=>{
      if(l.i===1)ventas(l,false)
    })
    bloque(f(1849.51,1109.79),[4,5,10,11])
  }else{
    concha(f(1871.768,1083.002),3,84)
    concha(f(1889.872,1087.672),3,21)
    bloque(f(1905.7,1110.022),[1,2,3],l=>{
      if(l.i===3)ventas(l,true)
    })
    bloque(f(1908.385,1089.157),[1,3],l=>{if(l.i===3)l.puerta(0,82)})
  }
  yield
  const b=real?f(1835.1,1038.9):f(1887.508,1106.037),i=real?15:3
  if(!b)return
  const t=b.facades?.get(i)?.find(t=>t.title==='Pizza López')
  if(real && !t)return
  const {x,z,yaw,w}=frente(contorno(b),i)
  const u=t?t.u-w/2:0
  bloque(b,real?[0,5,14,i]:[0,1,i],lado=>{
    if(lado.i===i)pizzeria(lado,u)
  })
  return {pared:offset([x,z],u,0,yaw),yaw,local:t}
}
