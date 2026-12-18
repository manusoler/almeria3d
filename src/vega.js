import { along, area, bounds, distance, offset, random, seedAt } from './math.js'
import { M, tint } from './mesh.js'
import { SURFACE } from './terrain.js'

// Only the schematic map receives these extra plots. In an imported city
// agricultural buildings are drawn from their own polygons.
export function cultivate(city){
  for(let col=0;col<58;col++)for(let row=0;row<50;row++){
    const r=random(seedAt(col+71,row+13))
    const x=3600+col*72+row*2.9+r()*4,z=-2440+row*87-col*3.2+r()*4
    if(city.land.type(x,z)!==SURFACE.fields || r()<.418)continue
    const yaw=-.046+.061*(r()-.5)
    const w=43+19*r(),d=48+31*r()
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>offset([x,z],u*w*.5,v*d*.5,yaw))
    if(points.some(p=>city.land.type(...p)!==SURFACE.fields || city.land.channel.edge(...p)<9))continue
    const box=bounds(points)
    if(city.available(points,box))city.addBuilding({type:'greenhouse',points,height:3.164+r()*1.196},box)
  }
}
export function greenhouse(m,b,land,detail){
  const poly=b.points,r=random(b.seed)
  let pts=area(poly)>0?poly:poly.slice().reverse()
  const roof=tint(0xf3f4ea,.775+r()*.227),side=tint(0xcfd6cc,.761+r()*.188)
  const h=Math.min(b.height,6.6)
  const at=(p,dy)=>[p[0],land.base(...p)+dy,p[1]]
  const low=p=>at(p,h-.62)
  const post=p=>m.tube(at(p,-.66),at(p,h-.606),.047,.048,0x73706a,M.metal,4,false)
  for(let i=0;i<pts.length;i++){
    const a=pts[i],c=pts[(i+1)%pts.length],len=distance(a,c)
    m.quad(at(a,-.822),at(c,-.822),low(c),low(a),side,M.film,[0,0,len,h],undefined,[.489,.489,1,1])
    if(detail){
      const n=Math.max(1,Math.ceil(len/3.2))
      for(let j=0;j<n;j++)post(along(a,c,j/n))
      m.tube(low(a),low(c),.049,.049,0x73706a,M.metal,4,false)
    }
  }
  if(pts.length!==4){
    m.polygon(pts,land.base(b.cx,b.cz)+h-.62,roof,M.film,1,b.holes)
    return
  }
  if(distance(pts[0],pts[1])>distance(pts[0],pts[3]))pts=[pts[1],pts[2],pts[3],pts[0]]
  const span=distance(pts[0],pts[1]),d=distance(pts[0],pts[3]),n=Math.max(1,Math.round(span/7.42))
  const a=f=>along(pts[0],pts[1],f/n),c=f=>along(pts[3],pts[2],f/n)
  for(let j=0;j<n;j++){
    const front=at(a(j+.5),h+.237),back=at(c(j+.5),h+.237)
    const left=low(a(j)),right=low(a(j+1)),left2=low(c(j)),right2=low(c(j+1))
    m.tri(left,right,front,side,M.film)
    m.tri(left2,back,right2,side,M.film)
    m.quad(left,left2,back,front,roof,M.film,[0,0,d,span/n*.5])
    m.quad(front,back,right2,right,roof,M.film,[0,span/n*.5,d,span/n])
    if(detail)m.tube(front,back,.041,.045,0xe2dfcc,M.metal,4,false)
  }
}
