import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { entrance, fitPlot } from './plots.js'
import { fitMesh } from './architecture.js'
import { plant } from './landscape.js'

// Local coordinates relative to a whole site. Use one building to register
// the group with the map, then fit the outbuildings around public streets.
export function precinct(world,origin,footprint,main,pattern,id,draw,options={}) {
  const {city}=world, [ox,oz,initial]=origin
  const [width,depth]=city.survey && options.dimensions || footprint
  const [u,v,w,d]=main
  const register=city.survey && options.survey
  const fitted=register?[...offset(register,u*register[2],v*register[2],register[3]),register[2],register[3]]:options.anchor||fitPlot(city,...offset(origin,u,v,initial),w,d,initial,pattern)
  if(!fitted)return
  const [cx,cz,s,a]=fitted
  const center=offset([cx,cz],-u*s,-v*s,a)
  const [x,z]=center
  if(id!=null)entrance(city,id,origin,[x,z,s,a])
  const point=(u,v)=>offset(center,u*s,v*s,a)
  // El acceso puede quedar muy desplazado con respecto al centro del solar.
  // El perfil se mide a lo largo del recinto, de atrás hacia la calle.
  const {grade,shiftZ=0}=options
  const [px,pz]=point(options.shift??0,shiftZ)
  const profile=grade && (s!==1 || shiftZ)?v=>s*grade(v/s+shiftZ):grade
  const y=city.land.platform(px,pz,width*s*.5,depth*s*.5,a,options.margin??10,options.level,profile)
  const free=(u,v,w,d,angle=0)=>!!city.site(...point(u,v),w*s,d*s,a+angle,0)
  const block=(u,v,w,d,h,angle=0)=>city.solid(...point(u,v),w*s,d*s,a+angle,h*s)
  const step=(u,v,w,d,h,angle=0)=>city.addStep(...point(u,v),w*s,d*s,a+angle,y+h*s)
  const soffit=(u,v,w,d,h,angle=0)=>city.addCeiling(...point(u,v),w*s,d*s,a+angle,y+h*s)
  const tree=(u,v,type,h,angle=0)=>plant(city,...point(u,v),type,h*s,a+angle)
  const part=(u,v,w,d,h,fn,angle=0,required=false)=>{
    if(!required && !free(u,v,w,d,angle))return false
    if(h)block(u,v,w,d,h,angle)
    m.at(pose(u,grade?.(v)??0,v,angle),fn)
    return true
  }
  const m=new LandmarkMesh()
  m.at(pose(x,y,z,a),()=>draw({m,city,world,point,y,s,a,block,step,soffit,free,part,tree,grade,local:city.map.source==='local'||!!register,survey:!!register}))
  fitMesh(m,x,y,z,s)
  if(m.n)world.attachLandmark(px,pz,m,Math.hypot(width,depth)*s*.54+6,options.distance??588,options.light??.35)
}

export function sheet(m,x,y,z,w,h,color,material=M.metal){
  const l=x-w*.5,r=x+w*.5
  m.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],color,material)
}

// Vertical slats as planes keep the spaces between the bars open, even on
// very long railings. Model every pilaster to retain the silhouette at corners.
export function bars(m,w,z,y,h,c=0x235940,spacing=.157){
  const n=Math.ceil(w/spacing)
  for(let i=0;i<n;i++)sheet(m,(i+.5-n*.5)*w/n,y,z,.034,h,c)
  for(const a of [y+.142,y+h-.115])m.box(0,a,z,w,.049,.048,c,M.metal)
}

export function fence(site,from,to,c=0x285e4c,tint=0xf2e5cf,brick=false,base=.81,h=2.26){
  const {part}=site,[x,z]=from,dx=to[0]-x,dz=to[1]-z
  const length=Math.hypot(dx,dz),a=Math.atan2(dz,dx)
  const n=Math.ceil(length/(site.grade && dz?3.1:10.2)),w=length/n
  for(let i=0;i<n;i++){
    const t=(i+.5)/n
    part(x+dx*t,z+dz*t,w-.065,.261,h,m=>{
      const depth=site.grade ? .86 : .28
      m.box(0,(base-depth)*.5,0,w,base+depth,.29,tint,M.plaster)
      if(brick)for(const side of [-1,1]){
        const v=side*.15
        m.quad([-w/2,-.18,v],[w/2,-.18,v],[w/2,base,v],[-w/2,base,v],0xe9ddd2,M.brick,[0,0,w/4.7,(base+.18)/4.7])
      }
      m.box(0,base,0,w,.078,.351,0xe3dccf,M.marble)
      bars(m,w,0,base,h-base,c)
      for(let j=0;j<3;j++){
        const u=(j/3-.5)*w
        m.box(u,h/2,0,j?.081:.314,h,j?.08:.332,j?c:tint,M.plaster)
        if(!j)m.box(u,h,0,.357,.111,.365,0xd7d0c3,M.plaster)
      }
    },a)
  }
}
