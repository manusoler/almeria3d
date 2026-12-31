import { clamp,diff,mul,point,pose } from './math.js'
import { Surbus } from './surbus.js'
import { design } from './bus-trip.js'
import { driverDisplay } from './bus-cabin.js'
import { cluster } from './cockpit.js'
import { M,rgb } from './mesh.js'
import { bodyFrame,steeringPose } from './chassis.js'
import { halfTrack,wheelDesign } from './body-spec.js'
import { bodySpec,roadParts } from './fleet.js'
import { roadWheel,rollingWheels,vehicleTint } from './auto-parts.js'
import { tripCounter } from './taxi.js'
import { wingTransform } from './mirrors.js'

export function driverArms(view,items,model,wheel,x,y,z,scale=1){
  for(const s of [-1,1]){
    const wrist=point(wheel,[s*.164,.07,.029])
    const elbow=[x+s*.246*scale,y,z],v=diff(wrist,elbow)
    const arm=pose(...elbow,Math.atan2(v[0],-v[2]),Math.atan2(v[1],Math.hypot(v[0],v[2])))
    const length=Math.hypot(...v)
    for(let i=8;i<11;i++)arm[i]*=length
    items.push({mesh:view.arm,model:mul(model,arm)})
  }
}
function makeVehicle(renderer,modelId,occupied,paint,lift){
  const tax=roadParts(modelId,occupied,paint,lift),b=bodySpec(modelId)
  const openings=tax.openings
  for(const s of [-1,1]){
    const f=openings[s].front
    for(let i=15;i<f.n*28;i+=28)if(f.bytes[i]===M.paint){
      f.bytes[i]=M.body
      if(paint)f.bytes.set(rgb(paint),i+1)
    }
    for(const k in openings[s])openings[s][k]=renderer.upload(openings[s][k])
  }
  return {body:renderer.upload(tax.body),panes:renderer.upload(tax.glass),spec:b,openings}
}
const transform=(base,x,z,a)=>a?mul(base,mul(pose(x,0,z,a),pose(-x,0,-z))):base

const bodyMeshes=tax=>[tax.body,tax.panes,...Object.values(tax.openings).flatMap(Object.values)]

// Las ruedas, el cuadro y el volante se comparten con el siguiente modelo.
export function unloadPreview(view,style){
  const model=view.cab?.models[style]
  if(model && view.renderer.unload)
    for(const mesh of bodyMeshes(model))view.renderer.unload(mesh)
}

export function drawRoadCar(view,items,c,inside,hide,transfer,model,paint){
  const w=c.work,renderer=view.renderer,start=items.length
  const cache=view.cab??={models:{},trip:{},wheels:{}}
  const id=model?.id??w.modelId,lift=model?.lift||0
  const index=id+(w?.customer?16:0)
  let tax=cache.models[index]
  if(tax && tax.paint!==paint){
    for(const mesh of bodyMeshes(tax))
      renderer.free(mesh)
    tax=null
  }
  if(!tax){
    tax=cache.models[index]=makeVehicle(renderer,id,!!w?.customer,paint,lift)
    tax.paint=paint
  }
  const b=tax.spec,base=pose(c.x,c.y,c.z,c.yaw,c.pitch,c.roll)
  const shell=bodyFrame(c,base)
  const body=lift?mul(shell,pose(0,lift,0)):shell
  const tint=vehicleTint({...c,braking:c.brake})
  items.push({mesh:tax.body,model:shell,tint,cast:true,hidden:hide})
  if(!hide){
    if(!model)items.push({mesh:tripCounter(renderer,{odometer:w.trip},cache.trip),model:body})
    if(!inside)items.push({mesh:tax.panes,model:shell,blend:true})
  }
  const motion=w?.exchange
  for(const s of [-1,1]){
    const p=tax.openings[s]
    const front=transform(shell,b.hingeX*s,b.hinge,transfer?.side===s?-s*transfer.door:0)
    const rear=transform(shell,(b.w-.057)*s,b.split,motion?.s===s?-s*motion.door:0)
    items.push({mesh:p.front,model:front,cast:true,tint,hidden:hide})
    items.push({mesh:p.rear,model:rear,cast:true,tint,hidden:hide})
    if(!inside && !hide){
      items.push({mesh:p.frontPane,model:front,blend:true})
      items.push({mesh:p.rearPane,model:rear,blend:true})
    }
  }
  const tyres=cache.wheels[id]??=renderer.upload(roadWheel(b.r,b.tyreWidth,wheelDesign(id)))
  rollingWheels(items,c,base,tyres,b.axles,halfTrack(b,true),b.r,{cast:true,hidden:hide||inside})
  items.push({mesh:view.shadow,model:base,blend:true})
  const wheel=steeringPose(c.steer,true)
  if(!hide)items.push({mesh:inside?view.steering:view.outline,model:mul(body,wheel)})
  if(inside){
    driverArms(view,items,body,wheel,-.382,.731,.021)
    cluster(items,c,body,view.characters,-.384,1.022,-.622)
    for(const s of [-1,1]){
      const fraction=s<0?c.rev:Math.min(Math.abs(c.speed)*.022,1)
      const needle=pose(s<0?-.497:-.302,.989,-.66,0,0,3.862-fraction*4.49)
      items.push({mesh:view.needle,model:mul(body,needle)})
      if(c.flashing && (c.hazards||c.signal===s))
        items.push({mesh:view.arrows,model:mul(body,pose(-.397+s*.013,1.065,-.658,0,0,s===1?0:Math.PI))})
      if(s<0?c.blindLeft:c.blindRight){
        const lamp=mul(wingTransform(s),pose(s*(.065+b.w-.901),.023,.004))
        items.push({mesh:view.warning,model:mul(body,lamp)})
      }
    }
  }
  for(let i=start;i<items.length;i++)items[i].ownCar=true
}

export function drawCoach(view,items,c,inside,hide){
  const bus=view.surbus??=new Surbus(view.renderer,true)
  const body=pose(c.x,c.y,c.z,c.yaw,c.pitch+c.dive*.411,c.roll+c.lean)
  const b=design(c),first=items.length,start=b.desk?0:b.start
  const base=b.desk?mul(body,b.desk):body
  bus.draw(items,c,body,0)
  const wheel=pose(-.705,1.394,start+.716,0,-.856,clamp(-c.steer*3.6,-1.69,1.69))
  items.push({mesh:inside?view.steering:view.outline,model:mul(base,wheel)})
  if(inside){
    driverArms(view,items,base,wheel,-.705,1.314,start+1.054)
    const screen=mul(base,pose(-.313,1.572,start+.321,0,.07))
    items.push({mesh:driverDisplay(view.renderer,c,view.coachScreen??={}),model:screen})
    cluster(items,c,screen,view.characters,-.091,.02,.021,1.65)
    for(const s of [-1,1]){
      const fraction=s<0?c.rev:Math.min(Math.abs(c.speed)*.036,1)
      const needle=pose(-.705+s*.215,1.414,start+.504,0,0,3.862-fraction*4.49)
      items.push({mesh:view.needle,model:mul(base,needle)})
      if(c.flashing && (c.hazards||(c.signal||c.indicated)===s))
        items.push({mesh:view.arrows,model:mul(base,pose(-.705+s*.079,1.469,start+.508,0,0,s===1?0:Math.PI))})
      if(s<0?c.blindLeft:c.blindRight){
        const lamp=b.desk?pose(s*1.234,1.513,-3.276):pose(s*(s>0?1.556:1.727),2.106,start-.205)
        for(let i=0;i<12;i++)lamp[i]*=2.21
        items.push({mesh:view.warning,model:mul(body,lamp)})
      }
    }
  }
  for(let i=first;i<items.length;i++){
    const o=items[i]
    o.ownCar=true
    if(hide || inside && o.blend)o.hidden=true
  }
}
