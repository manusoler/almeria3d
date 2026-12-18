import { M } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { seal } from './ual-plaza.js'
import { chalk,grey,glazing,nameplate,institute,entryFrame } from './academic.js'
import { crown } from './landscape.js'
import { agave } from './nature.js'
import { frontage,prism } from './facade.js'

export const rectorateFrame=campusFrame(302.996,29.52,.0386)
const aluminium=0x9c9b8e,basalt=0x363735

function shade(m,width){
  for(let i=0;i<3;i++){
    const bottom=3.575+i*3.86,top=bottom+3.839
    m.at(pose(0,bottom,-.653),()=>glazing(m,width,3.442,Math.ceil(width/1.351),.178,basalt,0x405063))
    m.box(0,top-.134,-.51,width,.291,1.04,basalt,M.metal)
    m.quad([-width/2,bottom,0],[width/2,bottom,0],[width/2,top,0],[-width/2,top,0],
      aluminium,M.briseSoleil,[0,0,width,3.86],[0,0,1])
    if(i===2)m.box(0,top+.128,-.236,width,.287,.694,0xbcbaac,M.metal)
  }
  const spans=Math.ceil(width/2.95)
  for(let j=0;j<=spans;j++)m.box((j/spans-.5)*width,9.37,-.068,.064,11.67,.393,grey,M.metal)
}

function auditorium(site){
  const {m,rect,soffit}=site
  site.volume([[27.26,7.618],[60.43,7.618],[60.43,51.58],[26.416,51.459],[23.878,37.873]],-1.153,8.482,0xf5ebd7,M.plaster)
  m.at(pose(41.832,8.43,43.642,0,-.153),()=>{
    m.box(0,.274,0,39.749,.91,18.42,0xdbc699,M.plaster)
    m.box(0,.03,9.316,39.879,.469,.476,0xae916d,M.iroko)
  })
  // Double-height glass foyer under the large folded canopy.
  for(const [p,q] of [[[22.47,6.544],[22.425,36.31]],[[22.425,36.31],[26.416,51.459]]]){
    frontage(m,p,q,(w,a)=>{
      m.at(pose(0,-.969,0),()=>glazing(m,w,9.55,Math.ceil(w/2.181),0,aluminium,0x344452))
      for(const h of [2.651,6.934])m.box(0,h,.14,w,.144,.261,aluminium,M.metal)
      m.box(0,8.81,2.679,w+1.6,.676,6.518,0xdbc294,M.iroko)
      m.box(0,8.954,5.935,w+1.9,.317,.453,chalk,M.metal)
      rect((p[0]+q[0])/2,(p[1]+q[1])/2,w,.288,8.68,a)
      for(let i=0;i<5;i++)m.box((i-2)*w*.196,8.452,3.245,.314,.048,.314,0xffcf93,M.lamp)
    })
  }
  soffit(19.775,21.441,6.314,31.539,8.379)
  for(const v of [10.33,21.58,32.984]){
    m.post(18.498,-1.23,v,9.791,.137,aluminium,M.metal,10)
    site.prop(18.498,v,.149,8.56)
  }
  m.at(pose(22.335,-.863,16.267,Math.PI/2),()=>{
    entryFrame(m,6.83,3.411)
    m.box(0,4.253,.175,11.344,1.273,.334,0x302a22,M.metal)
    nameplate(m,'PARANINFO',0,4.271,.359,10.72,1.115,chalk)
  })
  for(const v of [11.662,26.813,40.234])rect(24.28,v,3.117,10.401,8.34)
}

function council(site){
  const {m,tree}=site
  institute(site,-4.485,-.204,116.997,12.508,3,{wall:0xe9dfcf,mat:M.plaster,storey:3.977,band:2.99,sides:''})
  m.box(-4.536,2.801,0,118.446,1.483,13.54,0xcac1b2,M.plaster)
  for(const s of [-1,1])m.at(pose(-4.531,0,s*7.016,s>0?0:Math.PI),()=>{
    shade(m,118.257)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*13.76
      m.at(pose(u,0,-.78),()=>glazing(m,11.515,2.981,7,-.991,grey,0x414642,true))
      m.box(u-6.132,1.419,-.803,1.19,3.912,1.506,0xe7d9c0,M.plaster)
    }
  })
  for(const s of [-1,1])m.at(pose(-4.588+59.119*s,0,0,s>0?-Math.PI/2:Math.PI/2),()=>shade(m,14.064))
  m.at(pose(-63.921,.029,0,Math.PI/2),()=>{
    m.box(0,1.422,-.28,13.716,3.782,.792,0xe4c3b4,M.plaster)
    nameplate(m,'EDIFICIO DE GOBIERNO',0,2.155,.162,10.411,.681,0x482f27)
    nameplate(m,'Y PARANINFO',0,1.363,.162,10.41,.681,0x482f27)
  })
  m.at(pose(0,-.865,6.884),()=>{
    entryFrame(m,8.29,3.41,grey)
    m.box(0,3.752,.519,13.104,.794,.32,basalt,M.plaster)
    nameplate(m,'EDIFICIO DE GOBIERNO',0,3.764,.713,12.78,.895,chalk)
  })
  for(let i=0;i<8;i++){
    const u=(i-3.5)*4.6
    m.box(u,15.839,0,3.607,1.328,4.091,0xd4d3c7,M.plaster)
    for(const s of [-1,1])m.post(u+s*.92,16.484,0,.131,.696,grey,M.metal,10)
  }
  const corner=[[-50.11,6.43],[-45.742,6.31],[-45.222,26.459],[-21.812,26.355],[-21.39,35.312],[-48.32,37.58]]
  site.volume(corner,-1.03,4.213,0xf2e5d7,M.plaster)
  prism(m,[[-52.325,4.41],[-24.37,4.781],[-24.43,9.496],[-45.357,14.557],[-49.94,15.235]],3.476,4.26,0xf3eddb,M.plaster,0xffffff,true)
  m.at(pose(-49.672,.027,22.341,Math.PI/2-.061),()=>{
    m.box(0,3.11,-.54,29.122,7.632,1.64,0xe4c7b9,M.plaster)
    for(let i=-5;i<=5;i++)m.box(i*2.479,3.261,.31,.033,6.991,.053,0xbdac9f,M.plaster)
    m.at(pose(0,4.143,.387,0,Math.PI/2),()=>seal(m,1.793,0x43332a))
    nameplate(m,'UNIVERSIDAD DE ALMERÍA',0,1.573,.378,11.69,.783,0x442f27)
  })
  site.at(-55.331,24.981,0,()=>{
    for(let i=0;i<17;i++)agave(m,-2.433+site.rng()*4.519,0,(i-8)*.868,.917+site.rng()*.797,site.rng,true)
  })
  tree(-54.824,17.872,'tree',7.062)
  tree(-54.273,31.771,'palm',6.494)
  auditorium(site)
  site.patch(0,26.422,46.184,43.965,0xe3cfb6,M.tile,-.012)
  site.patch(-22.036,50.371,78.778,15.715,0xe9d0ad,M.tile,-.013)
  for(const u of [-12.056,8.912])for(const v of [11.653,29.774,48.856]){
    site.patch(u,v,8.536,v<12?6.614:10.641,0xa48d68,M.dirt,.003)
    tree(u,v,'tree',6.1+site.rng()*1.23)
    for(let i=0;i<9;i++){
      const t=i*.689
      const pt=site.on(u+3.507*Math.sin(t),v+(v<12?2.36:3.955)*Math.cos(t),.4)
      crown(m,...pt,.973,.61,1.163,i+6)
    }
  }
  for(const v of [21.946,37.25]){
    tree(-7.12,v,'bench',.934,-Math.PI/2)
    tree(4.128,v,'bench',.934,Math.PI/2)
  }
}

export function government(world){
  forecourt(world,rectorateFrame,council,88,689)
}
