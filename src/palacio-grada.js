import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { pose, random } from './math.js'
import { display, volleyball } from './courts.js'

// The two banks face the playing area from the long sides. In the
// end-on competition set-up the volleyball net runs across this floor.
const first=16.48,last=31.28,rows=16,level=7.232
const rise=level/rows,run=(last-first)/rows,half=1.006,span=45.194
const plaster=0xe1dfd5,step=0xc6beb1,grey=0x9ca6a6,steel=0x5d6e72
const navy=0x134879,white=0xf5f3e7,yellow=0xffd350,silver=0xd6d9d4
const aisles=[-38.1,-25.4,-12.7,0,12.7,25.4,38.1]

function places(m,lo,hi,rng){
  const center=(lo+hi)*.5,width=hi-lo
  const n=Math.round(width/.49),pitch=width/n
  for(let j=0;j<rows;j++){
    const u=first+run*j,y=(j+1)*rise
    // Cast concrete riser and a darker return under the tip-up seats.
    m.box(u+run*.5,y*.5-.034,center,run+.003,y+.067,width,step,M.plaster,false)
    m.box(u+run*.646,y+.127,center,.39,.117,width-.051,0x345069,M.metal)
    for(let i=0;i<n;i++){
      const v=lo+pitch*(i+.5),seat=i%6===0?0x246ca0:0x1e6097
      const color=tint(seat,.902+rng()*.164)
      const l=v-pitch*.457,r=v+pitch*.457
      // The short front edge, the cupped seat, then its inclined back.
      // Shared rows below hide the reverse side of the folded shell.
      const strip=(x,h,q,k,ao)=>m.quad([u+x,y+h,l],[u+x,y+h,r],[u+q,y+k,r],[u+q,y+k,l],color,M.plaster,undefined,null,ao)
      strip(.337,.203,.323,.334,[.72,.72,1,1])
      strip(.323,.334,.696,.292,[1,1,.764,.764])
      strip(.696,.292,.757,.576,[.59,.59,.98,.98])
      strip(.757,.576,.809,.582,[.98,.98,.71,.71])
      strip(.809,.582,.78,.26,[.71,.71,.59,.59])
      if(i===0 || i===n-1){
        const edge=i===0?l:r
        m.quad([u+.337,y+.203,edge],[u+.323,y+.334,edge],[u+.696,y+.292,edge],[u+.783,y+.229,edge],color,M.plaster)
      }
    }
  }
  m.box(last+.05,level+.27,center,.129,.56,width,plaster,M.plaster)
  m.box(last+.08,level+1.084,center,.065,.057,width,steel,M.metal)
  const bars=Math.ceil(width/1.803)
  for(let i=0;i<=bars;i++)m.post(last+.08,level+.484,lo+i*width/bars,.61,.038,steel,M.metal,5)
  m.box(first-.041,.382,center,.198,.847,width,plaster,M.plaster)
  m.box(first-.121,1.093,center,.066,.079,width,steel,M.metal)
  for(let i=0;i<=bars;i++)m.post(first-.124,.735,lo+i*width/bars,.369,.031,steel,M.metal,5)
}
function staircase(m,z,k){
  for(let j=0;j<rows*2;j++){
    const u=first+j*run*.5,h=rise*.5*(j+1)
    m.box(u+run*.25,h*.5-.025,z,run*.5+.002,h+.061,half*2,plaster,M.plaster,false)
    m.floor(u+.042,h+.015,z,.084,half*1.98,j===0 || j===rows*2-1?yellow:grey,M.stripe)
  }
  for(const s of [-1,1]){
    const v=z+s*(half-.071)
    m.tube([first,1.031,v],[last,level+1.031,v],.042,.042,steel,M.metal,6)
    for(let i=0;i<=8;i++)m.post(first+(last-first)*i/8-.015,level*i/8-.062,v,1.087,.04,steel,M.metal,5)
  }
  const x=36.35
  m.box(x,level+1.334,z,.129,2.38,1.587,navy,M.metal)
  letters(m,'GRADA',[x-.086,level+2.108,z],[0,1],1.381,.433,white)
  letters(m,k,[x-.086,level+1.308,z],[0,1],1.304,1.239,white)
  m.box(x-.04,level+.371,z,.103,.119,1.569,0x79c4d2,M.plaster)
}
function bank(m,s,site,rng){
  const {p,city,y,a,wall}=site
  let lo=-span
  for(const [i,t] of [...aisles,span+half].entries()){
    const hi=t-half
    places(m,lo,hi,rng)
    const center=s*(lo+hi)*.5
    wall(s*(first+last)/2,center,last-first+.27,hi-lo,level+.92)
    lo=t+half
    if(i===aisles.length)break
    staircase(m,t,(s===1?'A':'B')+(i+1))
    city.addStep(...p(s*(first+last)*.5,s*t),last-first+.01,half*2,a,y,
      dx=>Math.min(rows*2,Math.max(1,Math.floor((dx*s/(last-first)+.5)*rows*2)+1))*rise*.5)
  }
  // The promenade behind the top row connects all seven stairways.
  m.box(34.041,level*.5-.033,0,5.532,level+.066,span*2,plaster,M.plaster)
  city.addStep(...p(s*34.046,0),5.541,span*2+.002,a,y+level)
  wall(s*36.642,0,1.194,span*2,13.473)
  for(const end of [-1,1]){
    const v=end*(span+.096)
    m.box(26.56,level*.5-.061,v,20.511,level+.125,.221,plaster,M.plaster)
    m.box(34,level+.389,v,5.823,.781,.216,plaster,M.plaster)
    m.box(34,level+1.115,v,5.746,.079,.081,steel,M.metal)
    wall(s*26.56,s*v,20.521,.216,level+1.166)
    for(let i=0;i<4;i++){
      const x=18.941+i*4.77
      m.box(x,1.333,v+end*.126,3.55,2.697,.174,grey,M.metal)
      m.box(x,1.05,v+end*.214,3.317,.076,.085,plaster,M.metal)
      m.box(x,3.011,v+end*.142,1.255,.359,.176,0x2d8363,M.metal)
      letters(m,'SALIDA',[x,3.009,v+end*.253],[end,0],.968,.296,white,null,M.backlit)
    }
  }
  for(let j=-6;j<=6;j++){
    const v=j*7.235+3.46
    if(v>span)break
    m.box(36.294,level+1.266,v,.3,2.578,2.177,0x8b9b9f,M.metal)
    m.box(36.092,level+1.146,v,.126,.069,2.092,plaster,M.metal)
    m.box(36.191,level+2.918,v,.231,.17,1.473,white,M.light)
    m.box(36.264,12.36,v,.256,1.146,5.365,0x727d7b,M.metal)
    for(let i=0;i<4;i++)m.box(36.052,11.936+i*.275,v,.183,.109,5.6,silver,M.metal)
  }
}
export function palaceCourt(site){
  const {m,wall}=site
  m.floor(0,-.013,0,75.9,117.2,0xd1cabc,M.tile,[0,0,27,42])
  m.floor(0,.028,0,32.962,90.481,0xc8a47a,M.iroko,[0,0,30,51])
  m.at(pose(0,0,0,Math.PI/2),()=>{
    volleyball(m,(u,v,W,D,h)=>wall(-v,u,D,W,h))
    for(const s of [-1,1])display(m,48.921*s,10.775)
  })
  const rng=random(2005)
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>bank(m,s,site,rng))
    m.box(0,8.094,s*50.668,72.813,.345,.548,navy,M.metal)
  }
}
