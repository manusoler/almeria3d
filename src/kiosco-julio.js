import { letters } from './lettering.js'
import { paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, pose } from './math.js'
import { M } from './mesh.js'
import { paving, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'
import { barra as estantes } from './zapillo-barrio-escaparates.js'

const carbon=0x32353a,gris=0x777e81,marfil=0xf2eee3,lona=0xd0cec7,laton=0xd1a268

function barra(m,b,city,detalle){
  return volumen(m,b,city,marfil,({i,w,wall,low})=>{
    const h=b.height
    wall(-w*.5,w*.5,low,h,gris,M.metal)
    if(i===2 || i===3){
      m.box(0,.202,.036,w,.631,.153,0xab9d8e,M.ashlar)
      paño(m,0,1.643,.043,w-.536,.84,0x434547,M.shutter,[0,0,w/2,.936])
      if(detalle)for(let k=0;k<8;k++)m.box(0,1.265+k*.112,.093,w-.394,.052,.113,gris,M.metal)
      return
    }
    const a=w/2-1.465
    paño(m,0,1.249,.055,w-.187,2.565,0x523d2d,M.iroko)
    paño(m,(w/2+a)/2,1.266,.072,w/2-a,2.548,0x494138,M.window)
    if(detalle)m.at(pose(0,.026,.016),()=>estantes(m,(a-w/2)/2,a+w/2-.078,2.428,1))
    for(const x of [-w/2+.088,a,w/2-.088])m.box(x,1.255,.093,.132,2.605,.15,carbon,M.metal)
    m.box((a-w/2)/2,.474,.153,a+w/2,.972,.269,0x997d6b,M.iroko)
    m.box((a-w/2)/2,.995,.251,a+w/2,.129,.604,marfil,M.marble)
    m.box(0,2.589,.185,w,.341,.358,carbon,M.metal)
    letters(m,'K18J',[0,2.584,.38],[1,0],.868,.272,marfil,null,M.backlit)
    if(!detalle)return
    for(let j=0;j<4;j++){
      const x=-w/2+.658+j*.653
      m.post(x,1.059,.304,.019,.216,marfil,M.marble,10)
      m.box(x,1.101,.304,.391,.022,.021,laton,M.iroko)
      for(let k=-1;k<=1;k++)m.box(x+k*.088,1.119,.299,.083,.086,.084,k?0xa95931:0x9a8b48,M.plaster)
      m.box(x,2.171,.377,.027,.461,.032,carbon,M.metal)
      m.post(x,1.936,.377,.145,.143,0xffdb94,M.lamp,8,.073)
    }
  },b.height,gris)
}

// Bastidores de aluminio, paños plegados a los lados, estores recogidos
// a distinta altura y la franja de vinilo que se ve desde Santos Zárate.
function cerramiento(site,x,z,w,giro,n,abierto=false){
  const {m,h,rect}=site
  rect(x,z,w,.077,2.827,giro)
  m.at(pose(x,h(x,z),z,giro),()=>{
    for(let j=0;j<=n;j++)m.box(w*(j/n-.5),1.49,0,.074,2.937,.092,carbon,M.metal)
    const alto=abierto?.256:1.021
    m.box(0,2.906-alto/2,.026,w,alto,.079,lona,M.cloth)
    m.box(0,2.889-alto,.039,w,.048,.109,gris,M.metal)
    m.box(0,.258,.019,w,.359,.064,gris,M.metal)
    m.box(0,1.059,.033,w,.215,.062,0xb7bdbb,M.metal)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      letters(m,'K18J',[u,1.064,.077],[1,0],.476,.161,carbon)
    }
  })
}

function cubierta(site,x,z,w,d){
  const {m,h,soffit}=site
  const y=h(x,z)+2.855
  m.box(x,y+.044,z,w,.192,d,carbon,M.metal)
  m.box(x,y+.138,z,w-.19,.158,d-.177,lona,M.cloth)
  for(const s of [-1,1])m.box(x+s*w/2,y-.027,z,.116,.221,d+.037,gris,M.metal)
  for(let i=0;i<5;i++)m.box(x+w*(i*.215-.43),y-.093,z,.086,.123,d,gris,M.metal)
  soffit(x,z,w,d,y-.157)
}

export function kioscoJulio(site){
  const {city,m,p,h,rect,tree}=site
  const points=[[30.732,-4.759],[36.28,-4.759],[36.28,-10.07],[30.732,-10.07]].map(q=>p(...q))
  if(points.some(q=>city.collision(...q,.482) || city.net.surface(...q,.47,true)))return
  const suelo=[[29.763,-.415],[46.465,-.415],[46.465,-11.78],[29.763,-11.78]]
  paving(site,suelo,0xd4bfad,M.tile,.066,2.917,[],1.14)
  surface(site,suelo,.067)
  city.addBuilding({points,height:3.244,type:'kiosk',levels:1},bounds(points))
  const b=city.buildings.at(-1)
  b.modelo=barra
  const local=alta(city,b,0,.053,5.495,'food','Kiosco 18 de Julio','',null,'Plaza de la Concordia')
  local.aliases='Quiosco 18 de Julio K18J'
  cubierta(site,35.467,-5.474,10.431,9.633)
  cerramiento(site,30.526,-2.837,3.862,Math.PI/2,3)
  cerramiento(site,32.235,-.906,3.418,0,2)
  cerramiento(site,39.073,-.906,2.769,0,2,true)
  cerramiento(site,40.46,-2.245,2.678,-Math.PI/2,2,true)
  cerramiento(site,38.364,-10.023,4.181,Math.PI,3)
  cerramiento(site,40.46,-8.828,2.395,-Math.PI/2,2,true)
  rect(40.44,-5.64,.121,.121,3.039)
  m.box(40.44,h(40.44,-5.64)+1.443,-5.64,.119,2.998,.119,gris,M.metal)
  m.box(35.5,h(35.5,-.621)+2.92,-.621,4.84,.517,.123,carbon,M.metal)
  letters(m,'KIOSCO 18 DE JULIO',[35.5,h(35.5,-.62)+2.929,-.543],[1,0],4.039,.332,marfil,null,M.backlit)
  const mesas=[[32.141,-2.682],[38.918,-2.657],[38.418,-7.325],[44.17,-8.768],[44.117,-5.304],[44.241,-2.105]]
  for(const [j,t] of mesas.entries()){
    const seat=mesaCalle(site,...t,0,j+1,null,gris,.093)
    if(j===1)local.mesa=seat
  }
  for(const [x,z] of [[47.63,-9.438],[49.347,-4.733],[46.944,-.561],[41.81,-10.638]]){
    const arbol=tree(x,z,'tree',8.649)
    if(arbol)Object.assign(arbol,{copa:'ficus',poda:true,anchoCopa:3.843})
  }
}
