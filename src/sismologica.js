import { mappedBlock, districtView } from './parcelas.js'
import { M, Mesh } from './mesh.js'
import { pose, TAU } from './math.js'
import { panel, windowFrame } from './viviendas.js'
import { forecourt } from './forecourt.js'
import { bars } from './precinct.js'
import { letters } from './lettering.js'

const name='Observatorio Geofísico de Almería'
const cream=0xffefcf,white=0xfff9ec,stone=0xbc9770,iron=0x30403a,blue=0x324766

function cups(){
  const m=new Mesh()
  m.post(0,-.153,0,.319,.142,cream,M.metal,10)
  for(let i=0;i<3;i++)m.at(pose(0,0,0,i*TAU/3),()=>{
    m.box(.373,0,0,.753,.068,.071,iron,M.metal)
    m.tube([.766,0,-.188],[.766,0,-.117],.091,.192,white,M.metal,10)
    m.tube([.766,0,-.12],[.766,0,.042],.19,.224,white,M.metal,10)
    m.tube([.766,0,.042],[.766,0,.049],.199,.199,iron,M.rubber,10)
  })
  return m
}

function elevation({m,w,height,level,yaw},central,tower){
  const front=Math.cos(yaw)>.86
  for(const [h,d,c] of [[height-.29,.26,stone],[height-.041,.402,white],[height+.107,.251,cream]]){
    m.box(0,h,0,w+d,.167,d*2,c,M.plaster)
  }
  for(const s of [-1,1])m.box(s*(w/2-.157),height/2-.841,.036,.306,height+1.556,.174,cream,M.plaster)
  const floors=tower?3:2,n=Math.max(1,Math.floor(w/2.659))
  const step=w/n
  if(w<2.117)return
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    // Los dos cuerpos laterales comparten muros con el central.
    const door=central && front && i===1
    const ground=level(x),width=Math.min(1.71,step*.549)
    panel(m,x,ground-1.024,.029,step,1.56,stone,M.ashlar,[0,0,step/3,.61])
    for(let j=0;j<floors;j++){
      const top=(j+1)*height/floors-.441
      const open=door && !j
      const bottom=open?ground-.109:Math.max(top-1.801,ground+.61)
      if(top-bottom<.8)continue
      windowFrame(m,x,bottom,.056,width,top-bottom,407+i*3+j,false,iron)
      for(const s of [-1,1]){
        m.box(x+s*(width*.5+.114),(top+bottom)*.5,.092,.183,top-bottom+.149,.226,white,M.marble)
      }
      m.box(x,top+.137,.117,width+.601,.198,.294,cream,M.plaster)
      if(open){
        m.box(x,bottom+1.027,.179,.063,2.091,.137,cream,M.metal)
        m.box(x,top+.328,.408,width+.79,.258,.893,white,M.plaster)
      }else if(j===1 && front && central){
        m.box(x,bottom,.514,width+.79,.248,1.09,white,M.marble)
        m.at(pose(x,bottom+.132,1),()=>{
          bars(m,width+.6,0,0,.926,iron,.121)
          for(const s of [-1,1])m.at(pose(s*(width*.5+.3),0,-.413,Math.PI/2),()=>bars(m,.894,0,0,.926,iron))
        })
      }else panel(m,x,bottom,.184,width,.569,iron,M.rail,[0,0,width,1])
    }
  }
  if(central && front){
    m.box(0,height+.691,.012,w+.18,1.137,.25,white,M.marble)
    m.box(0,height+1.242,.062,w+.32,.106,.423,stone,M.plaster)
    letters(m,'OBSERVATORIO GEOFÍSICO',[0,height+.707,.154],[1,0],w-.216,.878,blue)
  }
}

function garden({m,tree,city,p,at,rect,patch}){
  patch(-1.37,2.79,4.128,25.9,0xeee1c6,M.tile)
  patch(4.01,-7.39,15.92,4.34,0xd1bb93,M.tile)
  for(const u of [-4.06,1.291]){
    if(!city.site(...p(u,12.41),.873,.893,.035,0))continue
    at(u,12.41,0,()=>{
      m.box(0,1.042,0,.609,2.82,.614,cream,M.plaster)
      m.box(0,2.418,0,.815,.18,.806,white,M.marble)
      m.post(0,2.521,0,.326,.153,iron,M.metal,8)
      m.ellipsoid(0,2.789,0,.236,.297,.236,0xffe6bc,M.lamp,10,6)
    })
    rect(u,12.41,.648,.648,2.82)
    for(let j=0;j<4;j++){
      const x=u+Math.sign(u)*(2.284+j*4.078)
      const q=p(x,12.41)
      if(!city.site(...q,4.063,.31,.035,0) || city.objectAt(...q,2.03))break
      at(x,12.41,0,()=>{
        m.box(0,.098,0,4.09,.976,.311,stone,M.plaster)
        m.box(0,.543,0,4.083,.165,.386,cream,M.marble)
        bars(m,4.08,0,.638,1.221,iron)
        m.box(Math.sign(u)*1.97,.92,0,.138,2.23,.158,iron,M.metal)
      })
      rect(x,12.41,4.078,.316,1.98)
    }
  }
  for(const [x,z,h] of [[-8.963,-2,11],[-12.61,8.52,9.94],[13.84,-1,12],[10.61,7.87,9.37]]){
    tree(x,z,'palm',h)
    tree(x+Math.sign(x)*2.662,z-3.239,'tree',5.49)
  }
  tree(-5.537,4.92,'bench',.84,Math.PI/2)
  tree(5.62,4.26,'bench',.84,-Math.PI/2)
}

export function* observatory(world){
  const central=mappedBlock(world,413.03,-1392.71,name,{height:7.151},site=>elevation(site,true,false))
  if(!central)return
  yield
  mappedBlock(world,422.74,-1392.5,name,{height:6.95},site=>elevation(site,false,false))
  const tower=mappedBlock(world,405.99,-1393.02,name,{height:10.15},site=>elevation(site,false,true))
  yield
  if(tower){
    const x=405.99,z=-1393.02
    const site=forecourt(world,[x,z,.035],({m})=>{
      m.post(0,10.122,0,3.319,.093,iron,M.metal,8,.057)
      for(const a of [-1,1])m.tube([0,13.058,0],[1.05*a,10.107,1.883*a],.022,.022,iron,M.metal,4)
      m.box(0,10.549,1.938,1.841,.865,1.536,white,M.metal)
      for(let j=0;j<6;j++)panel(m,0,10.207+j*.116,2.73,1.657,.038,iron)
      m.ellipsoid(0,10.989,1.94,.691,.378,.698,white,M.metal,12,6)
    },20,572)
    const y=site.y+13.492
    world.movingPart(cups(),x,z,211,t=>pose(x,y,z,4.52*t+.726*Math.sin(1.89*t+x)))
  }
  forecourt(world,[413,-1377,.035],garden,42,472)
  districtView(world.city,'Los Ángeles','La Sismológica',[410.25,-1368.86],[409.16,-1388.57],-.18)
}
