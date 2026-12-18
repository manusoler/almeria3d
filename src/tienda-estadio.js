import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { dressForm } from './escaparates.js'
import { offset,pose,TAU } from './math.js'
import { forecourt } from './forecourt.js'

const white=0xf5f2ee,red=0xc6212c,dark=0x323336,steel=0xa9b5b7,tile=0xd6cfc3
export const shopOrigin=[...offset([2545,-4],-121.27,-37.72,.055),.055]
const radial=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r]
const pos=(a,r,h)=>[Math.sin(a)*r,h,Math.cos(a)*r]

function jersey(m,paint,index){
  const front=paint===red?white:0xf1c187
  m.box(0,0,0,.393,.617,.089,paint,M.cloth)
  for(const s of [-1,1]){
    m.at(pose(s*.246,.188,0,0,0,-s*.51),()=>{
      m.box(0,0,0,.162,.237,.103,paint,M.cloth)
      m.box(0,-.106,0,.171,.035,.119,front,M.cloth)
    })
  }
  if(paint===red)for(const x of [-.133,0,.133])m.box(x,0,0,.062,.609,.098,white,M.cloth)
  m.post(0,.271,0,.059,.089,dark,M.cloth,10)
  m.post(0,.319,0,.139,.014,steel,M.metal,6)
  letters(m,String(index),[0,.045,.059],[1,0],.245,.24,paint===red?0x123257:white)
}
function rack(site,x,z,turn,number){
  const {m,rect}=site
  rect(x,z,2.573,.792,1.697,turn)
  m.at(pose(x,.471,z,turn),()=>{
    for(const s of [-1,1]){
      m.box(s*1.126,.054,0,.107,.081,.771,dark,M.metal)
      m.box(s*1.126,.813,0,.046,1.616,.049,dark,M.metal)
    }
    m.box(0,1.61,0,2.37,.057,.05,dark,M.metal)
    for(let i=0;i<13;i++){
      const c=number===0 || i%4===0?red:number===1?0x304559:0x305a69
      m.at(pose((i-6)*.162,1.158,0,i===0 || i===12?.096:1.324),()=>jersey(m,c,2+i))
    }
    m.box(0,.371,0,2.269,.051,.572,tile,M.plaster)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)m.box((i-1.5)*.51,.445+j*.085,0,.449,.073,.441,j%2?white:red,M.cloth)
  })
}
function interior(site){
  const {m,rect}=site
  for(const s of [-1,1]){
    rack(site,s*3.527,.697,s*.201,s>0?1:0)
    rack(site,s*4.866,-2.163,-s*1.087,2)
    m.at(pose(s*3.871,.471,5.51,s*.621),()=>{
      m.box(0,.098,0,3.54,.192,1.171,white,M.plaster)
      for(let i=0;i<3;i++){
        m.at(pose(i-1,.194,0,(1-i)*.343),()=>{
          dressForm(m,i===2?0x1d4855:red,i===2?0x233d48:white)
          if(i!==2)for(const v of [-1,0,1])m.box(v*.117,1.196,.177,.058,.386,.017,white,M.cloth)
        })
      }
    })
    rect(s*3.871,5.51,3.49,1.166,2.53,s*.621)
  }
  // Clothing wall and backlit desk behind a clear two-metre centre aisle.
  for(let i=0;i<7;i++){
    const u=(i-3)*.875
    m.box(u,1.874,-6.803,.874,2.818,.576,i%2?0x913639:red,M.plaster)
    m.box(u,1.786,-6.45,.782,2.163,.169,dark,M.metal)
    for(let j=0;j<2;j++)m.at(pose(u,1.318+1.013*j,-6.304),()=>jersey(m,(i+j)%3===0?0x2a4354:red,i+8))
  }
  m.box(0,3.593,-6.74,6.54,.767,.873,red,M.metal)
  letters(m,'UD ALMERÍA',[0,3.557,-6.292],[1,0],5.87,.791,white,null,M.backlit)
  m.box(0,1.061,-4.393,4.62,1.18,1.041,white,M.plaster)
  m.box(0,1.642,-4.393,4.742,.074,1.124,red,M.metal)
  letters(m,'ALMERÍA',[0,1.109,-3.853],[1,0],3.72,.721,red)
  m.box(-1.32,1.933,-4.461,.526,.373,.128,dark,M.metal)
  m.box(-1.32,1.828,-4.461,.114,.312,.093,steel,M.metal)
  rect(0,-4.393,4.639,1.045,1.659)
  rect(0,-6.801,6.243,.62,3.815)
}
function canopy(site){
  const {m,prop,soffit}=site
  const n=72
  // Shallow drum, three metal eaves and six offset porticos.
  m.post(0,4.021,0,.344,10.928,0xe5e1db,M.plaster,n)
  m.post(0,4.356,0,.169,10.429,0xd7d3c9,M.metal,n)
  for(let k=0;k<3;k++){
    const r=11.2-.038*k,h=4.143+.159*k
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n
      m.quad(pos(a,r,h),pos(b,r,h),pos(b,r,h+.115),pos(a,r,h+.115),white,M.metal)
      m.quad(pos(a,r,h+.11),pos(b,r,h+.11),pos(b,r-.852,h+.11),pos(a,r-.852,h+.11),0xe2dfd8,M.metal)
    }
  }
  for(let j=0;j<6;j++){
    const a=TAU*(j+.5)/6
    m.at(pose(0,0,0,-a),()=>{
      m.box(0,1.958,11.06,.239,4.121,.265,red,M.metal)
      m.box(0,3.954,7.383,.231,.226,7.564,red,M.metal)
      for(const s of [-1,1])m.box(s*2.347,4.018,9.082,4.568,.061,.118,0xf6f7ed,M.lamp)
    })
    prop(...radial(a,11.06),.159,4.154)
    const p0=pos(a,10.131,4.574),p1=pos(a+TAU/6,10.131,4.574)
    m.tube(p0,p1,.124,.124,white,M.metal,5)
    m.tube([0,4.729,0],p0,.086,.086,white,M.metal,5)
  }
  for(let i=0;i<4;i++)for(let j=0;j<12;j++){
    const a=TAU*j/12
    m.post(...pos(a,1.084+1.788*i,3.992),.053,.091,white,M.light,7)
  }
  soffit(0,0,18.62,18.62,3.99)
}
function circularShop(site){
  const {world,m,x,z,y,a,city,rect}=site
  const n=36
  const pane=(mesh,i,r,bottom,top,c,mat)=>{
    const a=i*TAU/n,b=(i+1)*TAU/n
    mesh.quad(pos(a,r,bottom),pos(b,r,bottom),pos(b,r,top),pos(a,r,top),c,mat)
  }
  for(let i=0;i<3;i++)m.post(0,i===0?-.456:i*.151,0,i===0?.612:.153,11.858-.437*i,0xdad7d0,M.marble,n*2)
  m.post(0,.45,0,.022,8.355,0xc3b9a2,M.tile,n*2)
  city.addStep(x,z,23.76,23.76,a,y,(u,v)=>{
    const r=Math.hypot(u,v)
    return r<8.415?.472:r<10.984?.45:r<11.421?.303:r<11.858?.153:null
  })
  for(let i=-18;i<18;i++){
    const t=(i+.5)*TAU/n
    const [u,v]=radial(t,8.32)
    const ticket=i<=-4 && i>=-10
    const opaque=ticket || Math.abs(t)>2.423
    if(i===-1 || i===0)continue
    rect(u,v,1.474,.136,4.04,-t)
    if(opaque){
      pane(m,i,8.366,.41,4.053,ticket?red:0xedece6,M.plaster)
      if(ticket && i%2){
        m.at(pose(u,0,v,-t),()=>{
          m.box(0,2.116,.079,1.254,1.247,.111,white,M.metal)
          m.box(0,2.113,.151,1.143,1.132,.073,0x243b4c,M.glass)
          m.box(0,2.111,.198,.064,1.133,.074,white,M.metal)
          m.box(0,1.49,.289,1.254,.096,.588,white,M.metal)
          letters(m,'TAQUILLA '+String((-i-3)/2),[0,2.985,.127],[1,0],1.335,.259,white)
        })
      }
    }else{
      for(const h of [.481,3.914])pane(m,i,8.357,h,h+.094,steel,M.metal)
      pane(m,i,8.367,1.531,1.584,0xf9fafa,M.metal)
      m.post(...pos(i*TAU/n,8.34,.451),3.532,.026,steel,M.metal,6)
    }
  }
  for(const s of [-1,1]){
    m.box(s*1.424,2.162,8.275,.114,3.45,.158,steel,M.metal)
    m.box(s*1.614,2.011,8.312,.04,.912,.113,dark,M.metal)
  }
  m.box(0,3.695,8.308,3.162,.633,.313,red,M.plaster)
  letters(m,'TIENDA OFICIAL',[0,3.712,8.478],[1,0],2.927,.465,white,null,M.backlit)
  canopy(site)
  interior(site)
  const frame=new LandmarkMesh()
  frame.at(pose(x,y,z,a),()=>{
    for(let i=-18;i<18;i++){
      if(i===-1 || i===0 || i<=-4 && i>=-10 || Math.abs((i+.5)*TAU/n)>2.423)continue
      pane(frame,i,8.34,.493,3.985,0x7995a0,M.balustrade)
    }
  })
  world.attachLandmark(x,z,frame,10,193,0,false,true)
}

export function teamShop(world){
  const {land}=world.city,[x,z,a]=shopOrigin
  land.platform(x,z,11.95,11.95,a,7)
  forecourt(world,shopOrigin,circularShop,13.21,382)
}
