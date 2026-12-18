import { M } from './mesh.js'
import { area,pose } from './math.js'
import { framed,frontage } from './facade.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { grey,institute,glazing,nameplate,entryFrame } from './academic.js'

const brick=0xc89876,dark=0x5b483a,windowColor=0x384652
function gable(m,w,title){
  const half=Math.min(9.263,w*.301)
  const low=5.164,high=11.482
  m.box(0,low/2-.514,.196,half*2,low+1.151,.321,brick,M.buffBrick)
  const vertex=(x,y)=>[x,y,.296]
  m.tri(vertex(-half,low),vertex(half,low),vertex(0,high),0x466575,M.window,[0,0,1])
  for(const s of [-1,1])m.tube([s*half,low,.42],[0,high,.42],.166,.164,0xc0c0af,M.metal,6)
  for(let i=1;i<6;i++)m.box(0,low+i*(high-low)/6,.346,half*2*(1-i/6),.084,.078,grey,M.metal)
  for(let i=-5;i<=5;i++){
    const h=(high-low)*(1-Math.abs(i)/6)
    m.box(i*half/6,low+h*.5,.356,.072,h,.063,grey,M.metal)
  }
  m.at(pose(0,0,.364),()=>entryFrame(m,half*.96,4.264,grey))
  const span=half+4.919
  for(const s of [-1,1])m.box(s*(span-4.152),2.317,.453,span-2.418,5.785,.657,brick,M.buffBrick)
  const x=half*.572
  nameplate(m,'EDIFICIO DEPARTAMENTAL',x,4.657,.812,span-1.383,.722,0x362a21)
  nameplate(m,title,x,3.713,.812,span-1.141,.804,0x362a21)
}

function department(site,profile,heading,sign,kind=0){
  const {m}=site
  const p=profile.map(([u,v])=>[u-80,v+60])
  if(area(p)>0)p.reverse()
  site.volume(p,-1.621,11.971,brick,M.buffBrick)
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length]
    frontage(m,a,b,(w,d)=>{
      if(w<2.1)return
      m.box(0,11.944,.074,w,.217,.227,dark,M.metal)
      m.box(0,-.353,.04,w,1.399,.101,0xb5a497,M.plaster)
      const n=Math.floor(w/3.512),gap=w/(n||1)
      const thisSide=heading!=null && Math.cos(d-heading)>.94 && w>28
      if(thisSide && !kind)gable(m,w,sign)
      for(let l=0;l<3;l++)for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*gap,y=2.118+l*3.93
        if(thisSide && Math.abs(x)<(kind?10.16:13.12))continue
        if(kind===1 && l<2 && j%2===0 && w>8){
          m.tube([x,y,.003],[x,y,.162],.437,.456,0xcdab93,M.plaster,12)
          m.tube([x,y,.136],[x,y,.174],.32,.32,windowColor,M.window,12)
          continue
        }
        framed(m,x,y,.066,kind===2?1.493:2.156,2.127,grey,windowColor)
        for(let k=0;k<3;k++)m.box(x,y+.98-k*.243,.264,kind===2?1.612:2.314,.072,.337,0xb3a99a,M.metal)
      }
      if(thisSide && kind===1){
        m.at(pose(0,0,.105),()=>glazing(m,6.574,11.764,4,.038))
        m.at(pose(0,0,.173),()=>entryFrame(m,6.149,3.15))
        nameplate(m,'HUMANIDADES Y CIENCIAS',8.071,5.51,.062,9.43,.682)
        nameplate(m,'DE LA EDUCACIÓN II',8.071,4.728,.062,9.047,.72)
      }
    })
  }
}

// The cross-campus diagonal runs between the triangular departments.
// Keep its corners open along the entire length, including the junction
// at the stone sun and the approach from the northern car park.
function lettersBlock(site){
  const {m}=site
  department(site,[[31.5,-6.2],[76.3,-5.5],[75.2,-50]],2.348,'CIENCIAS ECONÓMICAS')
  department(site,[[86.3,-67.2],[130.1,-67.5],[130.4,-113.1]],2.336,'CIENCIAS JURÍDICAS')
  department(site,[[31.107,-27.391],[30.71,-45.836],[60.634,-76.04],[46.392,-89.315],[50.645,-92.839],[43.496,-99.787],[44.831,-62.144],[30.708,-62.1],[30.79,-111.5],[33.884,-114.229],[82.4,-113.9],[81.9,-101],[46.943,-100.581],[52.609,-95.634],[56.483,-98.201],[69.251,-85.205],[97.781,-114.593],[115.894,-113.7],[73.501,-70.607]],-.785,'',1)
  department(site,[[87.773,-8.517],[132.108,-8.063],[132.64,-53.512],[88.087,-54.119]],null,'',2)
  m.at(pose(30.642,0,51.942),()=>{
    m.box(0,4,.191,13.292,8.793,.381,windowColor,M.window)
    for(const x of [-6.154,-1.95,1.95,6.154])m.box(x,4.208,.324,.623,8.724,1.047,brick,M.buffBrick)
    m.at(pose(0,0,.421),()=>entryFrame(m,3.257,3.166,dark))
    m.box(-13.185,6.324,.231,12.99,4.091,.411,brick,M.buffBrick)
    nameplate(m,'EDIF. DEPARTAMENTAL',-13.25,7.19,.483,12.071,.861,dark)
    nameplate(m,'HUMANIDADES I',-13.25,6.212,.483,11.554,.824,dark)
  })

}
function health(site){
  const {m,soffit}=site
  const west=0xb5472f,light=0xe6e1d6
  const end=(u,v,w,d,n,wall,style=1)=>institute(site,u,v,w,d,n,{style,frame:grey,wall,mat:style===1?M.plaster:M.brick})
  end(3,24.161,71.45,16.253,3,light)
  end(45.657,3.95,15.846,48.172,3,light,2)
  end(29.83,-7.12,15.974,53.42,3,light,0)
  end(-14.627,-7.251,16.821,55.252,3,light,2)
  end(8.214,-10.51,30.826,11.235,3,light,3)
  end(-42.184,7.885,30.255,13.976,2,light)
  end(-35.876,24.68,27.086,16.416,3,west)
  m.box(-36.157,7.477,33.166,26.463,10.48,.746,west,M.brick)
  m.box(-8.499,4.932,36.371,44.372,.891,10.574,0x912f23,M.plaster)
  m.box(-8.499,4.077,32.516,27.034,8.674,.925,light,M.plaster)
  soffit(-8.499,36.371,44.37,10.574,4.422)
  for(const u of [-28.798,-17.557,7.665]){
    m.post(u,-.361,40,5.12,.131,grey,M.metal,8)
    site.prop(u,40,.138,4.692)
  }
  m.at(pose(-4.22,0,33.034),()=>{
    entryFrame(m,9.92,4.019)
    nameplate(m,'CIENCIAS DE LA SALUD',-3.438,4.9,8.67,25,.89,0xffffff)
    m.at(pose(0,6.168,0),()=>glazing(m,18.86,8.667,9,0,grey))
  })
  for(let i=0;i<4;i++){
    m.box(-5.628,8.383+i*1.958,33.021,22.058,.201,.963,basaltColor,M.metal)
  }
  for(const u of [17.684,21.331,27.219])site.tree(u,38.564,'tree',6.192)
}

const basaltColor=0x514b44
export function departments(world){
  forecourt(world,campusFrame(80,-60),lettersBlock,87,564)
  forecourt(world,campusFrame(311.132,-53.138),health,75,511)
}
