import { design } from './bus-trip.js'
import { mix,point,pose,smooth } from './math.js'

// Positions on the low floor are in chassis coordinates. Once someone
// reaches the sill their feet follow the actual kerb, including on slopes.
export function coachPeople(view,items,sim,camera){
  const c=sim.car,w=c.work,b=design(c)
  const frame=pose(c.x,c.y,c.z,c.yaw,c.pitch+c.dive*.411,c.roll+c.lean)
  const rider=(x,z,floor,yaw,style,sitting,pace=0)=>{
    const [u,y,v]=point(frame,[x,floor,z])
    const level=x<1.17?y:mix(y,sim.groundY(u,v),smooth(1.117,1.694,x))
    const p={x:u,y:level,z:v,yaw:c.yaw+yaw,gait:pace,speed:pace*1.73,phase:sim.time*9.163+style*.934}
    view.draw(items,p,style,sim.time,false,sitting)
  }
  if(sim.drive && !camera.inside && !camera.hideActor){
    if(b.desk)rider(-.555,-2.337,.77,0,0,1)
    else rider(-.705,b.start+1.069,.831,0,0,1)
  }
  const a=w.exchange,seat=b.desk?-.639:b.start+2.754
  if(!a){
    const p=w.rider
    if(p && (p.x-c.x)**2+(p.z-c.z)**2<72*72){
      view.draw(items,{...p,y:sim.groundY(p.x,p.z),phase:0,gait:0,speed:0},1+(w.served+1)%7,sim.time)
    }
    rider(-.639,seat,.777,0,1+w.served%7,1)
    return
  }
  const t=a.t
  const toAisle=smooth(.056,.564,t)
  const toExit=smooth(.459,1.487,t)
  const off=smooth(1.296,2.733,t)
  const u=-.621*(1-toAisle)+(a.off?.u??2.578)*off
  rider(u,mix(seat,b.doors[1],toExit)+(a.off?.dz||0)*off,mix(.777,.337,toAisle),Math.PI*(toAisle-.5*off),
    1+w.served%7,1-toAisle,smooth(.128,.642,t))
  const on=smooth(.078,1.396,t),walk=smooth(1.178,2.257,t),sit=smooth(2.216,2.708,t)
  rider((a.on?.u??2.72)*(1-on)-.639*sit,mix(b.doors[0],seat,walk)+(a.on?.dz||0)*(1-on),.337+.44*sit,
    -Math.PI*(.5+.5*walk)*(1-sit),1+(w.served+1)%7,sit,.93*(1-sit))
}
