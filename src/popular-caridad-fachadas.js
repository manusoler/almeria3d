import { flatRoof } from './azoteas.js'
import { planter } from './balcones.js'
import { letters } from './lettering.js'
import { area } from './math.js'
import { M, tint } from './mesh.js'
import { paredes } from './poniente-fachadas.js'
import { cuarterones, recercado } from './popular-marcos.js'
import { diamondRail, panel, windowFrame } from './viviendas.js'

// Casas de puerta y ventana del paseo. La fábrica de la planta baja
// persiste bajo recrecidos distintos, con la cornisa pintada a juego.
const almagre=0xa23d33,ocre=0xc48e31,piedra=0xe0ceab,azul=0x477792
const colores=[piedra,ocre,ocre,0xd5c4a4,almagre,almagre,azul,piedra,ocre,
  ocre,almagre,almagre,0x59877c,piedra,azul,azul,almagre]
const cal=[0xfffdf0,0xfff7e4,0xfff8ec,0xf5ebd9,0xfffdf6,0xf8f2e8]
const hojas=[0x72412c,0x69402d,0x77523f,0x50342b,0x2d594d]

function cornisa(m,w,base,c,detalle){
  if(!detalle){
    panel(m,0,base,.073,w,.284,c)
    return
  }
  m.box(0,base+.126,.062,w,.256,.139,c,M.plaster)
  m.box(0,base+.049,.088,w,.047,.193,tint(c,.87),M.plaster)
  m.box(0,base+.234,.12,w,.058,.259,tint(c,1.08),M.plaster)
  m.box(0,base+.299,.146,w,.078,.304,c,M.plaster)
  m.box(0,base+.352,.155,w,.036,.319,0xe6d6ba,M.marble)
}

function reja(m,x,y,luz,h,i,detalle){
  const c=i%4===0?0xe5ddd1:0x403e38
  panel(m,x,y,.022,luz,h+.215,0x383731,M.iroko)
  if(!detalle)return
  const tono=i%3?0xf9eed7:hojas[i%hojas.length]
  panel(m,x,y+.05,.032,luz-.096,h-.064,0x45535b,M.window)
  panel(m,x,y,.044,.058,h+.124,tono,M.iroko)
  for(let k=1;k<=3;k++)panel(m,x,y+h*k/4,.053,luz,.031,tono,M.iroko)
  const cortina=[.37,.81,.064,.186,.071,.04][i%6]*h
  panel(m,x,y+h-cortina,.077,luz-.027,cortina,0xd8c6a9,M.shutter,[0,0,luz,cortina])
  panel(m,x,y+h-cortina-.017,.083,luz,.035,0x9f896e,M.metal)
  panel(m,x,y,.161,luz+.064,h+.042,c,M.rail,[0,0,luz*1.17,1])
  if(i%3===0)diamondRail(m,x,y+.23,.167,luz+.047,h-.38,c)
  else for(const j of [.12,.51,.89])panel(m,x,y+j*h,.169,luz+.066,.029,c,M.metal)
  m.box(x,y-.055,.117,luz+.289,.111,.276,0xe9dbc6,M.marble)
}

function plantaBaja(m,w,y,i,color,detalle){
  const taller=i===3
  const marco=taller?.214:.178,luz=taller?2.505:Math.min(w*.285,1.042)
  const puerta=-w*.235,h=2.478
  panel(m,0,y-.237,.016,w,.727,0xd6c6b3,M.marble,[0,0,w/2,.653])
  recercado(m,puerta,y,luz,h,marco,color,detalle,true)
  cuarterones(m,puerta,y,luz,h,hojas[i%hojas.length],detalle,true)
  const n=taller?2:1,ancho=Math.min(w*.284,1.06)
  for(let j=0;j<n;j++){
    const x=w*(.236+(j-(n-1)*.5)*.242)
    recercado(m,x,y+.793,ancho,h-.793,marco,color,detalle,true)
    reja(m,x,y+.793,ancho,h-.793,i+j,detalle)
  }
  if(!detalle)return
  m.box(puerta,y+.04,.139,luz+.209,.08,.278,0xe3d9c8,M.marble)
  letters(m,'MPA',[puerta,y+2.903,.222],[1,0],.204,.112,tint(color,.55))
  const x=taller?-.279:0
  panel(m,x,y+1.944,.03,.214,.153,0x32516c,M.porcelain)
  letters(m,String(73+2*i),[x,y+2.026,.041],[1,0],.179,.122,0xfff8e9)
}

function recrecido(m,w,y,h,i,c,detalle,peto){
  // En las huellas de una planta el desnivel deja un peto alto a la
  // calle. El respiradero y la albardilla rematan esa cara del terrado.
  if(peto){
    const n=w>4?5:3
    const hueco=Math.min(.715,h*.263),ancho=w*.193
    const base=y+(h-hueco)*.5
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      panel(m,x,base-.073,.013,ancho+.146,hueco+.146,0xe2d6c3,M.plaster)
      panel(m,x,base,.022,ancho,hueco,0x585348,M.shutter)
      if(detalle)panel(m,x,base,.029,ancho,hueco,c,M.briseSoleil,[0,0,ancho*.731,hueco])
    }
    if(detalle)m.box(0,base-.078,.048,w,.106,.144,c,M.plaster)
    return
  }
  const n=w>5?3:2,span=w/n,vidrio=Math.min(1.116,span*.618)
  const balcon=i%3!==1,base=y+(balcon?.207:.793)
  const alto=Math.min(balcon?2.079:1.482,y+h-base-.35)
  for(let j=0;j<n;j++){
    const x=span*(j-(n-1)/2)
    if(detalle)windowFrame(m,x,base,.03,vidrio,alto,i*127+j*64,true,0xebe4da)
    else panel(m,x,base,.023,vidrio,alto,0x486571,M.window)
  }
  if(!detalle || !balcon)return
  const col=i%2?0x514f48:0xe4ddca
  m.box(0,base-.089,.283,w-.164,.164,.59,c,M.plaster)
  diamondRail(m,0,base,.538,w-.24,.944,col)
  for(const s of [-1,1]){
    const x=s*(w*.5-.124)
    m.quad([x,base,.04],[x,base,.545],[x,base+.94,.545],[x,base+.94,.04],col,M.rail)
    m.box(x,base+.923,.294,.041,.046,.544,col,M.metal)
    m.box(x,base+.46,.536,.053,.97,.053,col,M.metal)
  }
  if(i%2)planter(m,w*.176,base,.424,.84,i)
}

export function fachadaCaridad(m,b,city,detalle,casa){
  const {i,cota,frente}=casa
  const arriba=city.land.base(b.cx,b.cz)+b.height,pintura=cal[i%cal.length],color=colores[i]
  paredes(m,city,b,arriba,pintura,({x,z,y,w})=>{
    if(Math.hypot(x-frente[0],z-frente[1])>.05)return
    const piso=cota-y,alto=arriba-cota
    plantaBaja(m,w,piso,i,color,detalle)
    cornisa(m,w,piso+3.517,color,detalle)
    const plantas=alto>8.493?2:1,h=(alto-3.902)/plantas
    for(let n=0;n<plantas;n++)recrecido(m,w,piso+3.902+n*h,h,i+3*n,pintura,detalle,plantas===1 && h<2.77)
    if(detalle)m.box(0,arriba-y-.117,.073,w,.137,.161,0xe4d8c5,M.plaster)
  })
  const exterior=area(b.points)>0?b.points.slice().reverse():b.points
  flatRoof(m,b,city,[exterior],arriba,0xe2c8a9,pintura,false,detalle)
  return true
}
