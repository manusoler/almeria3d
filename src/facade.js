import { M } from './mesh.js'
import { distance, pose, area } from './math.js'

// Work on a surveyed frontage in metres. The street is on the +Z side,
// with one end of the facade at -w/2 and the other at +w/2.
export function frontage(m,p,q,fn,base=0){
  const w=distance(p,q)
  if(w<.001)return
  const a=Math.atan2(q[1]-p[1],q[0]-p[0])
  m.at(pose((p[0]+q[0])*.5,base,(p[1]+q[1])*.5,a),()=>fn(w,a))
}

export function prism(m,profile,base,top,color,mat=M.plaster,roof=0xd2c7b5,under=false){
  const pts=area(profile)>0?profile.slice().reverse():profile
  for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length],width=Math.hypot(u-x,v-z)
    if(width<.001)continue
    m.quad([x,base,z],[u,base,v],[u,top,v],[x,top,z],color,mat,[0,0,width/5,(top-base)/5],
      [(z-v)/width,0,(u-x)/width],[.74,.74,1,1])
  }
  if(roof)m.polygon(pts,top,roof,M.plaster)
  if(under)m.polygon(pts,base,color,M.plaster)
}

export function framed(m,x,h,v,width,height,finish=0xf6f2e7,tint=0x516878,crossbar=true){
  m.box(x,h,v,width,height,.115,finish,M.metal)
  m.box(x,h,v+.053,width-.115,height-.139,.044,tint,M.window)
  m.box(x,h,v+.073,.049,height-.102,.053,finish,M.metal)
  if(crossbar)m.box(x,h+.226*height,v+.078,width-.085,.053,.048,finish,M.metal)
}
