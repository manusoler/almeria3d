import { equipoFerial } from './equipo-ferial.js'
import { escenario, focosFerial } from './escenario-ferial.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { paño } from './levante-arquitectura.js'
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

// Seis módulos por tramo. Los pies y las riostras miran hacia la
// tarima para que la lámina y la peana no se apoyen en los herrajes.
function valla(m){
  const plata=0x9caeb2,paso=1.069
  m.tube([-3.214,1.211,0],[3.214,1.211,0],.056,.056,plata,M.metal,9)
  m.box(0,.122,0,6.42,.091,.119,acero,M.metal)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*paso
    paño(m,x,.661,0,paso,1.044,0x697f8a,M.rejilla,[0,0,38,37])
    m.box(x,.042,-.018,paso-.017,.046,.319,plata,M.metal)
  }
  for(let j=-3;j<=3;j++){
    const x=j*paso
    m.box(x,.611,0,.057,1.151,.117,acero,M.metal)
    for(const y of [.186,1.096])m.box(x,y,0,.071,.042,.128,plata,M.metal)
    if(j%2){
      m.box(x,.073,-.147,.123,.066,.619,plata,M.metal)
      m.tube([x,.11,-.406],[x,.998,-.048],.028,.028,acero,M.metal,5,false)
    }
  }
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
  // Quedan libres los pasos del centro y de ambos extremos.
  for(const u of [4.1,10.6]){
    const a=u*s,b=-27.244
    at(a,b,0,()=>valla(m))
    rect(a,b,6.433,.378,1.267)
  }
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
  const site=forecourt(world,origen,site=>{
    laterales(site,-1)
    laterales(site,1)
  },62,329)
  yield
  const tarima=[...site.p(0,escenario.v),site.a]
  const luces=new LandmarkMesh()
  forecourt(world,tarima,({m})=>focosFerial(m,luces),23,234)
  world.attachLandmark(tarima[0],tarima[1],luces,22,195,0,false,true)
  yield
  forecourt(world,tarima,({m})=>{
    m.at(pose(0,escenario.suelo,0),()=>equipoFerial(m))
  },13,117)
  settleGarden(city,n)
  yield
}
