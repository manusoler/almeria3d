import { M } from './mesh.js'
import { clamp, pose } from './math.js'
import { letters } from './lettering.js'

// El hueco central se ve desde las tres plantas. Se sube primero por la
// derecha y luego por la izquierda. Las dos escaleras tienen las mismas
// huellas, tanto en las colisiones como en la malla y en el plano.
const stone=0xe6ded0,pale=0xfffbf1,iron=0x343b3c,walnut=0xa26943,steel=0x8c918d
function rail(m,glass,x,y,z,w,ang=0,slope=0){
  m.at(pose(x,y,z,ang),()=>{
    const n=Math.ceil(w/2.09)
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5)
      m.box(u,.557+u*slope,0,.045,1.115,.063,steel,M.metal)
    }
    for(const high of [.101,1.113]){
      m.tube([-w/2,high-w*.5*slope,0],[w/2,high+w*.5*slope,0],.059,.059,high>1?walnut:iron,M.metal,6)
    }
  })
  const p=(u,v)=>[u,v+u*slope,0]
  glass.at(pose(x,y,z,ang),()=>glass.quad(p(-w/2,.13),p(w/2,.13),p(w/2,1.067),p(-w/2,1.067),0x92b0b4,M.balustrade))
}

function landing(m,x,z,w,d,y){
  m.box(x,y-.188,z,w,.36,d,pale,M.plaster)
  m.floor(x,y,z,w,d,stone,M.porcelain,[0,0,w/1.26,d/1.26])
  m.box(x,y-.388,z,w,.053,d,0xc0ad96,M.iroko)
  const count=Math.ceil(Math.max(w,d)/2.488)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count-.5
    m.box(x+(w>d?w*t:0),y-.421,z+(d>w?d*t:0),w>d?1.831:.141,.042,d>w?1.831:.141,0xfff0cc,M.light)
  }
}

export function exhibition({width,depth,atrium,end,rise,run,top,signs}){
  const count=Math.round(rise/.18),step=rise/count,tread=run*2/count
  const baseFor=s=>s===1?0:rise
  const height=(z,s)=>baseFor(s)+step*clamp(Math.floor((run-z*s)/tread)+1,0,count)

  function museumHeight(x,z,last=0){
    if(Math.abs(x)>atrium && Math.abs(z)<run){
      const side=Math.sign(x),y=baseFor(side)
      if(last>=y-.01 && last<=y+rise+.01)return height(z,side)
    }
    if(Math.abs(x)<atrium && Math.abs(z)<end)return 0
    return rise*Math.round(last/rise)
  }

  function museumCeiling(x,z,last){
    if(last>=rise*2-.01)return top
    if(Math.abs(x)<atrium && Math.abs(z)<end)return top
    if(Math.abs(z)<run && Math.abs(x)>atrium && last>=baseFor(Math.sign(x)))return x<0?top:rise*2-.38
    const floor=Math.round(last/rise)
    return floor>=2?top:rise*(floor+1)-.38
  }

  function stairs(m,r,glass,s){
    const base=baseFor(s),w=width-atrium,x=(width+atrium)*.5*s
    for(let i=0;i<count;i++){
      const z=(run-(i+.5)*tread)*s,y=height(z,s)
      m.box(x,(y+base)*.5,z,w,y-base,tread+.001,stone,M.marble)
      m.box(x,y-.027,z,w+.023,.054,tread+.032,pale,M.marble)
      m.box(x,y+.002,z+s*(tread/2-.022),w,.005,.033,iron,M.metal)
      if(i%3===0)m.box(x,y-.073,z+s*(tread/2+.011),w*.82,.023,.022,0xffdb9c,M.light)
    }
    for(const u of [atrium+.076,width-.102])rail(m,glass,u*s,base+rise/2+.09,0,run*2,
      Math.PI/2,-s*rise/(2*run))
    // El borde vertical de cada tramo impide entrar bajo los peldaños.
    r.storey=base
    r.block(x,-run*s,w,.08,rise)
    r.storey=base+rise
    r.block(x,run*s,w,.077,1.24)
    rail(m,glass,x,base+rise,run*s,w)
    r.storey=null
    m.at(pose(x,base,run*s+s*2.166,s>0?0:Math.PI),()=>{
      m.box(0,rise-.944,0,Math.min(3.172,w-.226),.62,.107,iron,M.metal)
      letters(m,signs[s>0?0:1],[0,rise-.94,.064],[1,0],Math.min(2.866,w-.42),.386,pale)
      for(const u of [-1,1])m.box(u*Math.min(1.262,w*.378),rise-.489,0,.026,.441,.026,steel,M.metal)
    })
  }

  function galleries(m,r,glass){
    const w=width-atrium
    for(const s of [-1,1]){
      stairs(m,r,glass,s)
      // Los muretes laterales conducen al inicio de cada tramo.
      r.block(s*atrium,0,.11,run*2,2*rise+.99)
      m.box(s*atrium,.41,0,.144,.827,run*2,stone,M.marble)
      for(const z of [-end,-run,run,end]){
        m.box(s*atrium,(top-.26)/2,z,.246,top-.26,.246,pale,M.marble)
        m.box(s*atrium,.22,z,.296,.473,.296,iron,M.metal)
        r.block(s*atrium,z,.296,.296)
      }
      for(const y of [rise,rise*2]){
        const x=s*(atrium+w/2)
        r.storey=y
        landing(m,0,s*(depth+end)/2,width*2,depth-end,y)
        rail(m,glass,0,y,s*end,atrium*2)
        r.block(0,s*end,atrium*2,.115,1.172)
        r.block(s*atrium,0,.115,2*end,1.172)
        if(y===baseFor(s)+rise){
          for(const v of [-1,1]){
            const middle=v*(end+run)/2
            landing(m,x,middle,w,end-run,y)
            rail(m,glass,s*atrium,y,middle,end-run,Math.PI/2)
          }
        }else{
          landing(m,x,0,w,end*2,y)
          rail(m,glass,s*atrium,y,0,end*2,Math.PI/2)
        }
        r.storey=null
      }
    }
  }

  function museumPlan(g,last){
    const deck=Math.round(last/rise)
    if(deck>0){
      g.fillStyle='#192933'
      g.fillRect(-atrium,-end,atrium*2,2*end)
    }
    for(const s of [-1,1]){
      const x=(width+atrium)/2*s,y=baseFor(s)
      if(last<y-.01 || last>y+rise+.01)continue
      g.fillStyle='#e2b669'
      const a=(width-atrium)*.422
      for(let i=0;i<count;i++)g.fillRect(x-a,(i-count/2)*tread,2*a,.138)
      g.beginPath()
      g.moveTo(x-a*.8,s*1.1);g.lineTo(x,-s*1.8);g.lineTo(x+a*.8,s*1.1)
      g.fill()
    }
  }
  return {width,depth,atrium,end,rise,galleries,level:museumHeight,ceiling:museumCeiling,drawPlan:museumPlan}
}

export const archaeology=exhibition({
  width:10.72,depth:18,atrium:6.56,end:10.89,rise:4.32,run:4.8,top:14.98,signs:['1  LOS MILLARES','2  EL ARGAR']
})
