import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { forecourt, broadleaf } from './forecourt.js'
import { paving, surface } from './suelo.js'
import { SURFACE } from './terrain.js'
import { letters } from './lettering.js'
import { sheet } from './precinct.js'
import { parishName } from './nueva-plan.js'
import { nave, walls } from './nave-montserrat.js'

const brick=0xffe6bc,cream=0xfff1d8,iron=0x303036,grit=0xc9ae91
const red=0x992d23,gold=0xe7b56a,wood=0x70442f
const gate=20.24,fence=17.88

// La linterna se eleva sobre el cruce de dos brazos de 17,8 m. En este
// marco +Z apunta a la avenida y el fondo de la cabecera queda al sur.
export function* montserrat(world,plan){
  const [x,z,a]=plan.parish,{city}=world,level=city.land.base(x,z)+(city.survey?.411:.23)
  city.land.platform(x,z,18.55,21.32,a,6.65,level)
  const {p}=forecourt(world,plan.parish,site=>{
    enclosure(site)
    walls(site)
    roof(site)
    lantern(site)
  },35,935)
  yield
  const {aisles}=forecourt(world,plan.parish,nave,26,283)
  yield
  forecourt(world,plan.parish,site=>{
    planting(site)
    const edge=u=>[u,((city.survey?50.86:50.9)-z-u*Math.sin(a))/Math.cos(a)]
    const way=[[-2.35,gate],[2.35,gate],edge(4.47),edge(-4.47)]
    city.land.paint([[-fence,gate],[fence,gate],edge(fence),edge(-fence)].map(q=>p(...q)),SURFACE.plaza)
    paving(site,way,0xe6d6c6,M.tile,.014,3.8,[],.97)
    surface(site,way,.014)
  },32,235)
  const street=p(0,27.56),carAccess=city.survey?[966,43]:[949.2,42]
  plan.angles.push(
    {key:'Montserrat',description:parishName,access:street,face:p(0,0),pitch:-.243,carAccess},
    {key:'Nave',description:'Nave de Montserrat',access:p(0,8.87),face:p(0,-9),pitch:-.136,carAccess,
      activityInfo:{id:'Montserrat',group:'culture',icon:'church',title:'Recorrer la iglesia de Montserrat',
        venue:'Padre Méndez · Nueva Andalucía',aliases:'templo parroquia vidrieras reloj linterna nave',
        hint:'Mira hacia la linterna desde el centro de la nave. Sal por la puerta de madera para ver el reloj desde la avenida.'}})
  plan.church={p,level,gate,aisles}
}

// La pared por debajo de la reja continúa hasta el terreno incluso en
// las dos esquinas que dan a las calles laterales, a distinta altura.
function enclosure({m,rect,city,p,a,y}){
  m.box(0,-.483,-.25,2*fence,.966,2*(gate+.25),0xe4d7bf,M.marble)
  m.floor(0,.009,-.25,2*fence-.1,2*gate+.4,0xeedbc1,M.tile,[0,0,13,16])
  city.addStep(...p(0,-.25),2*fence,2*(gate+.25),a,y+.009)
  m.floor(0,.018,16.98,5.07,6.574,cream,M.marble,[0,0,3,4])
  for(const s of [-1,1])m.floor(s*2.41,.026,16.98,.162,6.568,red,M.marble)
  function span(x,z,w,turn){
    rect(x,z,w,.263,2.184,turn)
    m.at(pose(x,0,z,turn),()=>{
      m.box(0,-.341,0,w,1.43,.284,grit,M.marble)
      for(const s of [-1,1]){
        const v=s*.131
        m.quad([-w/2,.34,v],[w/2,.34,v],[w/2,.728,v],[-w/2,.728,v],
          brick,M.buffBrick,[0,0,w/3.3,.13],[0,0,s])
      }
      m.box(0,.542,0,w,.372,.239,brick,M.plaster)
      m.box(0,.724,0,w,.071,.32,grit,M.marble)
      const n=Math.ceil(w/4.13),step=w/n
      for(let i=0;i<n;i++){
        const l=-w/2+i*step
        m.box(l,1.097,0,.168,2.194,.206,iron,M.metal)
        m.post(l,2.193,0,.18,.097,iron,M.metal,4,0)
        for(let j=1;j<16;j++){
          const u=l+j*step/16
          sheet(m,u,.73,0,.032,1.42,iron)
          if(j%2)m.tri([u-.054,2.061,0],[u+.054,2.061,0],[u,2.17,0],iron)
        }
      }
      for(const h of [.84,1.694,2.018])m.box(0,h,0,w,.044,.052,iron,M.metal)
    })
  }
  for(const s of [-1,1]){
    span(s*fence,-.25,gate*2+.5,Math.PI/2)
    span(s*(fence+2)/2,gate,fence-2,0)
    rect(s*2.17,gate,.43,.474,2.56)
    rect(s*1.93,gate-.96,.096,2.018,2.31)
    m.box(s*2.17,1.11,gate,.443,2.583,.472,cream,M.marble)
    m.box(s*2.17,2.414,gate,.538,.093,.554,cream,M.plaster)
    m.at(pose(s*2.17,2.461,gate,Math.PI/4),()=>m.post(0,0,0,.243,.357,grit,M.plaster,4,0))
    m.at(pose(s*1.93,0,gate-.96,Math.PI/2),()=>{
      m.box(0,.322,0,1.97,.45,.075,iron,M.metal)
      for(let i=-6;i<=6;i++)m.box(i*.157,1.34,0,.032,1.683,.045,iron,M.metal)
      for(const h of [.535,1.25,2.043])m.box(0,h,0,1.98,.06,.062,iron,M.metal)
      for(let i=-4;i<=4;i++)m.ellipsoid(i*.214,1.25,0,.058,.074,.04,gold,M.metal,6,3)
    })
  }
  span(0,-gate-.5,2*fence,Math.PI)
  m.box(2.17,1.884,gate+.251,.288,.224,.036,iron,M.metal)
  letters(m,'24',[2.17,1.89,gate+.282],[1,0],.24,.204)
  m.box(-2.17,1.35,gate+.245,.319,.433,.026,0x96663a,M.metal)
  for(let i=0;i<6;i++)sheet(m,-2.17,1.24+i*.044,gate+.268,i===5?.137:.233,.013,cream)
}

function planting({m,rect,tree,y}){
  for(const s of [-1,1]){
    for(const z of [-8.71,-4.337,1.17,6.54,12.7]){
      const o=z===12.7?tree(11.98*s,z,'tree',6.847):tree(s*15.89,z,'cypress',5.51+Math.sin(z)*.887)
      if(o)o.y=y+.267
    }
    for(const [x,z,w,d] of [[10.26,17.74,13.5,2.87],[11.74,12.475,3.737,4.45],[15.85,-1.34,1.493,22.26]]){
      const u=s*x
      m.box(u,.127,z,w,.248,d,grit,M.marble)
      m.box(u,.254,z,w-.19,.041,d-.19,0x7d673d,M.dirt)
      rect(u,z,w,d,.287)
    }
    for(let i=0;i<6;i++){
      const u=s*(4.67+i*2.12)
      m.at(pose(u,.286,17.83),()=>broadleaf(m,i+154*s,.95+i%2*.36,0))
      for(const d of [-.637,.346]){
        m.ellipsoid(u+d,.336,18.623,.583,.287,.368,i%2?0x658231:0x556c33,M.grass,7,4)
        m.ellipsoid(u+d,.557,18.635,.263,.128,.211,i%3?0xffba70:0xed6160,M.plain,6,3)
      }
    }
    for(const [x,z] of [[6.94,15.179],[15.42,14.31],[14.68,-11.66]]){
      m.at(pose(x*s,.01,z),()=>broadleaf(m,230+x*s,1.247))
      rect(x*s,z,.941,.941,1.251)
    }
  }
}

// Los anillos son [semiancho, cota, distancia al centro]. Los cuatro
// faldones se tocan en las limatesas hasta la cruz de la planta baja.
const rings=[[9.64,4.422,9.64],[6.523,5.985,6.523],[4.438,7.53,4.438],[1.483,14.38,1.483]]
function roof({m,rect}){
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    const deep=i===2,end=deep?20.72:14.86
    const base=deep?[7.04,3.855,end]:[9.64,3.855,end]
    const profile=[base,...rings]
    const pt=(row,t,h=0)=>[row[0]*t,row[1]+h,row[2]]
    for(let k=1;k<profile.length;k++){
      const l=profile[k-1],r=profile[k]
      const len=Math.hypot(l[1]-r[1],l[2]-r[2]),n=Math.round((l[0]+r[0])/.245)
      m.quad(pt(l,-1),pt(l,1),pt(r,1),pt(r,-1),0xbc8672,M.brick,[0,0,(l[0]+r[0])/3.09,len/3.09])
      for(let j=1;j<n;j++){
        const u=j*2/n-1
        m.tube(pt(l,u,.009),pt(r,u,.009),.043,.034,j%4?0x945950:0x9c6755,M.plaster,4,false)
      }
      if(k>1)m.tube(pt(l,1,.046),pt(r,1,.046),.091,.084,0xac705b,M.plaster,7)
      else for(const s of [-1,1])m.tube(pt(l,s),pt(r,s),.101,.102,red,M.metal,6)
      // Desde el interior se ve el trasdós, dividido por correas de madera.
      m.quad(pt(l,1,-.148),pt(l,-1,-.148),pt(r,-1,-.148),pt(r,1,-.148),0xc09165,M.iroko,[0,0,9,3])
      for(let j=-4;j<=4;j++)m.tube(pt(l,j/4,-.157),pt(r,j/4,-.157),.072,.066,wood,M.iroko,5,false)
      m.box(0,r[1]-.175,r[2],r[0]*2,.133,.167,wood,M.iroko)
    }
    m.box(0,3.744,end,2*base[0]+.167,.241,.205,red,M.metal)
    m.box(0,3.576,end-.316,2*base[0],.124,.781,cream,M.plaster)
    for(const s of [-1,1]){
      const x=s*(base[0]-.921),z=deep?20.275:14.19
      m.tube([x,3.151,z],[x,3.695,end-.091],.064,.064,iron,M.metal,7)
      m.post(x,0,z,3.21,.064,iron,M.metal,7)
      for(let j=0;j<3;j++)m.post(x,.336+j*1.375,z,.073,.092,grit,M.metal,8)
      rect(...offset([0,0],x,z,i*Math.PI/2),.148,.148,3.215)
    }
  })
}

function lantern({m,x,y,z,a,world}){
  m.box(0,14.37,0,3.04,.214,3.04,iron,M.metal)
  m.box(0,16.893,0,1.971,.155,1.971,iron,M.metal)
  m.box(0,16.975,0,2.164,.078,2.164,grit,M.metal)
  m.box(0,18.273,0,.105,2.68,.105,iron,M.metal)
  for(const t of [0,Math.PI/2])m.at(pose(0,18.717,0,t),()=>m.box(0,0,0,1.32,.102,.107,iron,M.metal))
  m.post(0,14.47,0,.55,.405,0x90612d,M.metal,14,.241)
  m.post(0,14.444,0,.114,.449,gold,M.metal,14)
  for(let i=0;i<4;i++){
    const turn=i*Math.PI/2
    m.at(pose(0,0,0,turn),()=>{
      m.tube([.841,14.4,.841],[.697,16.855,.697],.083,.076,iron,M.metal,6)
      for(let j=-7;j<8;j++)m.box(j*.198,14.873,1.46,.022,.821,.026,iron,M.metal)
      for(const h of [14.562,15.211,15.274])m.box(0,h,1.46,2.968,.039,.037,iron,M.metal)
      m.box(1.46,14.905,1.46,.069,.947,.069,iron,M.metal)
      const dial=15.98
      m.tube([0,dial,.686],[0,dial,.823],.739,.739,iron,M.metal,36)
      m.tube([0,dial,.821],[0,dial,.85],.659,.659,0xfff3d9,M.lamp,36)
      for(let j=0;j<12;j++){
        const angle=TAU*j/12
        m.at(pose(0,dial,0,0,0,angle),()=>m.box(0,.536,.864,j%3?.031:.06,.125,.023,iron,M.metal))
      }
      m.tube([0,dial,.843],[0,dial,.966],.061,.052,iron,M.metal,8)
      world.clock(x,y+dial,z,.914,a+turn,.66)
    })
  }
}
