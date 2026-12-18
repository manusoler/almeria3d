import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose,offset } from './math.js'
import { letters } from './lettering.js'
import { precinct, sheet, fence } from './precinct.js'
import { playground } from './courts.js'
import { padel } from './club.js'
import { seven, floodlight, stands } from './molinos-deporte.js'

const white=0xf2f1e9,green=0x1d5448,blue=0x22638b,ochre=0xe5d3b8
const concrete=0xc2b7aa,grey=0x928e8b

function goals(site){
  const {m,block}=site
  for(const s of [-1,1]){
    const a=29.42*s,b=31.036*s
    for(const t of [-1,1]){
      const x=3*t
      m.post(x,0,a,2.095,.056,white,M.metal,9)
      block(x,a,.13,.13,2.095)
      m.post(x,0,b,2.095,.034,green,M.metal,6)
      m.tube([x,2.075,a],[x,2.075,b],.043,.032,white,M.metal,6)
      for(let j=1;j<11;j++)m.box(x,1.062,a+s*j*.147,.021,2.042,.014,white,M.cloth)
      for(let j=1;j<13;j++)m.box(x,.044+.156*j,(a+b)*.5,.021,.016,1.616,white,M.cloth)
    }
    m.tube([-3,2.093,a],[3,2.093,a],.057,.057,white,M.metal,8)
    block(0,b,6.12,.126,2.111)
    for(let i=0;i<41;i++){
      const x=(i-20)*.15
      sheet(m,x,.014,b,.018,2.083,white,M.cloth)
      m.floor(x,2.041,(a+b)*.5,.017,1.616,white,M.cloth)
    }
    for(let j=0;j<=13;j++){
      sheet(m,0,j*.157,b,6,.019,white,M.cloth)
      if(j<11)m.floor(0,2.041,a+j*.149*s,6,.015,white,M.cloth)
    }
  }
}

function schoolField(site){
  const {m,city,point,a,step}=site
  const [x,z]=point(0,0)
  m.floor(0,.026,0,43.33,63.26,0x538364,M.grass,[0,0,9,13])
  for(let i=0;i<12;i++){
    const v=(i-5.5)*5.172
    m.floor(0,.035,v,42.01,5.172,i%2?0x4a8354:0x538960,M.grass,[0,i,8,i+1])
  }
  step(0,0,43.33,63.26,.041)
  seven(m,0,true)
  goals(site)
  city.courts.push({id:61,kind:'football',x,z,yaw:a,s:1,w:19.74,d:29.42,seven:true})
  for(const s of [-1,1]){
    fence(site,[-21.45,s*31.814],[21.45,s*31.814],green,ochre,false,.24,4.14)
    fence(site,[s*21.58,-31.814],[s*21.58,-3.02],green,ochre,false,.25,3.54)
    fence(site,[s*21.58,2.576],[s*21.58,31.814],green,ochre,false,.25,3.54)
    for(const k of [-1,1])floodlight(site,s*21.96,k*22.203,14.458,Math.atan2(s,-k),3,2)
  }
  stands(site,23.54,-8.742,Math.PI*.5,11.67,3,blue,true)
  stands(site,23.54,16.91,Math.PI*.5,11.58,3,blue,true)
}

function redCourt(site){
  const {m,city,point,a,step,block}=site
  const [x,z]=point(0,0)
  playground(m,38.84,20.44)
  step(0,0,40.5,21.42,.049)
  city.courts.push({id:61,kind:'school',x,z,yaw:a,s:1,w:19.42,d:10.22})
  for(const s of [-1,1]){
    for(const t of [-1,1])block(s*19.42,1.502*t,.251,.21,2.094)
    fence(site,[-20.737,s*10.937],[-2.2,s*10.937],green,concrete,false,.26,2.63)
    fence(site,[2.2,s*10.937],[20.737,s*10.937],green,concrete,false,.26,2.63)
  }
}

function changingRooms(site){
  const {m,block}=site
  for(const [x,z,w,d,h] of [[.963,2.843,33.739,15.669,4.34],[-21.696,7.138,14.224,12.784,3.633],[22.076,-4.566,12.81,18.86,5.883]]){
    const v=z+d*.5
    m.box(x,h*.5-.9,z,w,h+1.8,d,white,M.plaster)
    block(x,z,w,d,h)
    m.box(x,h+.044,z,w+.48,.267,d+.281,grey,M.metal)
    for(const side of [-1,1]){
      const pv=z+side*(d*.5+.047)
      m.box(x,.415,pv,w,.96,.095,blue,M.plaster)
      m.box(x,h-.087,pv,w,.189,.231,blue,M.metal)
      const n=Math.floor(w/2.29)
      for(let j=0;j<n;j++){
        const u=x+((j+.5)/n-.5)*w
        if(j%5===1){
          m.box(u,1.126,pv,1.476,2.46,.141,green,M.metal)
          m.box(u,1.2,pv+.067*side,.036,2.417,.043,grey,M.metal)
          for(let k=0;k<6;k++)m.box(u,1.868+k*.073,pv+.073*side,1.312,.04,.034,grey,M.metal)
        }else{
          m.box(u,2.557,pv,1.515,.618,.132,0x325564,M.glass)
          for(let k=-3;k<=3;k++)m.box(u+.22*k,2.55,pv+.068*side,.043,.654,.044,white,M.metal)
        }
      }
    }
    if(w>30){
      m.box(x,3.584,v+.126,17.521,1.086,.16,blue,M.metal)
      letters(m,'LOS MOLINOS  ·  VESTUARIOS',[x,3.593,v+.217],[1,0],16.718,.725)
      for(let j=-2;j<=2;j++)m.box(x+j*5.22,h+.586,z,2.38,1.06,1.498,concrete,M.metal)
    }
  }
}

function terrace(world,field,level){
  const {city}=world,{x,z,yaw:a}=field,y=field.y-.036
  const p=(u,v)=>offset([x,z],u,v,a)
  const m=new LandmarkMesh(),h=level-y
  if(h<.5)return
  const edge=-42.58
  const wall=(low,high)=>{
    const v=(low+high)*.5,w=high-low
    m.box(edge,h*.5-.64,v,.541,h+1.28,w,0xe9d9c2,M.ashlar)
    m.box(edge,h-.068,v,.695,.18,w,white,M.marble)
    const n=Math.ceil(w/1.963)
    for(let i=0;i<=n;i++)m.post(edge,h-.023,low+w*i/n,1.159,.042,green,M.metal,6)
    for(const k of [.362,.701,1.093])m.box(edge,h+k,v,.058,.056,w,green,M.metal)
    for(const d of [edge-.379,edge+.286])m.box(d,.137,v,.23,.345,w,grey,M.marble)
    city.solid(...p(edge,v),.61,w,a,h+1.109)
  }
  m.at(pose(x,y,z,a),()=>{
    wall(-54.39,-38.286)
    wall(-33.714,33.714)
    wall(38.286,52.724)
    for(const v of [-36,36]){
      const n=Math.ceil(h/.167),length=.351*n
      const u=edge+length
      for(let j=0;j<n;j++){
        const d=u-.351*(j+.5),H=(j+1)*h/n
        m.box(d,H*.5-.388,v,.354,H+.776,4.542,0xdfd5c6,M.plaster)
        m.box(d+.135,H+.013,v,.079,.031,4.561,white,M.marble)
        city.addStep(...p(d,v),.354,4.535,a,y+H+.014)
      }
      for(const s of [-1,1]){
        const b=v+2.199*s
        for(let j=0;j<=4;j++)m.post(u-j*length/4,-.077,b,1.218+h*j/4,.043,green,M.metal,7)
        for(const H of [.311,.784,1.147])m.tube([u,H,b],[edge,H+h,b],.043,.043,green,M.metal,7)
        city.solid(...p(edge+length*.5,b),length,.071,a,h+1.241)
      }
    }
    // A continuous surface on the high side links the auxiliary courts.
    m.floor(edge-5.73,h-.025,0,11.44,105.6,0xe0d5c6,M.tile,[0,0,3,33])
    city.addStep(...p(edge-5.73,0),11.436,105.6,a,level-.012)
  })
  // Back the terrain mesh off the vertical face. Even its last 3 m
  // triangle stays under the deck and cannot stick through the masonry.
  city.land.platform(...p(edge-2.441,0),3.921,53.174,a,.67,y)
  city.land.platform(...p(edge-8.06,0),3.48,52.8,a,.616,level)
  world.attachLandmark(...p(edge,0),m,58,453,.214)
}

// The F-7 pitch and the two courts use a different axis from the F-11.
// Keep the full-size park independent of the school on its eastern edge.
export function otherMolinosCourts(world){
  if(!world.city.survey)return
  const pitch=world.city.pitches.find(f=>f.id===61)
  const tier=pitch?pitch.y-.036+2.045:null
  const add=([x,z,a],w,d,draw,level=tier)=>precinct(world,[x,z,a],[w,d],[0,0,w,d],/molinos/i,null,draw,{survey:[x,z,1,a],margin:4.8,level,distance:426})
  add([1800.93,-1010.24,.0498],44.673,64.122,schoolField)
  add([1794.84,-1066.06,Math.PI*.5+.0488],41.617,22.335,redCourt)
  for(const [x,z,a] of [[1812.08,-1054.26,.0497],[1796.47,-1093.24,Math.PI*.5+.056]]){
    add([x,z,a],10.71,20.78,site=>{
      const glass=new LandmarkMesh()
      glass.at(pose(x,site.y,z,a),()=>padel(site,0,0,glass,61))
      if(glass.n)world.attachLandmark(x,z,glass,18,278,.117,false,true)
    })
  }
  add([1851.63,-1112.39,-.1568],57.91,29.37,changingRooms,null)
  if(pitch)terrace(world,pitch,tier)
}
