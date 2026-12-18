import { M, UP } from './mesh.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'

function canopy(site,depth,span,sun){
  const {m,prop,soffit}=site,steel=0x9ca097
  const p=(u,v,t=0)=>site.on(u,v,3.073+t+(sun?-.109*v:.081*Math.abs(v)))
  const n=Math.floor(span/5.15),gap=span/n
  for(let i=0;i<=n;i++){
    const u=i*gap-span/2
    m.tube(site.on(u,0,-.331),p(u,0),.108,.104,steel,M.metal,6)
    prop(u,0,.127,3.06)
    for(const s of [-1,1]){
      const v=depth*s/2
      m.tube(p(u,0,-.105),p(u,v,-.105),.101,.079,steel,M.metal,5)
      m.tube(p(u,0,-.939),p(u,v*.471,-.154),.057,.072,0x899093,M.metal,5)
      if(!i)continue
      const x=u-gap
      m.quad(p(x,v),p(u,v),p(u,0),p(x,0),0xe1dfd7,M.metal,undefined,UP)
      m.quad(p(x,v),p(u,v),p(u,v,-.196),p(x,v,-.196),steel,M.metal)
      if(sun){
        for(let l=0;l<4;l++)for(let j=0;j<2;j++){
          const a=x+l*gap/4+.036,b=a+gap/4-.066
          const c=v*j*.5+s*.022,d=c+v*.5-s*.044
          m.quad(p(a,c,.033),p(b,c,.033),p(b,d,.033),p(a,d,.033),0x293f5a,M.glass,undefined,UP)
        }
      }
    }
  }
  soffit(0,0,span,depth,sun?2.395:2.86)
}
function bays(world,x,z,turn,n,solar=false){
  forecourt(world,campusFrame(x,z,turn),site=>{
    const span=n*2.568
    site.patch(0,0,span+.983,solar?14.83:16.68,0xbbb5af,M.road,-.078,7.53)
    for(const s of [-1,1])site.bays(0,2.658*s,s<0?0:Math.PI,n,2.568,solar?.613:.57)
    canopy(site,10.407,span,solar)
  },n*1.3+6,287)
}

export function campusParking(world){
  for(const [x,z,n] of [[-77.156,147.226,32],[-82.81,166.773,28],[-85.35,186.036,26],[-91.767,204.592,21]])bays(world,x,z,.0123,n)
  for(const x of [254.748,322.16])for(let i=0;i<5;i++){
    bays(world,x,-214.096+15.19*i-(x-221)*.0061,-.0056,23,true)
  }
  for(const v of [-214.141,-199.156])bays(world,171.79,v,.0067,14,true)
  forecourt(world,campusFrame(3.017,-240.318),({tree,patch})=>{
    patch(0,-9,6.3,36.184,0xf6e1ba,M.tile,-.012)
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const u=s*(6+(i%3)*3.822)
      tree(u,-17.721+i*4.276,i%3===0?'palm':'tree',i%3===0?8.2:4.751)
    }
  },33,321)
}
