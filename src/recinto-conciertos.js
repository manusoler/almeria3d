import { M } from './mesh.js'
import { along, distance, pose } from './math.js'
import { letters } from './lettering.js'
import { bulbs } from './portada.js'
import { forecourt } from './forecourt.js'
import { ribbon, settleGarden } from './suelo.js'
import { senda, solado, visita } from './plazas.js'

const acero=0x789096,antracita=0x223b4b,marfil=0xffefdc,rojo=0xe04952,azul=0x176c83
const bordeLocal=[[-23,-56],[22,-56],[22,-30],[20,-17],[22,-4],[22,4],[20,18],[22,33],
  [22,44],[19,52],[14,55],[6,55],[-6,55],[-15,55],[-21,51],[-22,44],[-22,34],
  [-20,22],[-22,4],[-22,-4],[-20,-18],[-22,-31]]

// El cierre sigue los quiebros ondulados de la parcela. Las puertas en
// ambos costados enlazan el paseo de las casetas con la pista del público.
function vallado(site,borde){
  const {m,h,on,rect}=site
  for(let i=0;i<borde.length;i++){
    const a=borde[i],b=borde[(i+1)%borde.length],d=distance(a,b)
    if(d<.015)continue
    const n=Math.ceil(d/2.826),ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    for(let k=0;k<n;k++){
      const [x,z]=along(a,b,(k+.5)/n)
      if(Math.abs(x)<6.749 && z>49 || Math.abs(z)<4.782)continue
      const [u,v]=along(a,b,k/n),[r,s]=along(a,b,(k+1)/n)
      m.post(u,h(u,v)-.238,v,2.597,.065,antracita,M.metal,6)
      const paño=(t,p,col)=>m.quad(on(u,v,t),on(r,s,t),on(r,s,p),on(u,v,p),col,M.metal,
        [0,t,d/(n*3.8),p])
      paño(-.198,.219,acero)
      paño(.219,1.868,Math.abs(z)<12?azul:0xc2cec8)
      paño(1.868,2.294,Math.abs(z)<20?rojo:antracita)
      rect(x,z,d/n+.027,.124,2.325,ang)
    }
  }
}

function entrada(site){
  const {m,at,rect,soffit,h}=site
  at(0,54.2,0,()=>{
    for(const s of [-1,1]){
      m.box(s*6.082,2.232,0,1.084,5.477,1.232,azul,M.metal)
      m.box(s*6.082,1.151,0,1.117,2.306,1.244,rojo,M.metal)
      m.box(s*6.082,.182,0,1.251,.644,1.453,acero,M.ashlar)
      m.box(s*6.082,5.315,0,.733,.944,.983,marfil,M.lamp)
      rect(s*6.082,54.2,1.173,1.327,5.734)
    }
    m.box(0,4.538,0,12.137,1.927,1.15,antracita,M.metal)
    for(const s of [-1,1]){
      letters(m,s>0?'CONCIERTOS':'LA GOLETA',[0,4.591,.591*s],[s,0],9.782,1.266,marfil)
      for(const y of [3.759,5.356])bulbs(m,0,y,.599*s,10.631,.114,s>0?0xffdb68:0x79f7ee,.166)
    }
  })
  soffit(0,54.2,10.91,1.188,h(0,54.2)+3.567)
}

function laterales({m,at,rect,tree},s){
  const x=s*17.705,z=17.613
  at(x,z,s*Math.PI/2,()=>{
    m.box(0,.387,-1.613,10.964,1.217,3.664,antracita,M.metal)
    m.box(0,1.092,.218,11.133,.118,.645,0xd39865,M.iroko)
    m.box(0,1.685,-3.183,10.944,3.604,.142,marfil,M.metal)
    for(const u of [-5.379,-1.796,1.796,5.379])m.post(u,-.251,.077,3.758,.082,antracita,M.metal,7)
    m.box(0,3.553,-1.491,11.584,.227,4.491,marfil,M.metal)
    m.box(0,3.181,.612,11.594,.758,.218,s<0?rojo:azul,M.cloth)
    letters(m,s<0?'BEBIDAS':'AGUA',[0,3.182,.733],[1,0],6.663,.513,marfil)
    for(let j=0;j<3;j++){
      const u=(j-1)*3.519
      m.box(u,1.627,-2.974,3.041,2.266,.404,acero,M.metal)
      m.box(u,1.642,-2.741,2.882,2.071,.078,0x263e48,M.glass)
      for(let k=0;k<3;k++){
        m.box(u,1.073+.45*k,-2.624,2.923,.047,.318,marfil,M.metal)
        for(let l=-4;l<=4;l++)m.post(u+.271*l,1.09+.45*k,-2.596,.327,.089,
          [rojo,0xefa94c,0x55c7c7][(j+l+k+6)%3],M.metal,5,.052)
      }
    }
  })
  rect(s*19.222,z,4.127,11.133,3.676)
  for(const v of [-27.246,-13.44,7.297,28.943,40.174])tree(s*19.072,v,'lamp',6.768)
  // Vallas de primera fila con dos pasos en el centro y en los extremos.
  for(const u of [4.1,10.6]){
    const a=u*s,b=-27.244
    at(a,b,0,()=>{
      m.box(0,.636,0,6.422,1.169,.101,antracita,M.metal)
      m.box(0,1.221,0,6.475,.081,.132,acero,M.metal)
      for(let j=-2;j<=2;j+=2){
        const k=j*1.516
        m.box(k,.071,0,.177,.071,1.073,acero,M.metal)
        m.tube([k,.134,.512],[k,1.179,.039],.036,.036,acero,M.metal,6)
      }
    })
    rect(a,b,6.433,.378,1.267)
  }
}

function escenario({m,h,rect}){
  const base=h(0,-42.25)
  m.at(pose(0,base,-42.25),()=>{
    for(const s of [-1,1]){
      const x=15.982*s
      for(const z of [8.44,9.23]){
        for(const t of [-1,1])m.post(x+t*.383,-.262,z,14.982,.076,acero,M.metal,6)
        for(let j=0;j<15;j++){
          const d=j%2?.383:-.383
          m.tube([x+d,j*.977,z],[x-d,(j+1)*.977,z],.05,.05,acero,M.metal,5,false)
        }
      }
      for(let j=0;j<8;j++){
        const u=s*13.611,t=4.016+j*.842
        m.box(u,t,9.378,1.918,.691,.082,0x181a24,M.metal)
        for(const v of [-1,1])m.tube([u+.503*v,t,9.431],[u+.503*v,t,9.482],.283,.266,0x292f36,M.rubber,10)
      }
      for(let j=0;j<4;j++){
        const u=(j+.741)*2.582*s
        m.box(u,2.177,6.488,1.504,.519,1.239,antracita,M.metal)
        m.tube([u,2.572,5.681],[u,2.938,5.109],.263,.29,0x23252d,M.metal,8)
        m.ellipsoid(u,2.939,5.076,.224,.16,.098,j%2?0x8cdfeb:0xffc857,M.lamp,7,4)
      }
      rect(x,-33.42,.952,1.035,14.73)
    }
    for(const t of [14.214,14.982])m.box(0,t,8.772,32.887,.116,.174,acero,M.metal)
    for(let j=0;j<36;j++){
      const u=(j-18)*.891,v=j%2
      m.tube([u,14.214+v*.767,8.797],[u+.891,14.981-v*.767,8.797],.05,.05,acero,M.metal,5,false)
    }
  })
}

export function* recintoConciertos(world){
  const {city}=world,origen=city.pistaFerial
  if(!origen)return
  const borde=city.solarFerial?.map(([x,z])=>[x-origen[0],z-origen[1]])||bordeLocal
  const n=city.streetProps.length
  forecourt(world,origen,site=>{
    solado(site,borde,0xb7af9f,M.paving,.02,6.27)
    ribbon(site,borde,.547,0x898b85,M.tile,.028,true)
    senda(site,[[0,54.524],[0,38.489],[0,20.351],[0,0]],6.723,0xd8c6ad,M.paving,.041,azul)
    senda(site,[[-23,0],[0,0],[24,0]],5.372,0xcac1b2,M.paving,.052,antracita)
    vallado(site,borde)
    entrada(site)
    visita(site,'La Goleta','Conciertos','Escenario del recinto ferial',[3.231,-.662],
      [0,-43.127],-.149,20.845,['teatro al aire libre','feria','festival de verano'])
  },69,454)
  yield
  forecourt(world,origen,site=>{
    laterales(site,-1)
    laterales(site,1)
    escenario(site)
  },62,329)
  settleGarden(city,n)
  yield
}
