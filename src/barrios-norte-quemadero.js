import { M, UP, tint } from './mesh.js'
import { forecourt } from './forecourt.js'
import { panel, windowFrame } from './viviendas.js'
import { TAU, pose } from './math.js'
import { parcela, volumen, reja, libre, cuarterones } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'
import { settleGarden, surface } from './suelo.js'

const ocre=0xf0cd91,hueso=0xfff5df,menta=0x267869,albero=0xb3623c
const mar=0x1e6e9a,acero=0x526066

function aulario(m,b,city,detail){
  const principal=b.points.length===7
  return volumen(m,b,city,ocre,({i,w,low,base,wall})=>{
    const portada=principal && i===3
    wall()
    panel(m,0,low,.039,w,base+.796-low,portada?0x4ea2be:0xc2a787,M.plaster)
    m.box(0,b.height-.215,.071,w+.063,.303,.306,hueso,M.plaster)
    m.box(0,b.height-.422,.088,w+.073,.081,.345,albero,M.plaster)
    if(w<2.786)return
    const n=Math.floor(w/3.366)
    const paso=w/n
    for(let j=0;j<n;j++){
      const x=paso*((j+.5)-n*.5)
      const puerta=portada && Math.abs(x)<2
      if(puerta){
        cuarterones(m,x,base-.132,.037,2.669,2.94,menta,detail)
        m.box(x,base+2.903,.487,paso,.183,1.173,hueso,M.plaster)
        continue
      }
      for(const y of [base+.953,b.height-3.011]){
        if(!detail)panel(m,x,y,.058,2.106,1.565,0x405764,M.window)
        else{
          m.box(x,y+.796,.077,2.46,1.941,.16,hueso,M.plaster)
          windowFrame(m,x,y,.169,2.088,1.557,21*j+73*i+y*9|0,true,0x975e49)
          if(y===base+.953)reja(m,x,y+.743,.301,2.116,1.632,0x5c6468)
        }
      }
      if(detail){
        const c=[0xb84234,0x2a8377,0xf6be3d,0x4f6ca7][j%4]
        m.box(x,b.height-3.12,.166,2.474,.167,.15,c,M.plaster)
        panel(m,x,base+.138,.066,2.755,.431,c,M.plaster)
      }
    }
    if(portada){
      m.box(0,4.587,.186,9.21,1.194,.266,menta,M.metal)
      letters(m,'C.E.I.P. AVE MARÍA',[0,4.842,.338],[1,0],8.085,.636)
      letters(m,'DEL QUEMADERO',[0,4.284,.338],[1,0],7.914,.594,0xffe6a3)
    }
  })
}

function cometa(m,x,y,z,t,c){
  const p=(u,v)=>[x+u*t,y+v*t,z]
  const cima=p(.144,.48),bajo=p(-.184,-.61),izq=p(-.422,.145),der=p(.469,-.022)
  m.tri(cima,izq,bajo,c,M.plaster)
  m.tri(cima,bajo,der,tint(c,.752),M.plaster)
  let last=bajo
  for(let i=1;i<=9;i++){
    const end=p(-.184+.144*Math.sin(i*.742)-.078*i,-.61-.129*i)
    m.tube(last,end,.013,.013,0x396581,M.plaster,4,false)
    if(i%3===2){
      const [u,v]=end
      m.tri([u-.109,v+.084,z],[u-.104,v-.068,z],end,c)
      m.tri(end,[u+.087,v-.089,z],[u+.099,v+.066,z],0xf2c549)
    }
    last=end
  }
}

// Mural original de las cometas sobre la bahía. Se adapta al desnivel
// del patio sin trasladar la pared a la pista ni tapar las canastas.
function mural(site){
  const {m,h,rect}=site
  const x=-5.87,largo=15.331
  const y=h(x,0)-.138
  m.at(pose(x,y,0,-Math.PI/2),()=>{
    m.box(0,.744,0,largo,4.641,.252,0x6ab8d5,M.plaster)
    m.box(0,3.073,0,largo+.129,.163,.33,hueso,M.plaster)
    const disco=(u,v,r,s,z,c)=>{
      const p=i=>[u+Math.cos(i*TAU/20)*r,v+Math.sin(i*TAU/20)*s,z]
      for(let j=0;j<20;j++)m.tri([u,v,z],p(j),p(j+1),c,M.plaster)
    }
    disco(-3.576,1.76,.81,.81,.14,0xffd041)
    for(const [u,v] of [[-5.728,2.41],[.458,2.537],[6.26,2.451]]){
      for(const k of [-1,0,1])disco(u+k*.481,v-.085*Math.abs(k),.526,k?.176:.319,.154,hueso)
    }
    panel(m,0,-1.421,.159,largo,2.509,mar)
    for(let j=0;j<19;j++){
      const u=(j-9)*.786
      m.tri([u-.645,1.034,.166],[u+.514,1.028,.166],[u+.539,1.283,.166],0x3899b7)
      panel(m,u-.097,.891,.173,.573,.037,0x94d8e6)
    }
    for(const [u,s] of [[-2.215,.713],[1.046,.842],[5.475,.546]]){
      const p=(x,y)=>[u+x*s,1.24+y*s,.183]
      m.quad(p(-.61,0),p(.643,0),p(.791,.217),p(-.745,.217),albero,M.plaster)
      m.tri(p(0,.296),p(.68,.296),p(0,1.33),hueso,M.plaster)
      m.tri(p(-.112,.293),p(-.086,1.12),p(-.55,.293),0xffbd36,M.plaster)
    }
    cometa(m,3.691,2.396,.212,1.053,0xe64642)
    cometa(m,-.719,2.531,.199,.706,0x3261a6)
    for(let i=0;i<8;i++){
      const x=(i-3.5)*1.901
      m.post(x,3.133,0,1.433,.034,menta,M.metal,6)
    }
    for(const h of [3.653,4.521])m.box(0,h,0,13.352,.042,.044,menta,M.metal)
  })
  rect(x,0,.261,largo,3.219)
}

export function canasta(site,x,z,a){
  const {m,at,prop}=site
  at(x,z,a,()=>{
    m.post(0,-.268,0,3.577,.077,acero,M.metal,8)
    m.post(0,-.254,0,1.317,.123,menta,M.rubber,8)
    m.tube([0,2.155,0],[0,2.906,.94],.056,.063,acero,M.metal,7)
    m.box(0,3.255,.489,.119,.113,1.043,acero,M.metal)
    m.box(0,3.222,1.013,1.621,.984,.106,hueso,M.plaster)
    panel(m,0,2.761,1.075,1.567,.936,mar)
    panel(m,0,2.812,1.083,1.458,.825,hueso)
    panel(m,0,2.926,1.092,.651,.471,0xbf4f32)
    panel(m,0,2.962,1.097,.572,.386,hueso)
    const p=(i,h,r)=>[r*Math.cos(i*TAU/12),h,1.363+r*Math.sin(i*TAU/12)]
    m.box(0,2.927,1.14,.186,.081,.173,albero,M.metal)
    for(let i=0;i<12;i++){
      m.tube(p(i,2.947,.235),p(i+1,2.947,.235),.018,.018,0xc74722,M.metal,5,false)
      for(const s of [-1,1])m.tube(p(i,2.927,.226),p(i+s*2,2.643,.128),.006,.006,hueso,M.plain,3,false)
    }
  })
  prop(x,z,.121,3.291)
}

function patio(site){
  const {m,city,on,patch,tree}=site
  const d=city.survey?10.483:8.631,w=5.522,x=1.169
  const rec=[[x-w,-d],[x+w,-d],[x+w,d],[x-w,d]]
  patch(x,0,w*2,d*2,0x268ab3,M.plaster,-.019)
  surface(site,rec,-.019)
  const raya=(u,v,b,h,c=hueso)=>patch(x+u,v,b,h,c,M.stripe,.006)
  raya(0,0,(w-.274)*2,.089)
  for(const s of [-1,1]){
    raya((w-.28)*s,0,.091,(d-.389)*2)
    raya(0,s*(d-.432),w*2-.42,.097)
    raya(0,s*(d-2.201),3.581,3.433,0xf3b241)
    for(const t of [-1,1])raya(t*1.812,s*(d-2.147),.108,3.523)
    raya(0,s*(d-3.971),3.682,.097)
    canasta(site,x,s*d,s===-1?0:Math.PI)
  }
  for(const [v,r] of [[0,1.494],[-d+3.974,1.293],[d-3.974,1.293]]){
    const p=(i,b)=>on(x+Math.cos(i*TAU/32)*b,v+Math.sin(i*TAU/32)*b,.012)
    for(let j=0;j<32;j++)m.quad(p(j,r),p(j+1,r),p(j+1,r+.093),p(j,r+.093),hueso,M.stripe,undefined,UP)
  }
  mural(site)
  for(const v of [-7.864,-2.974,1.811,6.937]){
    const o=tree(-8.344,v,'tree',v<0?6.159:5.438)
    if(o)o.copa=v<0?'estrecha':'jacaranda'
  }
}

export function aveMaria(world){
  const {city}=world,first=city.streetProps.length
  const origin=city.survey?[-295,-598,-.609]:[-333.9,-588.8,-.609]
  if(city.survey){
    const b=parcela(city,-315.44,-610.71,'')
    if(!b || b.type!=='public' || b.points.length!==7)return
    b.modelo=aulario
    const otro=parcela(city,-278.7,-598.7,'')
    if(otro?.type==='public' && otro.points.length===10)otro.modelo=aulario
  }else if(!libre(city,...origin.slice(0,2),19.7,19.5,origin[2]))return
  const {p}=forecourt(world,origin,patio,21,258)
  settleGarden(city,first)
  vistaBarrio(city,'El Quemadero',{key:'AveMaria',description:'Patio y mural del Ave María',
    access:p(5.479,6.297),face:p(-3.36,-7.222),pitch:-.108,hour:12.43})
}
