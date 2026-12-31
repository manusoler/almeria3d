import { escaparates } from './escaparates-centro.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { galeriaClara, piedra } from './miradores-rambla.js'
import { ventana } from './ventanas.js'
import { aranda, puerta59 } from './tiendas-granada.js'

const cal=0xfff0d7,arena=0xefdabb,nogal=0x574033
const hierro=0x3c393c,plomo=0x70685e,piedraClara=0xccb59b

function tiendas({m,w,nivel,cota,filas,semilla,detalle}){
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
}

function bajos(o,n,rotulo){
  const {m,w,nivel,cota,detalle}=o
  const d=w/n,ancho=Math.min(1.861,d*.701)
  for(let i=0;i<n;i++){
    const x=(i+.5)*d-w/2,y=cota(x),h=nivel-y-.641
    const a=ancho*.5
    paño(m,x,y+h*.47,.068,ancho,h*1.065,plomo,M.shutter)
    for(const s of [-1,1])m.box(x+s*(a+.093),y+.45*h,.092,.183,h*1.151,.133,piedraClara,M.marble)
    m.box(x,y+h+.051,.099,ancho+.373,.154,.144,arena,M.marble)
    if(detalle)m.box(x,y+h+.161,.139,ancho+.445,.071,.213,cal,M.marble)
  }
  if(!rotulo)return
  // Recuerdo de la primera horchatería. Mantener las persianas de
  // los vanos actuales y separar la placa del cartel de un local abierto.
  const y=cota(0)+1.941
  m.box(0,y,.131,.932,.993,.119,cal,M.porcelain)
  paño(m,0,y,.212,.866,.926,0x184062,M.porcelain)
  letters(m,'LA FLOR',[0,y+.102,.228],[1,0],.783,.191,cal)
  letters(m,'DE VALENCIA',[0,y-.078,.228],[1,0],.813,.153,cal)
  letters(m,'1965',[0,y-.298,.228],[1,0],.464,.196,cal)
  if(detalle){
    for(let i=0;i<6;i++)m.ellipsoid(.074*Math.sin(i*Math.PI/3),y+.321+.063*Math.cos(i*Math.PI/3),
      .221,.038,.038,.023,cal,M.porcelain,6,3)
    m.ellipsoid(0,y+.319,.244,.04,.04,.017,0xf5b54f,M.porcelain,6,3)
  }
}

export function flor(o){
  muro(o,0xe6ded0,cal,piedraClara)
  if(!o.b.minHeight)bajos(o,8,true)
  else balcones(o,8,1,{ancho:1.482,marco:cal,curvo:true,tallado:true,persiana:0xb8ae96})
}

export function rosa(o){
  muro(o,0xd78d7a,0xe4c3a9)
  if(!o.b.minHeight)bajos(o,3)
  else balcones(o,3,1,{ancho:1.574,marco:arena,tallado:true,corrido:true})
}

export function casaAntigua(n,color,numeroCasa,marco=arena){
  return o=>{
    const {m,w,cota,detalle,filas,nivel}=o
    muro(o,color,marco,numeroCasa===59?0xa36954:0)
    if(numeroCasa===59)puerta59(o)
    else if(filas?.length)tiendas(o)
    else{
      const d=w/n
      for(let j=0;j<n;j++){
        const x=(j+.5)*d-w/2,y=cota(x)
        porton(m,x,y,Math.min(1.744,d*.584),nivel-y-.517,detalle,nogal,j!==0)
      }
      if(detalle && n>1)numero(m,d-w*.5,cota(0)+2.12,String(numeroCasa))
    }
    balcones(o,n,1,{marco,ancho:1.414,curvo:numeroCasa===57 || numeroCasa===48,
      tallado:true,corrido:numeroCasa===57,bronce:numeroCasa===40,persiana:numeroCasa===59?0x97a38b:0xc2b393})
  }
}

export function electrica(o){
  muro(o,0xbc6c5a,arena)
  balcones(o,2,2,{ancho:1.318,marco:arena,tallado:true,persiana:nogal})
}

export function luces(o){
  const {m,w,cota,nivel,top,detalle}=o
  muro(o,0xc3ac98,0xd0b8a9)
  const x=w*.101,y=cota(x)
  m.at(pose(x,y,0),()=>aranda(m,{},w*.739,nivel-y-.142,detalle))
  const u=w*-.381
  porton(m,u,cota(u),1.032,nivel-cota(u)-.542,detalle,hierro,true)
  paño(m,u,cota(u)+1.307,.181,.638,.993,0xb03039,M.metal)
  if(detalle){
    paño(m,u,cota(u)+1.531,.199,.522,.072,hierro,M.metal)
    numero(m,u+.738,cota(u)+2.13,'44')
  }
  for(const s of [-1,1]){
    ventana(m,w*.213*s,nivel+(top-nivel)*.51,.059,w*.216,(top-nivel)*.591,arena,hierro,detalle,2)
    if(detalle)paño(m,w*.213*s,nivel+(top-nivel)*.618,.157,w*.201,(top-nivel)*.314,plomo,M.shutter)
  }
}

export function torre(clara){
  return o=>{
    const {m,w,y,nivel,plantas}=o
    paño(m,0,(nivel+y)*.5,0,w,nivel-y,0xb69983,M.marble,[0,0,w/3,(nivel-y)/3])
    tiendas(o)
    const alto={...o,plantas:Math.max(1,plantas-1)}
    if(clara)galeriaClara(alto)
    else piedra(alto)
  }
}
