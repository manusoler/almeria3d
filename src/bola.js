import { consultas } from './consultas.js'
import { M } from './mesh.js'
import { arcadeTop, masonry } from './architecture.js'
import { sheet, precinct, fence } from './precinct.js'
import { pose, TAU, random } from './math.js'
import { letters } from './lettering.js'
import { bola } from './regiones-plan.js'

const stone=0xd4bf9e,colour=0xe5ccab,white=0xfaf5e9,ochre=0xc4a981,grey=0x9b9792,glass=0x44616d
const andalucia=0x147456,midnight=0x23414b,rail=0x366857

// The two blue domes sit at different heights on the same axis.
// Draw the visible upper hemisphere in horizontal courses and the glazed
// ceramic ribs from the springing line up to the lantern.
function dome(m,z,y,r,big){
  const k=big?4.03:2.724
  const side=r*2.035
  m.box(0,y+k*.5,z,side,k,side,colour,M.plaster)
  m.box(0,y+.031,z,side+.487,.307,side+.487,white,M.marble)
  m.box(0,y+k,z,side+.621,.243,side+.621,white,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(0,y,z,i*TAU*.25),()=>{
    const n=big?7:5,span=(side-.54)/n
    for(let j=0;j<n;j++){
      const x=span*(j+.5-n*.5),v=side*.5
      sheet(m,x,.344,v+.024,span*.749,k-.88,ochre,M.plaster)
      arcadeTop(m,x,k-span*.763,v+.067,.369*span,k-.21,.06,.101,colour,white,9)
      m.box(x,k*.29,v+.05,.099,k*.42,.084,0xd4bb98,M.plaster)
    }
  })
  const h=y+k+.326,shape=big?.91:.873
  m.post(0,h-.238,z,.377,r+.125,0x948772,M.metal,40)
  const p=(j,i,t=0)=>{
    const a=TAU*j/48,b=i/16*TAU*.25
    const rad=(r+t)*Math.cos(b)
    return [rad*Math.cos(a),h+(r+t)*shape*Math.sin(b),z+rad*Math.sin(a)]
  }
  for(let i=0;i<16;i++){
    for(let j=0;j<48;j++){
      m.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),j%3===0?0x197db8:0x1d79b5,M.metal)
      if(j%4===0)m.tube(p(j,i,.036),p(j,i+1,.036),.045,.044,0x3e97c7,M.metal,4,false)
    }
  }
  m.post(0,h+r*shape-.23,z,.346,.273,grey,M.metal,8,.183)
  m.post(0,h+r*shape,z,big?1.661:.765,.046,midnight,M.metal,6)
}

function band(m,x,z,n,span,y,h,c,units=false){
  const r=random(n*5257+133*y)
  for(let j=0;j<n;j++){
    const u=x+(j+.5-n*.5)*span
    const w=span*.617
    sheet(m,u,y-.094,z,w+.254,h+.19,c,M.plaster)
    sheet(m,u,y,z+.046,w,h,midnight)
    sheet(m,u,y+.08,z+.055,w-.135,h-.154,glass,M.glass)
    sheet(m,u,y,z+.069,.068,h,c)
    sheet(m,u,y+h*.73,z+.077,w,.054,c)
    if(r()<.59){
      const size=.16+h*.59*r()
      sheet(m,u,y+h-size,z+.095,w-.12,size-.051,0xccc6b8)
      for(let j=0;j<4;j++)sheet(m,u,y+h-size+.1*j,z+.106,w-.15,.016,grey)
    }
    m.box(u,y-.037,z+.097,w+.273,.11,.342,c,M.marble)
    if(units && r()<.267) {
      m.box(u-.299,y-.448,z+.256,.806,.531,.457,0xf2eedf,M.plaster)
      m.ellipsoid(u-.388,y-.442,z+.49,.214,.211,.024,0x747c78,M.metal,7,3)
    }
  }
}

function mainWing(m) {
  m.box(0,11.917,-9,101,25.914,19.5,colour,M.plaster)
  m.box(0,26.787,-10.332,89,3.892,13.757,0xf1dfc2,M.plaster)
  const attic=28.733
  for(const s of [-1,1]){
    m.at(pose(0,0,-9,s===1?0:Math.PI),()=>{
      for(let i=0;i<6;i++)band(m,0,9.786,32,3.094,3.399+3.517*i,1.93,white,true)
      band(m,0,s===1?5.59:8.245,26,3.224,25.795,1.828,white)
      m.box(0,2.638,9.643,101.26,.263,.59,white,M.plaster)
      m.box(0,24.442,9.643,101.617,.271,.975,white,M.marble)
    })
    m.at(pose(s*50.5,0,-9,-s*Math.PI*.5),()=>{
      for(let j=0;j<6;j++)band(m,0,.03,5,3.585,3.417+j*3.517,2.056,white)
    })
    for(let i=0;i<6;i++){
      const x=s*19.004,y=2.954+i*3.517
      m.box(x,y,1.481,16.943,.254,1.936,white,M.marble)
      m.box(x,y+1.062,2.45,16.757,.095,.113,white,M.metal)
      for(let j=0;j<=32;j++)sheet(m,x-8.302+j*.519,y,2.467,.037,1.067,grey)
      for(const d of [-1,1])m.box(x+d*8.373,y+.529,1.617,.119,.995,1.642,white,M.plaster)
    }
  }
  m.box(0,24.887,-9,101.74,.292,20.44,white,M.marble)
  m.box(0,attic,-10.332,89.913,.314,14.496,white,M.plaster)
  m.box(0,24.992,-10,14.638,7.621,16.175,colour,M.plaster)
  dome(m,-10,attic+.146,6.661,true)
}

function plaque(m,x,label,sub) {
  m.box(x,3.719,.047,5.392,1.52,.184,white,M.plaster)
  sheet(m,x,4.27,.152,5.368,.16,andalucia)
  letters(m,label,[x,3.973,.16],[1,0],5.115,.447,andalucia)
  letters(m,sub,[x,3.494,.16],[1,0],5.023,.375,midnight)
  sheet(m,x,3.06,.152,5.36,.134,andalucia)
}

function portico(site,x,z,main) {
  const {m,block,step}=site
  const w=main?16.468:9.57,r=main?2.151:1.824,h=main?7.197:6.649
  block(x,z-2.205,w,4.41,h)
  m.at(pose(x,0,z,0),()=>{
    masonry(m,0,-.483,-2.116,w,h+.483,4.173,0xe9dcc9,M.ashlar,4.93)
    m.box(0,h,-2.129,w+.617,.249,4.912,white,M.marble)
    const b=1.618
    m.box(0,b+1.109,.054,2*r,2.218,.239,midnight,M.metal)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*(r*.476)
      sheet(m,u,b+.038,.187,r*.448,2.123,0x446876,M.glass)
      sheet(m,u,b+.97,.207,r*.439,.096,white)
    }
    const spring=b+2.227
    for(let i=0;i<24;i++){
      const turn=k=>[Math.cos(k*Math.PI/24)*r,spring+Math.sin(k*Math.PI/24)*r,.187]
      const p=turn(i),q=turn(i+1)
      m.tri([0,spring,.187],p,q,glass,M.glass)
      if(i%3===0)m.tube([0,spring,.208],[p[0],p[1],.208],.038,.036,midnight,M.metal,4,false)
    }
    arcadeTop(m,0,spring,.222,r,h-.245,.248,.347,0xdbbc91,white,27)
    for(const s of [-1,1]){
      const u=s*(r+.173)
      m.box(u,(spring-.6)*.5,.197,.369,spring+.6,.447,white,M.marble)
      m.box(u,spring,.238,.544,.199,.522,ochre,M.marble)
      if(main)plaque(m,s*5.464,s<0?'SERVICIO ANDALUZ':'BOLA AZUL',s<0?'DE SALUD':'CENTRO DE ESPECIALIDADES')
    }
    if(main) {
      m.box(0,6.422,.11,10.691,.772,.437,white,M.marble)
      letters(m,'BOLA AZUL',[0,6.413,.35],[1,0],7.04,.699,0x276294)
    }
    // Raised landing, with a matching walkable surface for each tread.
    const half=main?4.493:2.536,n=10,landing=main?4.392:3.073
    m.box(0,.708,landing*.5-.089,half*2,1.825,landing+.196,white,M.marble)
    step(x,z+landing*.5,half*2,landing+.192,1.631)
    for(let i=0;i<n;i++){
      const dist=(i+.5)*.371,width=half*2+(i+1)*.706,height=(n-i)*.161
      m.box(0,.5*height-.12,landing+dist,width,height+.22,.374,0xcac1b2,M.marble)
      m.box(0,height,landing+dist,width+.033,.037,.39,0xe3dbc9,M.marble)
      step(x,z+landing+dist,width,.378,height+.018)
      for(const s of [-1,1]){
        const u=(half+.353*(i+.48))*s
        m.box(u,height*.5-.042,(landing+dist)*.5,.362,height+.087,landing+dist,0xd4cbbd,M.marble)
        step(x+u,z+(landing+dist)*.5,.36,landing+dist,height+.039)
      }
    }
    for(const s of [-1,1]){
      const u=(half-.24)*s
      for(const v of [.244,landing])m.post(u,1.592,v,.923,.054,rail,M.metal,6)
      for(let j=1;j<=3;j++)m.post(u,1.63-.48*j,landing+1.134*j,1.005,.047,rail,M.metal,6)
      for(const height of [2.023,2.502]){
        m.tube([u,height,.058],[u,height,landing],.043,.043,rail,M.metal,6)
        m.tube([u,height,landing],[u,height-1.531,landing+3.606],.052,.052,rail,M.metal,6)
      }
    }
  })
}

function hospital(site){
  if(site.survey)return consultas(site,dome,band)
  const {m,part,free,block,local,tree}=site
  block(0,-9,101,19.5,28.85)
  mainWing(m)
  if(local || free(0,-30.83,23.86,23.21)){
    m.at(pose(0,0,-30.813,TAU/16),()=>{
      for(const [h,y,r] of [[5.363,-1.23,14.279],[10.437,4.132,11.947],[4.09,14.569,8.107]]){
        m.post(0,y,0,h,r,colour,M.plaster,8)
        m.post(0,y+h,0,.24,r+.37,white,M.plaster,8)
      }
    })
    block(0,-30.72,24.3,23.84,18.6)
  }
  if(local || free(0,22.17,105,19.02)){
    block(0,21,102,10.12,6.637)
    masonry(m,0,-.43,21,102,7.067,10.12,0xe7d6bb,M.ashlar,5.335)
    m.box(0,6.592,21,102.635,.376,10.498,white,M.marble)
    m.box(0,1.307,21,102.319,.357,10.342,0x998e7c,M.marble)
    for(const s of [-1,1]){
      m.box(s*43,2.408,8.437,14.03,7.43,16.894,colour,M.plaster)
      block(s*43,8.437,14.03,16.894,6.118)
      band(m,24.361*s,26.103,9,3.286,2.467,2.472,white)
      portico(site,44.78*s,29.656,false)
    }
    m.box(0,2.573,8.453,10.72,7.803,16.691,colour,M.plaster)
    block(0,8.453,10.72,16.691,6.463)
    portico(site,0,29.656,true)
    dome(m,23.74,7.312,4.677,false)
  }
  if(!local)return
  m.floor(0,-.047,42,110.29,30.638,0xe6d9c6,M.tile,[0,0,35,10])
  for(const s of [-1,1]){
    for(const x of [13,20,28.771,35.655,49])tree(x*s,40.46,x===13 || x===35.655?'palm':'tree',x===13?12.48:8.331)
    for(let i=0;i<4;i++){
      const x=s*(16.163+i*7.26)
      tree(x,49.66,'bench',1.8,Math.PI)
      if(i%2===0)tree(x,53.42,'lamp',6.316)
      m.box(x,.107,44.918,6.887,.394,4.882,0xd8c9bd,M.plaster)
      m.box(x,.295,44.919,6.527,.044,4.511,0x698345,M.grass)
    }
    for(let i=0;i<8;i++)tree(s*55.386,-31.568+i*8.179,i%2?'cypress':'tree',8.46+i%4)
    for(let i=0;i<5;i++)tree(s*(11.338+i*9.382),59.726,'palm',10.657+i*.293)
    fence(site,[s*50.964,57],[s*7.883,57],rail,stone,false,.663,1.694)
  }
}

export function bolaAzul(world) {
  precinct(world,bola,[118,121],[0,-9,101,19.5],/bola azul|sanitario|especialidades/i,52,hospital,{distance:1370,light:.26,margin:15,
    dimensions:[104.2,120],survey:[1110.34,-918.98,1,-.318]})
}
