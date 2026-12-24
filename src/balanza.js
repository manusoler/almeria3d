import { offset, spring } from './math.js'

export const fruit=[
  {name:'Mandarina',grams:80,color:0xff9021},
  {name:'Pera',grams:130,color:0xc2d544},
  {name:'Manzana',grams:200,color:0xcd3541}
]
export const capacity=6
// Cada tanda comienza con dos piezas y termina con el plato lleno.
const orders=[[210,410,820],[280,540,770],[330,490,870]]

export function newOrders(batch=0){
  const targets=orders[batch%orders.length]
  return {batch,targets,index:0,target:targets[0],items:[],grams:0,selected:0,
    edits:0,finished:false,side:false,beam:{value:0,velocity:0}}
}

export function startWeighing(sim){
  if(!sim.nearbyScale)return false
  sim.weighing=newOrders()
  sim.neighbours.reset()
  sim.lookBack=false
  Object.assign(sim.walker,{speed:0,gait:0,vx:0,vz:0,motion:null,stance:null,gesture:0})
  return true
}

export function weigh(s,action){
  if(!s)return false
  const exact=s.grams===s.target
  if(action==='weigh' && s.finished){
    Object.assign(s,newOrders(s.batch+1),{side:s.side})
  }else if(action==='weigh' && exact){
    if(++s.index===s.targets.length)s.finished=true
    else{
      s.target=s.targets[s.index]
      s.items=[]
      s.grams=0
    }
  }else if(action==='undoFruit' || action==='clearFruit'){
    if(!s.finished && s.items.length){
      s.edits++
      if(action==='clearFruit'){s.items=[];s.grams=0}
      else s.grams-=fruit[s.items.pop().kind].grams
    }
  }else if(action==='fruitLeft' || action==='fruitRight'){
    if(!exact)s.selected=(s.selected+(action==='fruitLeft'?-1:1)+fruit.length)%fruit.length
  }else if(action==='weigh' || /^fruit[0-2]$/.test(action)){
    if(action!=='weigh')s.selected=Number(action.at(-1))
    if(s.grams<s.target && s.items.length<capacity){
      s.items.push({kind:s.selected,age:0})
      s.grams+=fruit[s.selected].grams
    }
  }else return false
  return true
}

// La fruta cae desde la mano. El peso actúa al tocar el platillo. El
// muelle se integra con tiempo de simulación, nunca al dibujar la cámara.
export const fallTime=.19
export function weighStep(s,dt,calm){
  let load=0
  for(const item of s.items){
    item.age=calm?fallTime:Math.min(fallTime,item.age+dt)
    if(item.age>=fallTime)load+=fruit[item.kind].grams
  }
  const tilt=.224*Math.tanh((s.target-load)/154)
  if(calm){s.beam.value=tilt;s.beam.velocity=0}
  else spring(s.beam,tilt,2.52,.46,dt)
}

export function scaleView(scale,s,hour,aspect){
  const {x,y,z,yaw}=scale
  const back=s.side?1.39:1.55,side=s.side?.79:0
  const [u,v]=offset([x,z],side,back,yaw)
  return {hour,eye:[u,y+(s.side?1.26:.81),v],target:[x,y+.388,z],
    yaw:yaw-Math.atan2(side,back),fov:2*Math.atan(Math.max(.451,.69/aspect)),
    hideActor:true,weighing:s}
}
