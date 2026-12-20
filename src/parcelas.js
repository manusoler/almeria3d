import { LandmarkMesh } from './landmark-mesh.js'
import { M } from './mesh.js'
import { along, area, distance, offset, pose } from './math.js'
import { plant } from './landscape.js'
import { drawFronts } from './tiendas.js'

// Para edificios que conservan exactamente la huella del plano. El propio
// polígono sigue sirviendo de obstáculo, oclusor y silueta lejana. Los ejes
// de cada fachada parten del centro del paño, con +Z hacia la calle.
export function mappedBlock(world,x,z,name,options,facade){
  const {city}=world
  const b=city.blocks.cell(x,z).find(t=>t.name===name && Math.hypot(t.cx-x,t.cz-z)<2)
  if(!b || b.modelled || b.passages || b.minHeight || b.holes?.length)return false
  const m=new LandmarkMesh(),base=city.land.base(b.cx,b.cz)
  const {height=b.height,color=0xfaf5e9,material=M.plaster,roof=0xd6c6b6,light=.36}=options
  const outer=b.outer||(area(b.points)>0?b.points.slice().reverse():b.points)
  for(let i=0;i<outer.length;i++){
    const a=outer[i],q=outer[(i+1)%outer.length],w=distance(a,q)
    if(w<.01)continue
    const mid=along(a,q,.5),yaw=Math.atan2(q[1]-a[1],q[0]-a[0])
    const point=(u,v)=>offset(mid,u,v,yaw)
    const level=(u,v=0)=>city.land.base(...point(u,v))-base
    const tree=(u,v,type,h,angle=0)=>plant(city,...point(u,v),type,h,yaw+angle)
    const rows=b.facades?.get(i)
    m.at(pose(mid[0],base,mid[1],yaw),()=>{
      const bottom=Math.min(level(-w/2),level(w/2),level(0))-.87
      // En un soportal cerrado la reja queda en la línea de la fachada
      // y el paño al fondo. La huella que bloquea el paso no cambia.
      const v=rows?0:-(options.recess?.(w,yaw)||0)
      m.quad([-w/2,bottom,v],[w/2,bottom,v],[w/2,height,v],[-w/2,height,v],
        color,material,[0,0,w/4,(height-bottom)/4],[0,0,1],[.71,.71,1,1])
      if(!rows)facade({city,m,w,level,point,tree,yaw,base,height})
    })
    if(rows)drawFronts(m,rows,city,base+height,base+3.68,true)
  }
  m.polygon(outer,base+height,roof,M.plaster)
  b.modelled=true
  b.height=height
  b.rise=0
  world.attachLandmark(b.cx,b.cz,m,Math.hypot(b.x1-b.x0,b.z1-b.z0)*.5+32,901,light)
  return true
}

// Usa la llegada de barrio solo si también se ha podido colocar su modelo.
export function districtView(city,name,description,access,face,pitch,options={}){
  if(city.collision(...access,.36))return
  city.districtViews??=new Map()
  const view={description,access,p:access,face,pitch,...options}
  if(options.angles)view.angles=options.angles.filter(a=>!city.collision(...a.access,.36))
  city.districtViews.set(name,view)
}
