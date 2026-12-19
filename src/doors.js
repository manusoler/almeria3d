import { mix,pose,TAU } from './math.js'
import { M,tint } from './mesh.js'
import { curvedLine,patch,rounded,sample } from './surface.js'

const rubber=0x171b21,trim=0x30353b,chrome=0xc6cacc

// Recess and a bowed pull follow the skin, including on the rear wings.
export function handle(m,s,skin,z,paint,mat=M.body,detail=false){
  const at=(u,v,d)=>{
    const p=skin(z+u*.098,.162-v*.047)
    p[0]+=s*d
    return p
  }
  patch(m,(u,v)=>at(Math.cos(TAU*u)*v,Math.sin(TAU*u)*v,.0027),
    detail?22:12,1,tint(paint,.51),mat,s<0)
  const grip=(u,v)=>{
    const a=TAU*v,bow=Math.sin(u*Math.PI)**.62
    return at(1.04*(2*u-1),.101+.357*Math.cos(a),.002+.021*bow+.009*Math.sin(a))
  }
  patch(m,grip,detail?14:7,detail?8:4,paint,mat,s<0)
  if(detail){
    curvedLine(m,sample(t=>grip(t,.154),15),.0026,chrome,M.chrome,5)
    curvedLine(m,sample(t=>grip(.789,t),9),.0014,trim,M.rubber,4)
  }
}

// Close the edges of an open panel, and carry the padded lining, pull,
// speaker and window switch with the moving door. The sill stays behind.
export function lineDoor(m,s,start,end,width,skin,belt,paint,mat=M.body){
  const depth=width-.144,span=end-start
  const at=(u,t)=>{
    const z=mix(start,end,u),y=mix(belt(z)[1]-.024,.239,t)
    return [s*(depth+.029*(2*u-1)**4-.016*Math.sin(t*Math.PI)),y,z]
  }
  patch(m,at,12,8,trim,M.rubber,s>0,(u,v)=>.79+.21*Math.sin(v*Math.PI))
  for(const u of [0,1]){
    const z=u?end:start
    const cap=(t,v)=>{
      const p=skin(z,t),q=at(u,t)
      return [mix(p[0],q[0],v),mix(p[1],q[1],v),z]
    }
    patch(m,cap,14,2,paint,mat,s<0)
    curvedLine(m,sample(t=>cap(t,.624),14),.009,rubber,M.rubber,6)
    patch(m,(t,v)=>{
      const a=skin(z,0),b=belt(z)
      return v<.5?a.map((x,j)=>mix(x,b[j],t)):at(u,0)
    },4,1,paint,mat)
  }
  for(const t of [0,1])patch(m,(u,v)=>{
    const z=mix(start,end,u),p=skin(z,t),q=at(u,t)
    return [mix(p[0],q[0],v),mix(p[1],q[1],v)+(!t?.037*Math.sin(Math.PI*v):0),z]
  },14,4,rubber,M.rubber)
  const mid=(start+end)*.5,h=belt(mid)[1]
  const pad=(x,y,z,wide,long,thick,r,c,kind=M.rubber)=>{
    m.at(pose(s*(depth-x),y,z,0,0,s*Math.PI*.5),()=>rounded(m,0,0,0,wide,thick,long,r,c,kind,3))
  }
  pad(.011,h-.157,mid,.193,span*.876,.038,.052,0x20232b,M.cloth)
  pad(.041,h-.266,mid+.019,.061,span*.734,.087,.028,0x383c43)
  pad(.077,h-.232,mid-span*.172,.008,.153,.045,.004,rubber,M.metal)
  pad(.033,h-.133,mid-span*.202,.044,.216,.022,.021,rubber)
  pad(.048,h-.129,mid-span*.21,.018,.137,.016,.009,chrome,M.chrome)
  const speaker=(r,d,c)=>m.tube([s*(depth-.015),.362,start+.17],[s*(depth-d),.362,start+.17],r,r,c,M.rubber,20)
  speaker(.092,.025,0x48484c)
  speaker(.083,.027,rubber)
  for(const j of [-3,-2,-1,0,1,2,3]){
    const w=.074*Math.sqrt(1-(j/4)**2)
    m.box(s*(depth-.029),.362+.019*j,start+.17,.003,.004,w*2,0x36383a,M.rubber)
  }
}
