import { mixedSwings } from './columpios.js'
import { M } from './mesh.js'
import { pose, TAU, offset } from './math.js'
import { slide } from './parks.js'
import { ribbon, paving } from './suelo.js'
import { letters } from './lettering.js'
import { flores, isla, senda, visita } from './plazas.js'

const lime=0x75b932,rail=0x415344,green=0x31824b,blue=0x2271bb,metal=0xa9ada9,red=0xe25138

function spot(site,u,v,r1,r2,c,t){
  const ring=Array.from({length:20},(_,i)=>[u+Math.cos(i*TAU/20)*r1,v+Math.sin(i*TAU/20)*r2])
  paving(site,ring,c,M.rubber,t)
}

function tower(site,u,v,a,h){
  const {m,at,prop,rect}=site
  at(u,v,a,()=>{
    for(const s of [-1,1]){
      for(const d of [-1,1]){
        m.post(.732*s,-.41,.648*d,h+1.516,.064,rail,M.metal,7)
        m.ellipsoid(.732*s,h+1.107,.648*d,.075,.039,.075,0x346bbc,M.rubber,7,4)
      }
      m.box(.717*s,h+.467,0,.082,.936,1.321,lime,M.metal)
      m.box(.717*s,h+1.01,0,.069,.096,.983,lime,M.metal)
      for(const d of [-1,1])m.box(.717*s,h+1,.368*d,.071,.188,.161,lime,M.metal)
      m.tube([.49*s,h,-.633],[.49*s,-.236,-2.564],.043,.044,rail,M.metal,7)
    }
    m.box(0,h-.05,0,1.52,.109,1.4,rail,M.rubber)
    for(let i=0;i<6;i++)m.box(0,h*(i+1)/7,-2.23+.251*i,1.042,.052,.245,i%2?lime:0x80967d,M.metal)
    for(const s of [-1,1])m.tube([.582*s,h+.881,-.667],[.582*s,.721,-2.514],.049,.049,rail,M.metal,7)
    slide(m,0,h,.634,2.911,0,slate)
  })
  const dest=offset([u,v],0,1.956,a),ladder=offset([u,v],0,-1.546,a)
  rect(u,v,1.49,1.404,h+.897,a)
  rect(...dest,1.33,2.829,h,a)
  rect(...ladder,1.081,1.864,h,a)
  for(const s of [-1,1])prop(...offset([u,v],.73*s,.65,a),.086,h+1)
}

const slate=0x5d6e76
export function elenaPezzi(site){
  const {m,tree,patch,at,rect,prop}=site
  // Around 214 square metres. Keep the two paths under the trees
  // connected to the opening between the buildings.
  patch(2,-26.134,27.717,9.366,0xd2c7af,M.tile,-.088)
  patch(1.71,-40.114,12.013,17.832,green,M.grass,-.064)
  spot(site,.756,-40.872,5.01,8.162,blue,-.051)
  spot(site,.7,-36.694,4.467,2.414,red,-.039)
  spot(site,.31,-42.582,3.417,1.738,red,-.036)
  mixedSwings(site,1.36,-47.351,metal,metal)
  tower(site,-2.132,-39.609,-Math.PI*.5,1.685)
  tower(site,3.965,-36.2,0,1.178)
  tower(site,-1.613,-34.617,Math.PI*.5,1.291)
  at(.719,-43.273,0,()=>{
    m.post(0,-.168,0,.391,.29,rail,M.metal)
    m.post(0,.179,0,.128,1.006,red,M.rubber,18)
    m.post(0,.278,0,.069,.897,lime,M.rubber,18)
    for(let i=0;i<3;i++)m.at(pose(0,0,0,i*TAU/3),()=>{
      for(const s of [-1,1])m.post(s*.321,.31,.663,.493,.033,rail,M.metal)
      m.tube([-.324,.813,.663],[.325,.813,.663],.037,.037,rail,M.metal,8)
    })
  })
  prop(.719,-43.273,.938,.839)
  for(const u of [-5.62,9.17]){
    patch(u,-40.077,2.418,20.35,0xddd3c1,M.tile,-.057)
    for(const v of [-40.166,-45.14])tree(u+.446*Math.sign(u),v,'bench',.74,u<0?-Math.PI*.5:Math.PI*.5)
  }
  ribbon(site,[[-6.3,-30.46],[-6.8,-47.53],[-8.26,-62.05]],2.793,0xd1c9b9,M.tile,-.026)
  ribbon(site,[[9.16,-30.47],[12.109,-45.9],[8.95,-68.86]],3.218,0xd1c9b9,M.tile,-.027)
  for(const x of [-10.91,13.914])for(let i=0;i<6;i++)tree(x+.765*Math.sin(5.091*i),-33.934-6.107*i,'tree',7.9+1.599*Math.cos(i))
  for(let i=0;i<6;i++)tree(6.6-2.899*i,-54.104+2*Math.cos(i),'tree',8.4)
  at(-4.329,-31.903,0,()=>{
    for(const s of [-1,1])m.post(s*.592,-.367,0,2.033,.036,metal,M.metal,9)
    m.box(0,1.127,0,1.307,.946,.093,metal,M.metal)
    m.box(0,1.128,.045,1.265,.906,.019,0xf2eee3,M.plaster)
    m.box(0,1.328,.059,1.241,.163,.012,0x256188,M.plaster)
    letters(m,'ALMERÍA CIUDAD',[0,1.493,.062],[1,0],1.132,.119,0x9f3240)
    letters(m,'ELENA PEZZI',[0,1.331,.069],[1,0],1.113,.124,0xf4efe4)
    for(let i=0;i<8;i++){
      const x=-.529+i*.151
      m.box(x,1.126,.067,.102,.107,.015,i%3?0xb94129:0x265473,M.plaster)
      for(let j=0;j<4;j++)m.box(x,.792+j*.061,.067,.109,.011,.015,slate,M.plaster)
    }
  })
  rect(-4.329,-31.903,1.307,.125,1.646)
  // El paseo bajo las copas conecta los dos ramales, con un acceso
  // por el norte que desemboca en el sendero de la plaza.
  senda(site,[[-7.229,-52.41],[-8.26,-62.05],[-8.63,-68.93],[-7.43,-73.17]],2.835)
  senda(site,[[11.058,-53.62],[8.95,-68.86],[9.384,-74.56]],3.218)
  senda(site,[[-8.362,-65.154],[.213,-65.722],[9.64,-66.03]],3.121,0xdfd5c1,M.paving,.051)
  isla(site,[[-5.532,-58.163],[-5.965,-62.884],[6.687,-63.351],[5.347,-57.187],[-.647,-57.142]])
  for(const x of [-3.685,3.985])tree(x,-60.501,'palm',9.69+x*.238)
  flores(site,[-5.132,-61.979],[5.815,-62.489],0xe4944d)
  for(const x of [-3.254,4.026])tree(x,-68.35,'bench',.84,Math.PI)
  for(const x of [-10.91,12.41])tree(x,-67.064,'lamp',5.39)
  visita(site,'San Miguel','Pezzi','Plaza Elena Pezzi',[3.944,-25.108],[-1.761,-41.244],-.031,12.24,
    ['Villa Pepita','Parque Elena Pezzi'])
}
