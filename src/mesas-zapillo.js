import { platosTosta } from './cherigan.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { walkLevel } from './suelo.js'
import { freeTable } from './terraza.js'

const rojo=0xbd1b29,carbón=0x302a2b,marfil=0xffecd4

function mesa({city,p,m,y,a,rect},u,v,h,giro,c,color,pedido){
  m.at(pose(u,h,v,giro),()=>{
    table(m,color,0,1,color)
    if(pedido==='cherigan')platosTosta(m)
    else{
      m.box(-.273,.834,0,.131,.127,.103,marfil,M.plaster)
      m.box(-.273,.892,0,.105,.034,.057,0xe29d6e,M.iroko)
    }
  })
  rect(u,v,.938,2.035,c?1.54:1.027,giro)
  if(c)cafePair(city,p(u,v),y+h,a+giro,c,c*1.731)
  else return freeTable(city,p(u,v),y+h,a+giro,{order:pedido})
}

function barro(e){
  const {m,p,h,city,y,rect,a,patch}=e
  patch(1.69,3.994,10.32,8.107,0xe3ceb9,M.paving,-.058)
  for(const [u,v,giro,c] of [[-2.195,2.774,.13,2],[-2.216,6.163,-.11,4],[4.981,3.54,.07,6],[2.143,4.163,0,0]]){
    const nivel=h(u,v)+.013
    m.at(pose(u,nivel,v,giro),()=>m.box(0,-.131,0,2.36,.262,2.234,0xe3ceb9,M.paving))
    city.addStep(...p(u,v),2.36,2.234,a+giro,y+nivel)
    const seat=mesa(e,u,v,nivel,giro,c,rojo,c?null:'cherigan')
    if(seat)e.seat=seat
  }
  for(const u of [-2.197,4.177]){
    const v=4.49,nivel=h(u,v)
    parasol(m,u,nivel,v,1.829,3.113,rojo)
    rect(u,v,.149,.149,2.991)
    m.post(u,nivel-.137,v,.257,.324,0xb7b2a1,M.stone,8)
  }
}

function angelo(e){
  const {m,p,city,y,rect,a}=e
  const ancho=city.survey?26.438:16.356,nivel=walkLevel(city,...p(-6.436,5.759))-y+.296
  // La acera sigue su pendiente en Bilbao. El segundo peldaño y
  // las patas de las mesas comparten la misma cota de la terraza.
  for(const [d,b,color] of [[5.516,nivel-.148,0xffefd7],[5.074,nivel,0xacc5aa]]){
    m.box(0,b-.334,d/2,ancho,.668,d,color,M.tile)
    m.box(0,b-.065,d,ancho+.023,.133,.04,0xffede1,M.marble)
    city.addStep(...p(0,d/2),ancho,d,a,y+b)
  }
  for(const [u,v,giro,c] of [[-10.677,2.75,.163,7],[-4.023,3.239,0,0],[-.356,3.421,.083,2],
    [3.443,3.452,-.137,4],[6.951,2.651,.111,5],[11.523,3.441,-.041,9]]){
    if(Math.abs(u)>ancho/2-.843)continue
    const seat=mesa(e,u,v,nivel,giro,c,carbón)
    if(seat)e.seat=seat
  }
  for(const u of [-9.541,5.046]){
    if(Math.abs(u)>ancho/2-1.715)continue
    parasol(m,u,nivel,3.451,1.723,3.113,marfil)
    rect(u,3.451,.146,.146,3.178)
    m.post(u,nivel,3.451,.144,.247,carbón,M.metal,9)
  }
  const u=-1.751,v=3.406
  m.post(u,nivel,v,3.371,.053,carbón,M.metal,6)
  m.post(u,nivel+.743,v,2.557,.248,carbón,M.cloth,9,.047)
  m.post(u,nivel+1.516,v,.118,.217,0xae9e94,M.cloth,9)
  m.post(u,nivel,v,.183,.327,carbón,M.metal,8)
  rect(u,v,.441,.441,3.371)
  for(const s of [-1,1]){
    const x=s*(ancho/2-.16)
    m.box(x,nivel+.866,2.54,.067,.067,5.091,carbón,M.metal)
    for(let i=0;i<5;i++)m.box(x,nivel+.441,.097+i*1.226,.064,.882,.064,carbón,M.metal)
    rect(x,2.54,.151,5.094,1.131)
  }
}

export function mesasZapillo(world,t,esBarro){
  return forecourt(world,[...t.wall,Math.atan2(t.dz,t.dx)],esBarro?barro:angelo,16,218)
}
