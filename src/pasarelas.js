import { M } from './mesh.js'
import { clamp, pose } from './math.js'
import { letters } from './lettering.js'

export const rise=5.34
const white=0xf1f0eb,stone=0xbeb9b1,steel=0x9ca8a7,iron=0x202426,safety=0xf7cb49
const runways=[{low:65.82,high:43.52},{low:-43.736,high:-61.83}]
const decks=[[-79.1,-61.83],[-20.124,-11.927],[34.122,43.52]]
const gap=5.512
const incline=({low,high},v)=>rise*clamp((low-v)/(low-high),0,1)

export function galleryHeight(u,v,last=0){
  if(Math.abs(u)<1.879)for(const rail of runways){
    if(v>=rail.high && v<=rail.low)return incline(rail,v)
  }
  return last<rise*.5?0:rise
}
export function conveyor(u,v){
  if(Math.abs(u)<1.835 && Math.abs(u)>.09){
    for(const {high,low} of runways){
      if(u<0 && v>=high-.722 && v<=low+.217)return -1.161
      if(u>0 && v<=low+.72 && v>=high-.216)return 1.161
    }
  }
  return 0
}
export function galleryCeiling(u,v,last){
  if(last>rise*.277 || Math.abs(u)<gap && !decks.some(([a,b])=>v>=a && v<=b))return 13.354
  return rise-.549
}
function rail(m,r,x,z,w,a=0){
  r.block(x,z,w,.135,1.18,a)
  m.at(pose(x,rise,z,a),()=>{
    for(const [h,rad,c] of [[.103,.144,steel],[1.055,.052,iron],[1.133,.06,steel]])
      m.box(0,h,0,w,rad,.104,c,M.metal)
    for(let i=0,n=Math.ceil(w/2.677);i<=n;i++){
      const u=w*(i/n-.5)
      m.box(u,.586,0,.036,.981,.06,steel,M.chrome)
      if(i<n){
        m.tube([u+.08,.25,0],[u+.563,.789,0],.011,.012,0xc0e2e8,M.chrome,4,false)
      }
    }
  })
}
function movingWalk(m,r,runway){
  const {high,low}=runway,d=low-high
  const p=(u,v,h=0)=>[u,incline(runway,v)+h,v]
  const mid=(high+low)*.5
  const wall=(x,lo,hi,c,mat)=>{
    m.quad(p(x,low,lo),p(x,high,lo),p(x,high,hi),p(x,low,hi),c,mat,[0,0,d*.32,.4])
  }
  const face=(x,w,h,t,color,mat)=>{
    m.quad(p(x-w*.5,low,h),p(x+w*.5,low,h),p(x+w*.5,high,h),p(x-w*.5,high,h),color,mat)
    for(const s of [-1,1])wall(x+w*.5*s,h-t,h,color,mat)
  }
  face(0,3.813,.041,.556,iron,M.metal)
  // Two independently moving ridged belts, swept end plates and low
  // overhead signs. Only the ramp itself changes the walker's level.
  for(const s of [-1,1]){
    const x=s*.927
    m.quad(p(x-.882,low,.049),p(x+.882,low,.049),p(x+.882,high,.049),p(x-.882,high,.049),
      0x7d8481,M.belt,[0,0,1,d*2.328*s])
    for(const k of [-1,1]){
      const u=x+k*.807
      face(u,.057,.063,.029,safety,M.metal)
    }
    for(const up of [false,true]){
      const y=up?rise:0,v=up?high-.269:low+.269
      m.floor(x,y+.046,v,1.731,.581,steel,M.metal)
      m.floor(x,y+.058,v,1.731,.071,safety,M.plaster)
      const dir=up?-1:1,forward=(s<0?1:-1)*dir
      m.at(pose(x,y,v+dir*.754,dir<0?Math.PI:0),()=>{
        m.floor(0,.039,0,.768,.738,forward>0?0x12904e:0xaf2834,M.metal)
        m.floor(0,.048,0,.462,.086,white,M.stripe)
        if(forward>0){
          m.floor(0,.055,0,.096,.441,white,M.stripe)
          m.tri([-.216,.066,-.108],[.216,.066,-.108],[0,.066,-.28],white,M.stripe,[0,1,0])
        }
      })
    }
  }
  for(const x of [-1.848,0,1.848]){
    r.block(x,mid,.157,d+.706,1.054)
    face(x,.168,.251,.22,steel,M.metal)
    face(x,.134,1.027,.073,iron,M.rubber)
    face(x,.077,.956,.047,silver,M.metal)
    for(let i=0;i<8;i++){
      const v=low-i/7*d
      m.post(x,incline(runway,v)+.201,v,.78,.024,silver,M.chrome,5)
    }
    for(const s of [-1,1]){
      const y=s===1?0:rise,v=s===1?low:high
      m.box(x,y+.169,v+.234*s,.184,.284,.477,steel,M.metal)
      const point=t=>[x,y+.641+Math.cos(t)*.373,v+s*.373*Math.sin(t)]
      for(let j=0;j<12;j++)m.tube(point(j*Math.PI/12),point((j+1)*Math.PI/12),.048,.043,iron,M.rubber,6,false)
      m.box(x,y+.304,v+.47*s,.096,.079,.03,x===0?0xfda535:0x42eb8c,M.light)
    }
  }
  for(const s of [-1,1]){
    const p0=[s*1.906,.015,low],p1=[s*1.906,.015,high],p2=[s*1.906,rise-.123,high]
    m.tri(p0,p1,p2,stone,M.marble)
    m.tube(p0,p2,.055,.055,steel,M.metal,6)
  }
  m.box(0,rise*.5,high,3.815,rise,.081,0x948a7e,M.marble)
  m.box(0,3.018,high-.065,3.38,.833,.089,iron,M.metal)
  letters(m,'SUBIDA',[0,3.023,high-.123],[-1,0],3.08,.648,white,null,M.backlit)
  r.storey=0
  r.block(0,high+.236,3.754,.574,rise)
  r.storey=null
}

const silver=0xd5dedb
export function passages(m,r,glass){
  const limits=[[-61.83,-20.124],[-11.927,34.122],[43.52,79.1]]
  const deck=(u,v,w,d)=>{
    m.box(u,rise-.313,v,w,.614,d,white,M.plaster)
    m.floor(u,rise+.016,v,w,d,0xc9c8c0,M.porcelain,[0,0,w/.96,d/.96])
  }
  r.storey=rise
  for(const s of [-1,1]){
    deck(s*(gap+21.64)*.5,0,21.64-gap,158.2)
    for(const [start,end] of limits){
      const d=end-start,v=(start+end)*.5
      rail(m,r,s*gap,v,d,Math.PI*.5)
      const pane=(z,y)=>[s*gap,rise+y,z]
      glass.quad(pane(start,.11),pane(end,.11),pane(end,1.053),pane(start,1.053),0x92acb2,M.balustrade)
      m.box(gap*s,rise-.499,v,.109,.081,d,0x4f87e7,M.light)
      m.floor((gap+.827)*s,rise+.031,v,.271,d,iron,M.marble)
    }
  }
  for(const [first,last] of decks){
    deck(0,(first+last)*.5,gap*2+.017,last-first)
    if(first>-79)rail(m,r,0,first,gap*2)
    if(last===-11.927)rail(m,r,0,last,gap*2)
    else for(const s of [-1,1])rail(m,r,s*(gap+1.828)*.5,last,gap-1.828)
    for(const x of [first+.653,last-.653])m.floor(0,rise+.034,x,gap*2,.104,iron,M.marble)
  }
  r.storey=null
  for(const run of runways){
    movingWalk(m,r,run)
    for(const x of [-1.848,0,1.848]){
      const p=(v,h)=>[x,incline(run,v)+h,v]
      glass.quad(p(run.low,.198),p(run.high,.198),p(run.high,1.004),p(run.low,1.004),0x99b3ae,M.balustrade)
    }
  }
}

export function paintPassages(g,h){
  if(h>rise*.5){
    g.fillStyle='#13222f'
    g.fillRect(-gap,-61.83,2*gap,41.706)
    g.fillRect(-gap,-11.927,2*gap,46.049)
    g.fillRect(-gap,43.52,2*gap,35.58)
  }
  for(const {low,high} of runways){
    for(const s of [-1,1]){
      g.fillStyle=s===1?'#dca456':'#5cccd3'
      g.fillRect(.918*s-.8,high,1.6,low-high)
      g.strokeStyle='#15293a';g.lineWidth=.2
      for(let v=high+1.67;v<low;v+=3){
        g.beginPath()
        g.moveTo(s*.918-.48,v-.286*s);g.lineTo(s*.918,v+.286*s);g.lineTo(s*.918+.48,v-.286*s)
        g.stroke()
      }
    }
  }
}
