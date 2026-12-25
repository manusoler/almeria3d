import { M } from './mesh.js'
import { offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { arboles, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { nozzle } from './familias.js'

const piedra=0xefdcc0,cal=0xfcf1dc,bronce=0x4c6254,hierro=0x2b3937
const plan={
  real:[-97.82,299.73,.3626],local:[-115.5,309,1.598],
  borde:[[-4.53,-47.34],[4.371,-48.218],[13.31,-8.1],[12.52,10.06],[.691,15.578],[-7.779,11.154],[-5.427,-24.03]],
  reducido:[[-8.574,-17.554],[8.574,-17.554],[8.574,6.937],[-8.574,6.937]]
}

// Dos pequeñas composiciones de bulto redondo. Las flores y el seto dejan
// a la vista las peanas desde el eje que va de la fuente a la iglesia.
function madre(m){
  m.box(0,.277,.163,1.518,.698,1.572,0xcfbeaa,M.marble)
  m.box(0,.638,.169,1.603,.111,1.641,cal,M.marble)
  const forma=(x,y,z,w,h,d)=>m.ellipsoid(x,y,z,w,h,d,piedra,M.marble,14,9)
  forma(0,1.467,-.142,.496,.842,.381)
  forma(0,2.139,-.086,.468,.381,.291)
  forma(-.074,2.593,-.057,.288,.427,.291)
  forma(.027,2.487,.046,.26,.282,.299)
  for(const s of [-1,1]){
    const pierna=[s*.569,.861,.522]
    m.tube([s*.212,.934,-.117],pierna,.282,.184,piedra,M.marble,12)
    forma(...pierna,.183,.19,.207)
    m.tube(pierna,[-s*.199,.801,.883],.17,.109,piedra,M.marble,12)
    forma(-s*.277,.787,.913,.193,.094,.1)
    const brazo=[s*.487,1.571,.187]
    m.tube([s*.268,2.203,-.095],brazo,.211,.152,piedra,M.marble,12)
    forma(...brazo,.148,.156,.168)
    m.tube(brazo,[s*.066,1.619+.174*s,.478],.146,.092,piedra,M.marble,12)
    forma(s*.081,1.616+.174*s,.463,.212,.112,.13)
  }
  forma(.104,1.924,.303,.214,.359,.201)
  forma(.206,2.224,.366,.201,.232,.199)
  m.tube([.121,2.172,.414],[-.299,2.421,.209],.099,.071,piedra,M.marble,10)
}

function dominico(m){
  m.box(0,.79,0,.842,1.938,.731,piedra,M.marble)
  m.box(0,1.781,0,.934,.103,.794,cal,M.marble)
  letters(m,'P. BALLARÍN',[0,1.192,.372],[1,0],.728,.121,bronce)
  m.post(0,1.826,0,.334,.298,bronce,M.metal,12,.37)
  m.ellipsoid(0,2.205,-.015,.519,.23,.282,bronce,M.metal,16,8)
  m.post(0,2.232,.057,.342,.192,bronce,M.metal,9,.097)
  m.ellipsoid(0,2.673,.094,.179,.261,.201,bronce,M.metal,14,9)
  m.ellipsoid(0,2.536,.142,.162,.126,.159,bronce,M.metal,11,7)
  m.tube([0,2.702,.268],[0,2.591,.331],.037,.036,bronce,M.metal,7)
  for(const s of [-1,1]){
    m.tube([.034*s,2.134,.264],[.371*s,2.356,.167],.035,.069,bronce,M.metal,8)
    m.ellipsoid(.177*s,2.655,.076,.048,.077,.053,bronce,M.metal,6,6)
  }
}

function surtidor({m,city,prop,x,y,z}){
  const radio=1.744
  m.post(0,-.489,0,.912,radio,piedra,M.ashlar,32)
  m.post(0,.357,0,.17,radio+.08,cal,M.marble,32)
  m.post(0,.483,0,.062,radio-.154,0x378996,M.water,32)
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    nozzle(m,.761*Math.cos(a),.562,.761*Math.sin(a),.686,10+i*.271,y)
  }
  m.post(0,.501,0,.624,.235,cal,M.marble,10,.187)
  m.post(0,1.072,0,.164,.195,piedra,M.marble,16,.508)
  nozzle(m,0,1.245,0,.94,10,y)
  prop(0,0,radio+.084,1.185)
  ;(city.fuentesBarrio??=[]).push({x,z,index:10})
}

function arriate(site,x,l,r,s){
  const w=2.63,z=(l+r)/2,{m,h}=site
  const p=[[x-w/2,l],[x+w/2,l],[x+w/2,r],[x-w/2,r]]
  isla(site,p,0x67854c,.09)
  ribbon(site,p,.347,0x457630,M.grass,.085,true,.358)
  for(const q of [l+1.53,r-1.6])flores(site,[x-.56,q],[x+.56,q+.374],s>0?0xc38f44:0xce795b)
  for(let j=0;j<=4;j++){
    const u=x+s*.697,v=l+(r-l)*(j+.433)/5
    m.ellipsoid(u,h(u,v)+.337,v,.546,.424,.496,j%2?0x537a39:0x566a38,M.grass,8,4)
  }
  return z
}

function paseo(site,borde){
  const {city,h,p,m,a,tree}=site,real=city.survey
  solado(site,borde,0xe9d9c0,M.paving,.029,3.54)
  for(const r of [2.242,2.853])ribbon(site,rueda(0,0,r,32),.157,0xad755a,M.tile,.046,true)
  surtidor(site)
  if(real){
    // Mantener los pies de arbolado ya presentes en el plano de la plaza.
    for(const obj of city.obstacles.scan(-114,251,-77,318)){
      if(obj.type!=='tree' && obj.type!=='palm')continue
      const [u,v]=offset([0,0],obj.x-site.x,obj.z-site.z,-a)
      if(Math.abs(u)>9.7 || v>13.26 || v< -48.1)continue
      obj.y=city.land.base(obj.x,obj.z)+.058
      if(obj.type==='tree'){
        obj.height=Math.min(6.78,obj.height)
        obj.yaw=a
        obj.copa='ficus'
      }
    }
    arboles(site,[[-4.318,-22.926],[-3.73,-29.46],[-3.549,-34.341],[7.512,-10.193],[6.461,-24.668]],'ficus',6.572)
  }else{
    for(const s of [-1,1])arboles(site,[[s*6.06,-2.61],[s*6.06,-13.795],[s*5.743,4.382]],'ficus',6.451)
  }
  const fila=real?[-32.618,-6.216]:[-15.905,-.683]
  for(const s of [-1,1]){
    const x=real?s>0?6.983:-4.117:5.991*s
    const z=arriate(site,x,...fila,s)
    const u=x-.326*s,v=z+(real?.648:.113)
    site.at(u,v,Math.PI*.5*s,s>0?()=>dominico(m):()=>madre(m))
    site.rect(u-.154*s,v,s>0?.883:1.482,s>0?.948:1.571,s>0?2.945:3.027)
    for(const k of (real?[-26.432,-11.418]:[-12.859,-3.713])){
      const banco=x-s*2.077
      tree(banco,k,'bench',.934,Math.PI*.5*-s)
    }
  }
  for(const x of (real?[-.997,4.829]:[-3.621,3.621])){
    const z=real?-33.904:1.792
    if(city.collision(...p(x,z),.435) || city.net.surface(...p(x,z),.354))continue
    m.post(x,h(x,z)-.068,z,.744,.266,cal,M.marble,8,.164)
    m.post(x,h(x,z)+.553,z,.213,.181,hierro,M.metal,8,.128)
    tree(x,z,'lamp',4.942)
  }
  visita(site,'Centro','JardinesMar','Jardines de la Virgen del Mar',real?[2.184,-11.876]:[1.863,-4.756],
    real?[-4.489,-18.95]:[-6.109,-8.374],.023,12.729,['Monumento a la Madre','Padre Ballarín','Jardín de Santo Domingo'])
}

export function plazaVirgen(world){
  plaza(world,plan,paseo,54,258)
}
