import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { libre } from './levante-arquitectura.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xece3cd,marmol=0xc6b494,plata=0xbecbcc,bronce=0x6d6143,agua=0xa9dce6,nivel=.654

function paloma(m){
  m.ellipsoid(0,0,0,.142,.144,.339,cal,M.marble,10,5)
  m.tube([0,.034,.127],[0,.214,.245],.103,.084,cal,M.marble,8)
  m.ellipsoid(0,.239,.251,.093,.092,.114,cal,M.marble,8,4)
  m.tube([0,.216,.317],[0,.195,.437],.048,.006,bronce,M.metal,7)
  for(const s of [-1,1]){
    m.ellipsoid(.081*s,.256,.281,.017,.017,.017,0x423e31,M.marble,5,3)
    const p=(u,v,h)=>[s*u,h,v]
    m.tri(p(0,-.183,0),p(.122,-.526,.072),p(0,-.557,.063),marmol,M.marble)
    const raiz=p(.083,.138,.021),ala=p(.444,.061,.288),extremo=p(.732,-.179,.509)
    m.tri(raiz,ala,p(.188,-.302,.083),cal,M.marble)
    m.tri(p(.188,-.302,.083),ala,extremo,cal,M.marble)
    for(let i=0;i<5;i++)m.tube(ala,p(.722-.088*i,-.202-i*.052,.513-i*.072),.049,.011,cal,M.marble,5)
  }
}

function surtidor(m,radio,altura,brazos,origen){
  for(let i=0;i<brazos;i++){
    const a=TAU*i/brazos
    const p=(t,y=0)=>{
      const r=radio*(1-t*.649)
      return [r*Math.cos(a),nivel+(origen-nivel)*(1-t)+4*altura*t*(1-t)+y,r*Math.sin(a)]
    }
    m.post(...p(0,nivel-origen),origen-nivel,.046,bronce,M.metal,7,.029)
    for(let j=0;j<7;j++)m.tube(p(j/7),p((j+1)/7),.023,.022,agua,M.jet,5,false)
    if(i%2===0)m.post(...p(1),.027,.149,0x9be2e4,M.lamp,7)
  }
}

function vaso({m,prop},r){
  m.post(0,-.951,0,1.352,r-.12,0xc0ad8e,M.ashlar,32)
  m.post(0,.327,0,.294,r,marmol,M.marble,36)
  const p=(j,d,y)=>[d*Math.cos(j*TAU/36),y,d*Math.sin(j*TAU/36)]
  for(let j=0;j<36;j++){
    const a=r-.217,b=r+.027
    m.quad(p(j,a,.726),p(j+1,a,.726),p(j+1,b,.726),p(j,b,.726),cal,M.marble,undefined,UP)
    for(const d of [a,b]){
      m.quad(p(j,d,.618),p(j,d,.726),p(j+1,d,.726),p(j+1,d,.618),cal,M.marble,undefined,p(j+.5,d===a?-1:1,0))
    }
  }
  m.post(0,.528,0,nivel-.528,r-.217,0x3f8f95,M.water,36)
  prop(0,0,r,.726)
}

function plaza({m,tree,city,p,on},radio){
  for(let j=0;j<42;j++){
    const pt=(i,r)=>on(r*Math.cos(i*TAU/42),r*Math.sin(i*TAU/42),-.042)
    m.quad(pt(j,radio-.198),pt(j+1,radio-.198),pt(j+1,radio),pt(j,radio),0xe2cca6,M.plaster,undefined,UP)
    m.quad(pt(j,radio),pt(j+1,radio),pt(j+1,radio+1.991),pt(j,radio+1.991),0xd7b88f,M.paving,[0,0,.219,.741],UP)
  }
  for(const s of [-1,1]){
    if(libre(city,...p(4.947*s,.775),.883,2.526,.1))tree(4.947*s,.775,'bench',.85,-s*Math.PI/2)
    const o=tree(4.637*s,-4.271,'tree',5.827)
    if(o)o.copa='jacaranda'
  }
}

function fuente(site,tipo,r){
  const {m}=site
  vaso(site,r)
  if(tipo==='palomas'){
    plaza(site,r)
    m.post(0,nivel,0,2.209-nivel,.506,marmol,M.marble,14,.322)
    for(const h of [.944,2.173])m.post(0,h,0,.176,.591,cal,M.marble,14)
    for(let i=0;i<3;i++)m.at(pose(0,2.52,0,TAU*i/3+.532),()=>{
      m.at(pose(0,0,.418,0,-.148),()=>paloma(m))
    })
    surtidor(m,r-.366,1.089,10,.926)
  }else if(tipo==='bola'){
    m.post(0,nivel,0,1.113-nivel,.626,marmol,M.marble,16,.516)
    m.ellipsoid(0,1.823,0,.848,.848,.848,0x367787,M.marble,22,12)
    for(let i=0;i<3;i++)m.at(pose(0,1.826,0,i*Math.PI/3,0,.23),()=>{
      const p=j=>[.852*Math.cos(j*TAU/24),.852*Math.sin(j*TAU/24),0]
      for(let j=0;j<24;j++)m.tube(p(j),p(j+1),.017,.017,plata,M.metal,5,false)
    })
    surtidor(m,r-.304,.662,8,.868)
  }else if(tipo==='arana'){
    m.post(0,nivel,0,2.189-nivel,.133,plata,M.metal,9)
    m.ellipsoid(0,2.258,0,.319,.175,.319,bronce,M.metal,9,4)
    for(let j=0;j<8;j++)m.at(pose(0,0,0,j*TAU/8),()=>{
      const p=k=>[0,nivel+1.559*(1-k*k),k*(r-.397)]
      for(let i=0;i<10;i++)m.tube(p(i/10),p((i+1)/10),.043,.042,plata,M.metal,6,false)
      m.post(0,2.172,.384,.546,.034,agua,M.jet,6,.018)
    })
    surtidor(m,r-.427,.719,8,.864)
  }else{
    const h=r>2.5?1.902:1.291
    m.post(0,nivel,0,h-nivel,.264,marmol,M.marble,14,.136)
    m.post(0,h,0,.19,.146,cal,M.marble,21,r*.407)
    m.post(0,h+.164,0,.079,r*.397,0x327986,M.water,21)
    m.post(0,h+.24,0,.786,.06,agua,M.jet,7,.032)
    surtidor(m,r-.214,r*.426,8,.857)
  }
}

// Las dos fuentes más encajonadas dejan fuera del vaso tanto las aceras
// de la Fuentecica como el cruce de caminos de la plaza de San Félix.
export function* fuentesNorte(world){
  const {city}=world
  for(const [x,z,a,r,tipo] of [[594.38,-515.87,.1,2.576,'palomas'],[735.8,-871.67,.532,1.893,'bola'],
    [654.07,-878.24,.317,.934,'copa'],[841.7,-1068.56,.576,2.297,'arana'],[947.57,-1205.49,.532,3.349,'copa'],
    [-368.12,-717,0,1.607,'copa']]){
    if(!libre(city,x,z,r*2+.05,r*2+.05,a))continue
    const first=city.streetProps.length
    const {p}=forecourt(world,[x,z,a],site=>fuente(site,tipo,r),12,165)
    settleGarden(city,first)
    if(tipo==='palomas')vistaBarrio(city,'Barrio Alto',{key:'Palomas',description:'Rambla Amatisteros · Las Palomas',
      access:p(2.492,-8.712),carAccess:[606.999,-517.503],face:p(.632,.151),pitch:-.025,hour:15.346})
    yield
  }
}
