import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random, seedAt } from './math.js'
import { plant } from './landscape.js'
import { prism } from './facade.js'

// Large sites have a constant local frame but the pavement can change
// height by several metres from one entrance to the next.
export function forecourt(world,origin,draw,radius,range=846){
  const {city}=world,[x,z,a]=origin,m=new LandmarkMesh(),rng=random(seedAt(x,z))
  const y=city.land.base(x,z),p=(u,v)=>offset(origin,u,v,a)
  const h=(u,v)=>city.land.base(...p(u,v))-y
  const on=(u,v,t=0)=>[u,h(u,v)+t,v]
  const at=(u,v,direction,fn)=>m.at(pose(...on(u,v),direction),fn)
  const rect=(u,v,w,d,top,ang=0)=>city.solid(...p(u,v),w,d,a+ang,top)
  const soffit=(u,v,w,d,h,turn=0)=>city.addCeiling(...p(u,v),w,d,a+turn,y+h)
  const prop=(u,v,r,top)=>city.prop('wall',...p(u,v),a,r,top)
  const tree=(u,v,type='palm',height=7,angle=0)=>plant(city,...p(u,v),type,height,a+angle)
  const volume=(polygon,bottom,top,paint,mat=M.plaster,roof)=>{
    prism(m,polygon,bottom,top,paint,mat,roof)
    city.solidShape(polygon.map(q=>p(...q)),top-bottom)
  }
  const tarde=[]
  const provisional=(u,v,w,d,turn)=>{
    const {land}=city,nx=Math.ceil(w/3),nz=Math.ceil(d/3)
    for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
      const q=p(...offset([u,v],(i/nx-.5)*w,(j/nz-.5)*d,turn)),b=land.base(...q)
      if(Math.abs(land.grades.height(...q,b)-b)>.05)return true
    }
    return false
  }
  // Following the ground on a small grid keeps paint and paving visible at
  // crests without moving pedestrian and vehicle physics to separate levels.
  const patch=(u,v,w,d,paint,mat=M.tile,t=-.057,scale=4,turn=0,solo=m)=>{
    const nx=Math.ceil(w/2.36),nz=Math.ceil(d/2.36)
    if(solo===m){
      if(t>-.12)city.land.solado(...p(u,v),w,d,a+turn)
      // Junto a una calle la cota cambia al ajustar las pendientes. Esos
      // parches se dibujan después, con la misma altura que se pisa.
      if(world.aplazados && provisional(u,v,w,d,turn)){
        tarde.push(malla=>patch(u,v,w,d,paint,mat,t,scale,turn,malla))
        return
      }
    }
    const pt=(i,j)=>on(...offset([u,v],(i/nx-.5)*w,(j/nz-.5)*d,turn),t)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      solo.quad(pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),paint,mat,
        [i*w/nx/scale,j*d/nz/scale,(i+1)*w/nx/scale,(j+1)*d/nz/scale],UP)
    }
  }
  // One row of bays facing a marked aisle. Do not cover mapped traffic
  // lanes with parked vehicles, including the sweeping ends of aisles.
  const bays=(u,v,turn,n,pitch=2.57,rate=.62)=>{
    const pt=(l,b)=>offset([u,v],l,b,turn)
    const q=(l,b,t)=>on(...pt(l,b),t)
    const line=(from,to,b1,b2)=>m.quad(q(from,b2,-.028),q(to,b2,-.028),q(to,b1,-.028),q(from,b1,-.028),0xfff8dc,M.stripe,undefined,UP)
    for(let i=0;i<n;i++){
      const l=pitch*(i-n*.5),mid=l+pitch*.5
      const [x,z]=p(...pt(mid,0))
      if(city.net.surface(x,z,.477))continue
      line(l-.045,l+.045,-2.433,2.426)
      line(l,l+pitch,2.349,2.438)
      line(l,l+.37,-2.43,-2.337)
      line(l+pitch-.37,l+pitch,-2.43,-2.337)
      if(i===n-1)line(l+pitch-.045,l+pitch+.045,-2.433,2.426)
      if(rng()>rate)continue
      const yaw=a+turn+(rng()>.72?0:Math.PI)+(rng()-.5)*.05
      if(![-1.42,0,1.42].every(d=>{
        const pt=offset([x,z],0,d,yaw)
        return !city.net.surface(...pt,1.04) && !city.collision(...pt,.989)
      }))continue
      city.prop('parked',x,z,yaw,1.26,1.53,Math.floor(rng()*12)).padHeight=-.042
    }
  }
  const site={city,world,m,x,y,z,a,p,h,on,at,tree,rect,prop,soffit,volume,patch,bays,rng}
  m.at(pose(x,y,z,a),()=>draw(site))
  world.attachLandmark(x,z,m,radius,range,.43)
  if(tarde.length)world.aplazados.push(()=>{
    const suelo=new LandmarkMesh()
    suelo.at(pose(x,y,z,a),()=>{for(const dibuja of tarde)dibuja(suelo)})
    world.attachLandmark(x,z,suelo,radius,range,.43)
  })
  return site
}

export function broadleaf(m,seed,height=1.94,pot=0xa1322a){
  const rng=random(seed)
  if(pot){
    m.post(0,-.235,0,.922,.301,pot,M.plaster,16,.537)
    m.post(0,.655,0,.093,.554,pot,M.plaster,16,.554)
    m.post(0,.738,0,.036,.499,0x483824,M.dirt,16)
  }
  const base=pot?.766:0
  for(let i=0;i<16;i++){
    const a=2.39997*i,h=height*(.527+.48*rng()),w=.097+height*.065
    const radius=height*(.466-i*.021)*(.662+rng()*.418)
    const col=tint(i%2?0x458033:0x326330,.772+rng()*.448)
    m.at(pose(0,base,0,a),()=>{
      m.tube([0,-.186,.099],[0,h*.54,radius*.46],.028,.018,0x568444,M.plaster,4,false)
      const low=[0,h*.38,radius*.34],mid=[0,h*.849,radius*.68],high=[0,h,radius]
      for(const s of [-1,1]){
        const edge=[w*s,h*.786,radius*.645]
        m.tri(low,edge,mid,col,M.plaster,[s*.6,.72,-.34])
        m.tri(mid,edge,high,col,M.plaster,[s*.6,.65,.37])
      }
    })
  }
}
