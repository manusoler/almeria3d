import { cadence } from './marcha.js'
import { canSpawn, entersPlayer } from './contactos.js'
import { clearReverse } from './crossing.js'
import { M, Mesh } from './mesh.js'
import { clamp, damp, len2, offset, pose, TAU } from './math.js'

// Pedestrian areas with no traffic graph (arcades, promenades, shopfronts).
// A lap follows one pavement edge, rounds the end and returns along the
// opposite edge. Keep these paths separate from through street traffic.
export function promenade(city,x,y,z,yaw,length,radius,people){
  const lanes=city.promenades??=[]
  const lap=length*2+TAU*radius
  lanes.push({x,y,z,yaw,length,radius,lap,people})
}

export function sidewalkPose(path,distance){
  const {x,z,y,yaw,length,radius,lap}=path
  const side=lap*.5,bend=Math.PI*radius,s0=distance%lap
  const sign=s0<side?1:-1,d=s0%side
  const arc=Math.max(0,d-length)/radius
  const u=(Math.min(d,length)-length*.5+radius*Math.sin(arc))*sign
  const v=-Math.cos(arc)*radius*sign
  const p=offset([x,z],u,v,yaw)
  const ground=typeof y==='function'?y(...p):y
  const heading=yaw+sign*Math.PI*.5+arc
  return {x:p[0],y:ground,z:p[1],yaw:heading,corner:d>length-.65 || d<.65}
}

export class Strollers{
  constructor(city){
    this.city=city
    this.paths=city.promenades||[]
    this.list=[]
  }
  reset(player,car,traffic,rider){
    this.list.length=0
    this.step(0,player,car,rider,traffic)
  }
  step(dt,player,car,rider,traffic=null){
    if(!this.paths.length)return
    for(const path of this.paths){
      const inRange=len2(player.x-path.x,player.z-path.z)<107+path.length*.5
      if(!inRange || this.list.some(p=>p.path===path))continue
      for(const [d,style,base,pushing=false] of path.people){
        const p={...sidewalkPose(path,d),d,path,style,base,pushing,gait:1,phase:cadence(base)*d,speed:base}
        if(!traffic || canSpawn(traffic,p,'stroller',player,car,rider))this.list.push(p)
      }
    }
    const group=this.list
    for(let i=group.length-1;i>=0;i--){
      const p=group[i]
      const {path}=p
      if(len2(p.x-player.x,p.z-player.z)>142+path.length){
        group.splice(i,1)
        continue
      }
      const last={x:p.x,y:p.y,z:p.z,yaw:p.yaw,pushing:p.pushing,shift:p.shift,d:p.d,phase:p.phase,corner:p.corner}
      const dirX=Math.sin(p.yaw),dirZ=-Math.cos(p.yaw)
      const aside=clearReverse(traffic,p,'stroller',dt,player,car,rider)
      if(aside){
        const dx=aside.x-p.x,dz=aside.z-p.z,step=len2(dx,dz)
        // Conservar el desplazamiento sobre el paseo al volver a andar.
        p.d=(p.d+path.lap+dx*dirX+dz*dirZ)%path.lap
        p.shift=(p.shift||0)+dz*dirX-dx*dirZ
        p.x=aside.x;p.z=aside.z
        if(typeof path.y==='function')p.y=path.y(p.x,p.z)
        p.speed=0;p.gait=clamp(step/dt,0,1)
        p.phase+=step*cadence(step/dt)
        continue
      }
      const occupied=b=>{
        const x=b.x-p.x,z=b.z-p.z,forward=x*dirX+z*dirZ
        return forward>.04 && forward<(p.pushing?2.16:1.04) && Math.abs(x*dirZ-z*dirX)<.59
      }
      const wait=!player.onDeck && occupied(player) || group.some(other=>other!==p && occupied(other))
      p.speed=damp(p.speed,wait?0:p.base*(p.corner?.56:1),wait?9.8:4.71,dt)
      p.d=(p.d+p.speed*dt)%path.lap
      p.gait=clamp(p.speed/.97,0,1)
      p.phase+=p.speed*dt*cadence(p.speed)
      Object.assign(p,sidewalkPose(path,p.d))
      // Give people room to pass on a promenade, including when a player
      // approaches a slower stroller from behind. Keep the offset until the
      // two are abreast, and avoid tables, lift shafts and the waterline.
      const x=player.x-p.x,z=player.z-p.z,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw)
      const along=x*sn-z*cs,side=x*cs+z*sn
      let shift=0
      if(!player.onDeck && Math.abs(along)<(p.pushing?4.1:3.34) && Math.abs(side)<.931){
        const away=p.yieldSide || (side>.023?-1:side<-.023?1:-1)
        if(Math.abs(side)<.814 || p.yieldSide){
          // Al dar la vuelta, el eje lateral gira bajo los pies del
          // jugador. Conservar la separación si ya se estaban apartando
          // hacia el mismo lado por el que ahora pasa el jugador.
          const space=p.pushing?.84:.778
          shift=side+away*space
          if(!p.yieldSide || !p.corner)shift=clamp(shift,-.99,.99)
          if(shift*away>0)p.yieldSide=away
          else shift=0
        }
      }else p.yieldSide=0
      const value=p.shift||0
      const next=value+clamp(shift-value,-dt*1.564,dt*1.564)
      const blocked=k=>{
        const u=p.x+cs*k,v=p.z+sn*k
        return this.city.collision?.(u,v,.302) || p.pushing &&
          (this.city.collision?.(u+sn*.64,v-cs*.64,.315)||this.city.collision?.(u+sn*1.26,v-cs*1.26,.322))
      }
      p.shift=Math.abs(next)<.0005?0:blocked(next)?blocked(value)?0:value:next
      p.x+=cs*p.shift
      p.z+=sn*p.shift
      if(p.shift && typeof path.y==='function')p.y=path.y(p.x,p.z)
      if(entersPlayer(traffic,last,p,'stroller',player,car,rider)){
        Object.assign(p,last,{speed:0,gait:0})
      }
    }
  }
  hit(x,z,r){
    for(const p of this.list){
      if((x-p.x)**2+(z-p.z)**2<(r+.247)**2)return true
      if(!p.pushing)continue
      const dx=x-p.x,dz=z-p.z,cs=Math.cos(p.yaw),sn=Math.sin(p.yaw)
      const localX=dx*cs+dz*sn,localZ=dz*cs-dx*sn
      if(Math.abs(localX)<.249+r && localZ>=-1.304-r && localZ<=-.479+r)return true
    }
    return false
  }
}

// The origin is at the shopper's feet. The handrail is also the target of
// the two arm chains in People.draw, so it remains fixed through each step.
export function groceryCart(){
  const m=new Mesh(6800)
  const metal=0xc6cacc,red=0xc32a31,blue=0x185aa3
  const bar=(a,b,r=.012,col=metal)=>m.tube(a,b,r,r,col,M.chrome,5,false)
  for(const s of [-1,1]){
    const x=s*.262
    for(const v of [-1.203,-.596]){
      m.tube([x-.026,.074,v],[x+.026,.074,v],.071,.071,0x292a2b,M.rubber,10)
      m.tube([x-.038,.074,v],[x+.038,.074,v],.034,.034,metal,M.metal,9)
      m.box(x,.146,v-.029,.041,.134,.058,metal,M.chrome)
      m.box(x,.207,v-.025,.082,.052,.091,red,M.plaster)
    }
    bar([x,.212,-1.249],[x,.212,-.566],.021)
    bar([x,.216,-.616],[x,1.007,-.44],.022)
    bar([x,.598,-1.223],[x,.211,-.64],.019)
    for(const h of [.554,.664,.765,.885])bar([x,h,-.546],[x,h-.055,-1.296],.009)
    for(let i=0;i<11;i++){
      const v=-.56-i*.073
      bar([x,.548-i*.0046,v],[x,.88-i*.0052,v],.006)
    }
    m.box(x,.823,-1.283,.048,.075,.09,red,M.plaster)
  }
  for(const h of [.51,.61,.725,.827])bar([-.26,h,-1.29],[.26,h,-1.29],.009)
  for(let i=-5;i<=5;i++)bar([i*.049,.50,-1.287],[i*.049,.822,-1.287],.007)
  m.box(0,.554,-.918,.518,.018,.729,metal,M.metal)
  m.box(0,.803,-.546,.513,.161,.032,blue,M.plaster)
  m.tube([-.309,1.007,-.44],[.309,1.007,-.44],.03,.03,red,M.plaster,10)
  m.box(-.125,.79,-.914,.196,.444,.548,0xd7b482,M.cloth)
  for(const i of [-1,0,1])m.post(-.125,.911,-.92+i*.093,.23+i*.056,.039,0xbb7d39,M.cloth)
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=.057+.119*j,z=-.68-i*.138
    m.post(x,.572,z,.266,.057,0x7bb8c2,M.plaster,9)
    m.post(x,.63,z,.123,.059,0x30608c,M.plaster,9)
    m.post(x,.837,z,.061,.052,0xbfd2d0,M.glass,9,.027)
    m.post(x,.89,z,.038,.033,blue,M.plaster,9)
  }
  return m
}

export function drawStrollers(view,items,traffic,player,time,nx,nz){
  for(const p of traffic.strollers.list){
    const x=p.x-player.x,z=p.z-player.z
    if(len2(x,z)>72 || x*nx+z*nz< -11)continue
    view.people.draw(items,p,p.style,time)
    if(p.pushing){
      view.cart??=view.r.upload(groceryCart())
      items.push({mesh:view.cart,model:pose(p.x,p.y,p.z,p.yaw),cast:true})
    }
  }
}
