import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mix,offset,pose,random,unit } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'

const entre=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const camisa=0xe6e1d7,pliegue=0xbdb9b2,indigo=0x203248,azul=0x263e56
const piel=0xc38155,pelo=0x392012,metal=0xa9bbc0,antracita=0x18202a

// Escultura policromada de la exposición. El perfil del mentón, labios,
// nariz, pómulos y frente sigue las alturas de la primera estampa.
// Cada sección lleva la distancia al eje, el relieve y la fila de tinta.
function rostro(m){
  const perfil=[
    [0,.026,.072,.036,.000,.711],
    [.014,.048,.083,.027,.001,.681],
    [.036,.067,.093,.017,.000,.615],
    [.062,.077,.102,.008,.001,.548],
    [.078,.081,.099,.009,.001,.479],
    [.095,.084,.093,.009,.011,.443],
    [.103,.086,.093,.009,.024,.409],
    [.114,.088,.096,.008,.016,.385],
    [.137,.086,.091,.005,.012,.326],
    [.151,.087,.096,.005,.008,.288],
    [.162,.088,.099,.005,.003,.258],
    [.184,.087,.096,.005,.000,.205],
    [.203,.082,.081,.008,.000,.147],
    [.221,.061,.071,.003,.000,.104],
    [.236,.027,.043,.001,.000,.075]
  ]
  const n=24
  for(const [j,[y,w,r,z,nariz,v]] of perfil.entries()){
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*Math.PI,x=Math.sin(a),f=Math.cos(a)
      const u=.546+x*(j<2?.13:j<5?.19:.211)
      const dorso=nariz*Math.exp(-x*x*26)
      const boca=j===3?.003*f:0
      const pt=[x*w,y,z+r*f+dorso+boca]
      const k=m.vertex(pt,unit([x*(1+60*dorso),j<2?-.679:j>10?.43:0,f]),0xfff9f0,M.efigie,u/3,v/3)
      if(i && j){
        const l=k-n-1
        m.index(l-1,l,k)
        m.index(l-1,k,k-1)
      }
    }
  }
  // La nuca y la barba cierran el volumen por el lado de la tarima.
  m.loft([[.001,.026,.037,0,.047],[.028,.065,.083,0,.006],
    [.079,.086,.092,0,-.006],[.126,.087,.092,0,-.011],[.182,.084,.088,0,-.006],
    [.212,.065,.061]],0x684431,M.cloth,15)
  // Bajo la mandíbula, cerrar el hueco hasta la garganta.
  m.ellipsoid(0,.049,.048,.071,.046,.054,0x71422c,0,12,8)
  for(const s of [-1,1]){
    m.ellipsoid(.088*s,.111,-.002,.016,.031,.019,piel,0,9,5)
    m.ellipsoid(.092*s,.115,.008,.009,.015,.012,0x854a36,0,7,4)
  }
  m.ellipsoid(0,.162,-.021,.096,.088,.105,pelo,M.cloth,16,9)
  const azar=random(1498),cabello=[0x3e2417,0x56301c,0x64371a,0x412316,0x301c16]
  // Mechones más cortos en las sienes y bucles con reflejo en la cresta.
  for(let i=0;i<41;i++){
    const a=2.4*i,r=Math.sqrt((i+.5)/41),x=r*Math.sin(a),z=r*Math.cos(a)
    const y=.234-.05*r*r+.016*z+azar()*.015
    m.ellipsoid(x*.096,y,z*.114,.021+azar()*.012,.025,.023,cabello[i%5],M.cloth,6,4)
  }
  for(const s of [-1,1])for(let i=0;i<6;i++)
    m.ellipsoid(s*.082,.159+i*.006,i*.019-.029,.017,.027,.019,cabello[i%5],M.cloth,6,4)
  for(let i=0;i<13;i++){
    const x=(i-6)*.0142,y=.213+.014*Math.sin(i*1.181)-x*x*2.7
    const z=.110-4.9*x*x
    const p=a=>[x+Math.cos(a)*.011,y+Math.sin(a)*.013,z+.006*a/5]
    for(let j=0;j<6;j++)
      m.tube(p(j-.34),p(j+.66),.0042,.0038,j<3?0x9a592a:pelo,M.cloth,4,false)
  }
}

function pantalones(m){
  for(const s of [-1,1]){
    const x=s>0?.159:-.204,z=s>0?.091:-.108,k=s>0?.148:-.123
    m.at(pose(x,0,z,-s*.163),()=>{
      m.loft([[.009,.063,.133,0,.043],[.029,.064,.139,0,.043],[.039,.061,.135,0,.042]],pliegue,M.rubber,13)
      m.loft([[.038,.064,.136,0,.043],[.069,.063,.127,0,.039],[.087,.059,.096,0,.016],
        [.128,.054,.074,0,-.011],[.149,.049,.063,0,-.014]],antracita,M.rubber,13)
      for(let i=0;i<3;i++)m.tube([-.031,.106-i*.008,.061+i*.012],[.031,.106-i*.008,.061+i*.012],
        .003,.003,0x7d7774,M.cloth,4)
    })
    m.loft([[.097,.064,.069,x,z],[.155,.067,.072,x,z],[.185,.06,.062,x,z],
      [.193,.066,.072,x,z],[.229,.062,.066,x,z],[.341,.069,.083,(x+k)/2,z+.006],
      [.449,.067,.072,k,z+.042],[.49,.072,.078,k,z+.049],[.518,.079,.084,k,z+.05],
      [.534,.075,.08,k,z+.044],[.678,.089,.092,(k+s*.094)/2,z*.54+.013],
      [.836,.103,.119,s*.088,z*.2],[.955,.074,.09,s*.083,0]],s<0?indigo:azul,M.cloth,12)
  }
  m.loft([[.784,.138,.083],[.866,.183,.118],[.953,.163,.114]],indigo,M.cloth,14)
}

function torso(m){
  m.loft([[.87,.211,.157],[.911,.21,.156],[.989,.172,.12],[1.024,.18,.13],
    [1.046,.174,.127],[1.077,.177,.118],[1.128,.168,.117],[1.287,.195,.134,0,.012],
    [1.361,.214,.134,0,.011],[1.417,.22,.123],[1.462,.197,.096],[1.515,.084,.081]],
    camisa,M.cloth,19)
  m.loft([[1.404,.081,.078,0,.018],[1.473,.071,.081,0,.023],
    [1.525,.062,.063,-.008,.021],[1.591,.068,.074,-.012,.022]],piel,M.skin,14)
  // El cuello abierto sigue el escote. Las dos solapas se apoyan a
  // ambos lados del cordón sin atravesar el volumen de la garganta.
  for(const s of [-1,1]){
    const cuello=[.064*s,1.495,.061],borde=[.054*s,1.441,.127],pico=[.124*s,1.407,.151]
    const centro=[0,1.441,.143],v=[0,1.301,.157]
    m.quad([0,1.499,.094],cuello,borde,centro,piel,M.skin)
    m.tri(centro,borde,v,piel,M.skin)
    m.tri([.094*s,1.419,.13],borde,[0,1.282,.156],pliegue,M.cloth)
    m.tri(cuello,borde,pico,camisa,M.cloth)
    m.tri(cuello,[s*.151,1.451,.078],pico,0xeeeae3,M.cloth)
    m.tri(cuello,[s*.063,1.521,-.015],[s*.151,1.451,.078],pliegue,M.cloth)
    m.tri([.12*s,.899,.112],[.032*s,1.067,.132],[.145*s,.938,.102],pliegue,M.cloth)
    m.tube([s*.048,1.457,.127],[0,1.364,.157],.0025,.0025,antracita,M.metal,4)
  }
  m.ellipsoid(0,1.361,.158,.008,.012,.003,0xce934c,M.metal,7,4)
  for(const [y,z] of [[.928,.141],[1.037,.13],[1.127,.119],[1.227,.144],[1.293,.155]])
    m.ellipsoid(.008,y,z,.007,.007,.003,0xb7aa9c,M.metal,6,4)
}

function manga(m,hombro,codo,mano){
  const corte=entre(hombro,codo,.889)
  m.ellipsoid(...hombro,.085,.081,.094,camisa,M.cloth,11,7)
  m.tube(hombro,codo,.083,.061,camisa,M.cloth,13)
  m.tube(entre(hombro,codo,.656),corte,.081,.074,pliegue,M.cloth,13)
  m.tube(corte,entre(hombro,codo,.946),.077,.075,camisa,M.cloth,13)
  m.ellipsoid(...codo,.056,.055,.057,piel,0,10,5)
  const puente=entre(codo,mano,.36)
  m.tube(codo,puente,.054,.051,piel,0,11,false)
  m.tube(puente,mano,.052,.034,piel,0,11,false)
}

function microfono(m){
  const mano=[.154,1.336,.29]
  manga(m,[.198,1.37,.009],[.307,1.114,.089],mano)
  const base=[.206,1.236,.311],punta=[.085,1.476,.262]
  const parte=(l,r,w,d,c)=>m.tube(entre(base,punta,l),entre(base,punta,r),w,d,c,M.metal,10)
  parte(0,.801,.016,.02,antracita)
  parte(.767,.826,.022,.023,metal)
  parte(.812,.917,.028,.034,antracita)
  m.ellipsoid(...punta,.035,.038,.035,0x44484a,M.metal,11,7)
  parte(.962,.983,.036,.036,metal)
  m.ellipsoid(...mano,.042,.054,.033,piel,0,10,6)
  for(let i=0;i<4;i++){
    const p=entre(base,punta,.313+i*.065)
    m.ellipsoid(p[0]-.008,p[1],p[2]+.021,.028,.011,.014,0xd18c60,0,8,4)
  }
  m.tube([.175,1.356,.291],[.129,1.352,.306],.013,.011,piel,0,7)
}

function saludo(m){
  const codo=[-.471,1.345,.134],mano=[-.633,1.548,.235]
  manga(m,[-.195,1.374,.012],codo,mano)
  m.tube(entre(codo,mano,.794),entre(codo,mano,.865),.041,.039,0x343238,M.leather,10)
  m.tube(entre(codo,mano,.712),entre(codo,mano,.746),.044,.044,0xb88a52,M.metal,9)
  m.at(pose(...mano,.098,.077,.29),()=>{
    m.loft([[-.012,.03,.021],[.033,.043,.028],[.085,.039,.021],[.094,.035,.016]],piel,0,10)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*.021,h=[.149,.164,.174,.159][i],s=[u,.081,0],v=[u*1.72,h,.011]
      m.tube(s,v,.01,.0075,piel,0,7)
      m.ellipsoid(...v,.008,.009,.008,piel,0,6,4)
    }
    m.tube([-.023,.036,.006],[-.077,.087,.033],.016,.009,piel,0,8)
  })
}

// Figura fija sobre una peana de primera fila. La base, la sombra y
// el volumen de paso permanecen en la misma posición en ambas ferias.
export function figuraFerial(world,pista){
  const a=pista[2],p=offset(pista,-2.14,-26.45,a),h=walkLevel(world.city,...p)
  forecourt(world,[...p,a+.277],({m,y,rect})=>{
    m.at(pose(0,h-y,0),()=>{
      m.post(0,-.077,0,.203,.487,antracita,M.metal,30)
      m.post(0,.074,0,.024,.493,0xe6b667,M.metal,30)
      m.post(0,.122,0,.021,.474,0x43565e,M.metal,30)
      letters(m,'La Goleta',[0,.151,.312],[1,0],.469,.074,0xffdd97,(u,v)=>[u,.15,.312-v])
      m.at(pose(0,.142,0),()=>{
        pantalones(m)
        torso(m)
        saludo(m)
        microfono(m)
        m.at(pose(-.014,1.519,.041,.103,.071,-.046),()=>rostro(m))
      })
    })
    rect(0,0,.851,.839,1.98)
  },3,92)
  return p
}
