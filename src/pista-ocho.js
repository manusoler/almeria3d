import { offset } from './math.js'

// Coordenadas de la pista en metros. Las dos rectas del ocho son tangentes
// comunes interiores de los virajes. La distancia recorrida decide la rama
// al pasar por el centro, donde coinciden los dos sentidos.
const radius=5.28,centre=10.68
const delta=Math.asin(radius/centre),turn=radius*(Math.PI+2*delta)
const straight=Math.sqrt(centre*centre-radius*radius)
const dx=straight/centre,dz=radius/centre,half=2*straight+turn
export const lapLength=2*half

export function skateLine(metres){
  const t=(metres%lapLength+lapLength)%lapLength,s=t<half?1:-1
  const d=s>0?t:t-half
  if(d<straight)return [s*dx*d,-dz*d,s*(Math.PI/2-delta)]
  if(d>=straight+turn)return [s*dx*(half-d),dz*(half-d),-s*(Math.PI/2-delta)]
  const a=-Math.PI/2-delta+(d-straight)/radius
  return [s*(centre+radius*Math.cos(a)),radius*Math.sin(a),s*(Math.PI+a)]
}

// Semianchos de la losa y de las mesetas. El faldón de cada módulo
// termina a ras del suelo para poder abordarlo también en diagonal.
export const skateWidth=18.16,skateDepth=9.27
export const ramps=[
  {name:'Pirámide',x:5.72,z:-3.24,w:1.04,d:.77,run:2.27,side:1.93,h:1.01},
  {name:'Funbox',x:6.73,z:3.86,w:1.78,d:1.267,run:2.21,side:1.31,h:.826},
  {name:'Cajón',x:-5.11,z:-2.89,w:1.86,d:.897,run:.852,side:.67,h:.375},
  {name:'Doble rampa',x:-7.636,z:4.29,w:.265,d:1.756,run:2.524,side:1.24,h:1.29,curved:true}
]
export const bankRun=3.45,bankHigh=1.938
export const bankStart=z=>13.85-3.1*(Math.max(0,Math.abs(z)-4.5)/(skateDepth-4.5))**2

export function skateFloor(x,z){
  const end=(Math.abs(x)-bankStart(z))/bankRun
  if(end>0)return bankHigh*Math.min(1,end)**2
  for(const r of ramps){
    const t=1-Math.max(0,(Math.abs(x-r.x)-r.w)/r.run,(Math.abs(z-r.z)-r.d)/r.side)
    if(t>0)return r.h*(r.curved?t*t:t)
  }
  return 0
}

export function skatingRink(origin){
  const [x,z,a]=origin
  const point=(u,v)=>offset(origin,u,v,a)
  const local=(u,v)=>offset([0,0],u-x,v-z,-a)
  const gate=point(-9.72,-skateDepth)
  const access=point(-9.72,-skateDepth-1.42)
  return {x,z,a,point,local,gate,access,face:point(.71,1.43)}
}

export function onRink(rink,x,z){
  if(!rink || Math.abs(x-rink.x)>24 || Math.abs(z-rink.z)>19)return false
  const [u,v]=rink.local(x,z)
  return Math.abs(u)<=skateWidth && Math.abs(v)<=skateDepth ||
    Math.abs(u+9.72)<2.06 && Math.abs(v+skateDepth)<2.46
}
