import { broadleaf } from './forecourt.js'
import { maceta } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { ribbon } from './suelo.js'

const piedra=0xefd8ba,forja=0x3e4543

// El cierre de las jardineras tiene una celosía baja de piezas caladas.
// Se apoya por tramos en las losas de la plaza, que baja hacia la farmacia.
function borde({m,at},x,z,giro,largo){
  const n=Math.ceil(largo/1.49),w=largo/n
  for(let i=0;i<n;i++)at(...offset([x,z],w*(i+.5-n/2),0,giro),giro,()=>{
    m.box(0,.224,0,w+.006,.367,.157,piedra,M.ashlar)
    m.box(0,.651,0,w+.013,.072,.178,piedra,M.marble)
    const piezas=Math.ceil(w/.28),d=w/piezas
    for(let j=0;j<piezas;j++){
      const u=(j+.5-piezas/2)*d
      for(const s of [-1,1])m.quad([u-s*d/2,.397,.036],[u-s*d/2,.463,.036],
        [u+s*d/2,.654,.036],[u+s*d/2,.588,.036],piedra,M.plaster)
    }
  })
}

function parterre(site,u,v,w,d,palma){
  const {m,patch,rect,tree,at,on,rng}=site
  patch(u,v,w,d,0x596331,M.grass,.355,1.35)
  for(const s of [-1,1]){
    borde(site,u,v+s*d/2,s>0?0:Math.PI,w)
    borde(site,u+s*w/2,v,-s*Math.PI/2,d)
  }
  const fila=w>d,largo=fila?w:d,n=Math.floor(largo/1.133)
  const punto=x=>[u+(fila?x:0),v+(fila?0:x)]
  for(let i=0;i<n;i++){
    const [x,z]=punto(largo*((i+.5)/n-.5))
    m.ellipsoid(...on(x,z,.816),.945,.492+rng()*.467,.874,i%3?0x486736:0x738642,M.grass,7,4)
    if(i===1 || i===n-3)at(x,z,0,()=>m.at(pose(0,.42,0),()=>broadleaf(m,Math.floor(rng()*3000),1.807,0)))
  }
  const posiciones=palma?[-3.117,3.514]:[-5.884,.3,5.377]
  for(const x of posiciones){
    const t=tree(...punto(x),palma && x>0?'palm':'tree',palma && x>0?11.33:6.657+rng()*1.229)
    if(!t)continue
    t.y=site.city.land.base(t.x,t.z)+.263
    if(t.type==='tree')Object.assign(t,{copa:'redonda',anchoCopa:2.464+rng()*.397})
  }
  rect(u,v,w,d,1.04)
}

function banco({city,a,p,rect},u,v,s){
  const giro=-s*Math.PI/2
  const b=city.prop('bench',...p(u,v),a+giro,.467,.952)
  b.y=city.land.base(b.x,b.z)+.134
  b.finish={family:'forja',paint:forja}
  rect(u,v,1.91,.558,.944,giro)
}

export function jardinVillaespesa(site){
  const centro=30.461,{m,at,prop,tree}=site
  for(const s of [-1,1]){
    parterre(site,centro+s*4.227,-13.643,2.067,11.284,true)
    parterre(site,centro+s*13.861,-27.997,18.994,2.95,false)
    for(const z of [-11.919,-16.981])banco(site,centro+s*2.561,z,s)
    const x=centro+s*1.912
    ribbon(site,[[x,-7.521],[x,-20.655],[x+s*3.721,-24.182]],.114,0xe9c5a5,M.marble,.151)
    const farol=tree(centro+s*4.223,-21.189,'lamp',4.817)
    if(farol)farol.finish={family:'forja',paint:forja}
  }
  at(centro,-27.229,0,()=>{
    m.post(0,.044,0,.261,.657,piedra,M.marble,8)
    m.post(0,.297,0,.348,.362,piedra,M.ashlar,8,.486)
    maceta(m,0,.602,0,.592,0xb13654)
  })
  prop(centro,-27.229,.655,1.803)
}
