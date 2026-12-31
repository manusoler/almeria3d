import { traseraUnion } from './casas-union.js'
import { forecourt } from './forecourt.js'
import { porton, vitrina } from './huecos-tiendas.js'
import { paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { bounds, offset, pose, smooth, TAU } from './math.js'
import { paving, ribbon, surface, settleGarden, walkLevel } from './suelo.js'

const marfil=0xefe9d9,madera=0x965228,metal=0x5d6061,acero=0xbcbeb8,teja=0xcd7133
const plaza=[[-13.8,-16.3],[15.4,-13.6],[14.12,18.55],[-14.28,17.994],[-15.33,1.3]]

// La fuente de mármol es pequeña y descentrada respecto a la portada.
// El banco de piedra de abajo acompaña los ocho lados del pilón.
function fuente({m,prop}){
  m.post(0,-.418,0,.643,2.553,marfil,M.marble,8)
  m.post(0,.222,0,.451,1.993,0xdedacc,M.marble,8)
  m.post(0,.672,0,.093,2.061,marfil,M.marble,8)
  m.post(0,.76,0,.011,1.851,0x6bb2b4,M.glass,8)
  for(const [y,h,r,d] of [[.762,.412,.489,.361],[1.162,.097,.397,.397],[1.258,.323,.467,.552],
    [1.579,.128,.597,.594],[1.69,.176,.52,.233],[1.858,.268,.206,.118]]){
    m.post(0,y,0,h,r,marfil,M.marble,8,d)
  }
  m.ellipsoid(0,2.243,0,.216,.269,.216,marfil,M.marble,10,6)
  for(let i=0;i<4;i++){
    const a=TAU*(i+.25)/4
    m.at(pose(0,0,0,a),()=>{
      m.post(0,1.353,.485,.127,.106,metal,M.metal,6)
      const agua=t=>[0,1.431+.273*t-.968*t*t,.53+.714*t]
      for(let j=0;j<7;j++)m.tube(agua(j/7),agua((j+1)/7),.018,.016,0xe3f6f1,M.jet,5,false)
    })
  }
  prop(0,0,2.415,.786)
}

// Los tres recintos dejan libres los radios por los que se llega desde
// Siloy, Ricardos y el frente de la iglesia.
function pavimento(site){
  const cota=.014
  paving(site,plaza,0xe5dad0,M.paving,cota,5.532,[],1.928)
  surface(site,plaza,cota)
  const anillo=r=>Array.from({length:36},(_,i)=>[Math.cos(i*TAU/36)*r,Math.sin(i*TAU/36)*r])
  for(const r of [3.21,6.158])ribbon(site,anillo(r),.174,0xb29982,M.marble,.031,true)
  for(const [x,z] of [[0,17.812],[-14.177,0],[0,-14.761],[13.582,0]]){
    const l=Math.hypot(x,z)
    for(const d of [-1,1]){
      const linea=t=>[(x*t-d*z*1.407)/l,(z*t+d*x*1.407)/l]
      ribbon(site,[linea(6),linea(l)],.092,0xb69888,M.marble,.032)
    }
  }
  function zona(u,v,w,d,r,signo){
    const borde=[]
    for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
      const a=(i+j/5)*TAU/4
      borde.push([u+(i===0||i===3?1:-1)*(w/2-r)+r*Math.cos(a),
        v+(i<2?1:-1)*(d/2-r)+r*Math.sin(a)])
    }
    const norte=v<0?-1:1
    for(const p of borde){
      if(Math.hypot(...p)<5.779){
        const x=p[0],z=p[1],t=(Math.sqrt(2*5.779**2-(x*signo-z*norte)**2)-x*signo-z*norte)/2
        p[0]+=signo*t
        p[1]+=norte*t
      }
    }
    paving(site,borde,0x659746,M.rubber,.045,2.626,[],1.864)
    surface(site,borde,.045)
    ribbon(site,borde,.156,0xcac1ab,M.marble,.052,true)
  }
  zona(7.229,-7.568,10.498,9.689,2.659,1)
  zona(7.213,9.447,10.308,12.985,2.978,1)
  zona(-8.376,9.081,12.369,12.664,2.863,-1)
}

function tobogan(m,y,recorrido){
  const p=(t,s,h=0)=>[s*.361,y-(y-.206)*smooth(.036,.915,t)+h,.65+t*recorrido]
  for(let j=0;j<16;j++){
    const a=j/16,b=(j+1)/16
    m.quad(p(a,-1),p(b,-1),p(b,1),p(a,1),acero,M.chrome)
    for(const s of [-1,1]){
      m.quad(p(a,s,-.048),p(b,s,-.048),p(b,s,.19),p(a,s,.19),metal,M.metal)
      m.tube(p(a,s,.19),p(b,s,.19),.032,.032,acero,M.chrome,6,false)
    }
  }
  m.box(0,-.042,.57+recorrido,.568,.449,.163,metal,M.metal)
}

function juegos({m,rect,at,prop}){
  // Castillo con aspilleras y escalera de travesaños.
  at(-8.747,9.31,0,()=>{
    for(const s of [-1,1]){
      for(const d of [-1,1])m.post(s*.697,-.29,d*.652,3.319,.072,metal,M.metal,8)
      m.box(s*.698,1.337,0,.083,2.673,1.342,0x92836a,M.ashlar)
      m.box(s*.693,2.276,0,.103,.854,1.351,madera,M.iroko)
      for(let k=-1;k<=1;k++)m.box(s*.691,2.82,k*.558,.144,.34,.273,madera,M.iroko)
      m.box(s*.706,2.318,0,.121,.377,.08,0x32271f)
      m.tube([s*.429,0,-1.978],[s*.429,1.493,-.648],.042,.042,acero,M.metal,7)
      m.tube([s*.429,.599,-1.978],[s*.429,2.189,-.648],.044,.044,acero,M.metal,7)
    }
    for(let i=0;i<7;i++)m.box(0,.19+i*.193,-1.808+i*.172,.86,.066,.147,metal,M.metal)
    m.box(0,1.384,0,1.421,.154,1.475,madera,M.iroko)
    m.box(0,2.62,-.561,1.359,.39,.082,teja,M.iroko)
    m.post(0,2.819,-.609,1.033,.026,acero,M.metal,6)
    m.box(.284,3.649,-.601,.574,.328,.044,0xb08431,M.plaster)
    tobogan(m,1.464,3.258)
  })
  rect(-8.747,8.69,1.475,2.737,3.041)
  rect(-8.747,11.632,.778,3.288,1.537)
  // Los toboganes bajos se abren en ángulo hacia el interior del césped.
  at(7.571,-7.759,0,()=>{
    for(const s of [-1,1]){
      for(const d of [-1,1])m.post(s*.657,-.297,d*.667,2.116,.056,madera,M.iroko,7)
      m.box(.665*s,1.348,0,.082,.703,1.248,teja,M.plaster)
      for(let i=0;i<4;i++)m.box(.699*s,1.128+.124*i,.273,.026,.06,.133,metal)
      m.at(pose(0,0,0,s*.422+(s<0?Math.PI:0)),()=>tobogan(m,.968,2.366))
    }
    m.box(0,.894,0,1.421,.149,1.373,madera,M.iroko)
  })
  rect(7.571,-7.759,1.414,1.42,1.832)
  for(const giro of [.422,Math.PI-.422])rect(...offset([7.571,-7.759],0,1.844,giro),.76,2.41,1,giro)
  at(6.345,10.281,0,()=>{
    m.ellipsoid(0,.676,0,1.656,1.166,1.07,0x6898af,M.rubber,7,5)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      m.ellipsoid(Math.cos(a)*1.303,1.269+.286*Math.sin(3*a),Math.sin(a)*.882,.112,.102,.107,teja,M.rubber,5,4)
    }
  })
  rect(6.345,10.281,2.923,1.839,1.827)
  for(const [x,z] of [[-5.451,13.053],[9.248,6.895]]){
    at(x,z,0,()=>{
      m.post(0,-.204,0,2.23,.66,madera,M.iroko,12,.472)
      m.post(0,2.016,0,1.283,.578,0xd79042,M.iroko,12,.392)
      for(let i=0;i<10;i++){
        const a=i*TAU/10
        m.at(pose(0,0,0,a),()=>m.tube([0,2.326,.531],[0,2.958,.442],.033,.028,0x56352a,M.metal,5))
      }
    })
    prop(x,z,.629,3.305)
  }
}

function mobiliario({m,p,h,y,a,city,at,prop}){
  for(const [u,v,giro] of [[-7.581,-3.583,1.897],[-4.102,-7.168,2.63],[4.163,16.911,.091],[8.892,16.931,-.034]]){
    const banco=city.prop('bench',...p(u,v),a+giro,.456,.844)
    banco.y=y+h(u,v)+.014
    banco.finish={family:'prefabricado',paint:0x90624c}
  }
  for(const [u,v] of [[-4.414,3.902],[4.172,-4.464],[3.823,4.496]]){
    at(u,v,0,()=>{
      m.post(0,.005,0,.432,.753,marfil,M.marble,12,.816)
      m.post(0,.433,0,.09,.718,0x483524,M.dirt,12)
      for(let j=0;j<9;j++){
        const a=j*TAU/9
        m.ellipsoid(.402*Math.cos(a),.603,.41*Math.sin(a),.284,.247,.31,0x57713b,M.plaster,6,4)
      }
    })
    prop(u,v,.753,.822)
  }
}

// Frente sur hacia Ricardos. Los huecos quedan detrás de las bandas
// horizontales de antepecho, con algunas persianas echadas.
function ricardos(m,b,city,detalle){
  return volumen(m,b,city,0xc7ac93,({i,x,z,yaw,w,wall,low,base})=>{
    wall()
    if(w<5)return
    const trasera=i===1 && Math.abs(w-26.022)<.05
    if(trasera){
      const nivel=city.land.base(x,z)-base
      traseraUnion(m,w,u=>city.land.base(...offset([x,z],u,0,yaw))-nivel,detalle)
    }
    const n=Math.max(2,Math.round(w/2.63))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(i===13){
        const y=base+.404-j*.073
        if(j===6)porton(m,x,y-.131,1.758,3.426-y,detalle,0x433d3a,true)
        else if(j===4 || j>8)paño(m,x,(3.654+y)/2,.087,w/n-.133,3.759-y,0xb6aba2,M.shutter)
        else vitrina(m,x,y-.117,w/n-.196,3.613-y,detalle,metal,M.workshops,0,.184+.064*j,j%3===0)
      }else if(!trasera)paño(m,x,base+1.601,.041,w/n-.238,3.226,0x625756,M.window)
      for(let piso=0;piso<5;piso++){
        const t=5.28+piso*3.018
        paño(m,x,t,.03,w/n-.147,2.216,0x5e4d44,M.window)
        if(detalle){
          const h=.412+((j*7+piso*2)%5)*.323
          paño(m,x,t+1.11-h/2,.095,w/n-.141,h,0xe4d5c3,M.plaster)
          m.box(x,t-.067,.057,.086,2.128,.09,0xb69165,M.metal)
        }
      }
    }
    for(let k=0;k<6;k++){
      const t=4.001+k*3.018
      m.box(0,t,.339,w,.976,.854,0xdcc9b9,M.ashlar)
      m.box(0,t+.494,.363,w,.076,.893,0xc9b7a8,M.marble)
      if(!detalle || k===5)continue
      m.box(0,t+.795,.695,w,.048,.077,metal,M.metal)
      for(let j=0;j<n;j++)m.box(w*((j+.5)/n-.5),t+.632,.687,.047,.318,.057,metal,M.metal)
    }
    if(i===13)for(let j=0;j<=n;j+=3)m.box(w*(j/n-.5),1.87,.114,.327,4.33-low,.274,0xc6b29a,M.ashlar)
  })
}

// Recupera la jacaranda del borde de la plaza. El árbol de la acera
// genérica caía en medio del camino entre la iglesia y Ricardos.
function jacaranda(city){
  const t=city.features.cell(-85.98,23.6).find(o=>o.type==='tree' && Math.hypot(o.x+85.98,o.z-23.6)<.12)
  const p=[-84.427,13.497]
  if(!t || city.collision(...p,.501) || city.net.surface(...p,.712,true))return
  const caja=bounds([[t.x,t.z]])
  city.features.remove(t,caja)
  city.obstacles.remove(t,caja,t.radius+4)
  Object.assign(t,{x:p[0],z:p[1],y:walkLevel(city,...p),height:7.936,copa:'jacaranda',alcorque:true})
  city.features.insert(t,bounds([p]))
  city.obstacles.insert(t,bounds([p]),t.radius+4)
}

export function* plazaSanPedro(world,finca){
  const b=finca(-98.9,46.57)
  if(b && !b.facades && !b.minHeight)b.modelo=ricardos
  const {city}=world,first=city.streetProps.length,origen=[-97.21,-2.681,.019]
  forecourt(world,origen,site=>{
    pavimento(site)
    fuente(site)
  },28,496)
  yield
  forecourt(world,origen,site=>{
    juegos(site)
    mobiliario(site)
  },25,347)
  jacaranda(city)
  settleGarden(city,first)
  yield
}
