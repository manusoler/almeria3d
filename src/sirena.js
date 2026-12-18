import { M, tint } from './mesh.js'
import { TAU, pose, unit, diff, cross } from './math.js'

// A small, independent bronze study for the oval pool at the end of the
// avenue. Successive sections are normal to the tangent of a swept spine.
const bronze=0xb3986c, patina=0x819d8f, deep=0x507264
function cast(m,sections,paint,n=16){
  const ring=(q,i)=>{
    const [x,y,z,rx,rz]=q
    const a=sections[Math.max(i-1,0)],b=sections[Math.min(i+1,sections.length-1)]
    const t=unit(diff(b,a).slice(0,3)),u=unit(cross(t,Math.abs(t[2])<.97?[0,0,1]:[0,1,0])),v=unit(cross(u,t))
    return Array.from({length:n},(_,j)=>{
      const theta=j*TAU/n
      const d=rx*Math.cos(theta),h=rz*Math.sin(theta)
      return [x+u[0]*d+v[0]*h,y+u[1]*d+v[1]*h,z+u[2]*d+v[2]*h]
    })
  }
  let p=ring(sections[0],0)
  for(let i=1;i<sections.length;++i){
    const q=ring(sections[i],i)
    for(let j=0;j<n;++j){
      const k=(j+1)%n
      const c=tint(paint,.967+.071*Math.sin(i*3.1+j*.74))
      m.quad(p[j],p[k],q[k],q[j],c,M.metal)
    }
    p=q
  }
}

// Five facets on the tail fan catch light separately, with gaps between the rays.
function fan(m){
  for(let i=0;i<5;i++){
    const s=i/4,h=.52+.73*s
    const a=[.55,.604,.003],b=[1.149-.611*s,h+.539*Math.sin(.85*s),-.061+.114*s]
    const pt=(t,w)=>[a[0]+t*(b[0]-a[0])+.181*Math.sin(t*Math.PI)-w*.063,
      a[1]+t*(b[1]-a[1])+.197*Math.sin(t*Math.PI)+w*.134,a[2]+t*(b[2]-a[2])-.187*Math.sin(t*Math.PI)]
    for(let j=0;j<7;j++){
      const t=j/7,k=(j+1)/7
      m.quad(pt(t,-1),pt(t,1),pt(k,1),pt(k,-1),i%2?bronze:patina,M.metal)
      m.tube(pt(t,1),pt(k,1),.027,.023,0xa18b5d,M.metal,6,false)
    }
  }
}

function statue(m){
  cast(m,[
    [.55,.674,-.035,.112,.128],[.667,.419,0,.139,.174],[.551,.231,.034,.177,.214],
    [.337,.145,.024,.165,.186],[.019,.14,.012,.162,.18],[-.317,.236,0,.174,.192],
    [-.582,.465,.023,.189,.201],[-.711,.818,.061,.238,.246],[-.662,1.235,.092,.259,.283],
    [-.478,1.621,.061,.349,.383],[-.246,1.928,.014,.426,.43],[-.033,2.218,-.064,.441,.454],
    [.064,2.43,-.103,.344,.324],[.145,2.68,-.102,.273,.241],[.224,2.915,-.054,.322,.281],
    [.246,3.124,.054,.426,.334],[.181,3.288,.114,.416,.349],[.124,3.439,.146,.34,.247],
    [.12,3.513,.135,.149,.153],[.075,3.584,.071,.122,.136],[0,3.623,.011,.078,.115]
  ],patina,22)
  fan(m)
  // Fine raised arcs in the cast surface define scales on the curling tail.
  for(let i=0;i<10;i++){
    const y=.93+.113*i,r=.247+.0174*i
    const x=-.682+.512*Math.pow(i/10,1.681)
    const p=t=>[x+Math.sin(t)*r,y+.14*Math.sin(t)+.047*Math.sin(4*t),.091-.009*i+Math.cos(t)*r]
    for(let j=0;j<16;j++)m.tube(p(j*TAU/16),p((j+1)*TAU/16),.011,.013,deep,M.metal,5,false)
  }
  for(const s of [-1,1]){
    cast(m,[[.124+s*.283,3.308,.115,.149,.152],[.146+s*.421,3.185,.161,.132,.107],
      [.149+s*.518,2.971,.186,.12,.099],[.076+s*.428,2.726,.151,.093,.076],
      [-.076+s*.318,2.485,.157,.081,.069],[-.149+s*.251,2.37,.14,.03,.021]],bronze,11)
  }
  m.ellipsoid(.045,3.711,-.085,.211,.257,.231,bronze,M.metal,16,10)
  m.ellipsoid(-.008,3.832,.092,.146,.111,.095,bronze,M.metal,10,5)
  for(let j=-4;j<=4;j++){
    const x=j*.044
    cast(m,[[x+.113,3.933,.034,.041,.045],[x+.013,3.976,-.178,.099,.085],
      [x-.082,3.789,-.344,.095,.102],[x-.128,3.514,-.432,.089,.082],
      [x-.043,3.221,-.451,.074,.071],[x-.159,2.94+.031*j,-.433,.034,.033],
      [x-.224,2.817+.047*j,-.408,.005,.009]],j%3===0?deep:patina,8)
  }
}

export function bronzeFigure(m,u,y,v,angle=.134){
  m.at(pose(u,y,v,angle),()=>{
    for(let i=0;i<5;++i){
      const r=1.293-.097*i
      m.post(0,i*.254,0,.259,r,i%2?0xedece3:0xf9f6f1,M.marble,8,r-.084)
    }
    m.post(0,1.261,0,.092,.977,0xe5e5d7,M.marble,8)
    m.post(0,1.353,0,.093,.665,deep,M.metal,16)
    m.at(pose(0,1.425,0,0),()=>statue(m))
  })
}
