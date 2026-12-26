import { clamp, mix, point, pose, smooth } from './math.js'
import { goal } from './porteria.js'
import { joint } from './transfer.js'

// El portero deja ver en qué pie carga el peso mientras se apunta.
// Al soltar el botón ya ha elegido lado. Sólo puede ajustar la altura
// de la estirada una vez que ha visto salir la pelota.
function shuffle(round,t){
  return .748*Math.sin(round*2.39+t*1.871)
}
export function readKeeper(s){
  const x=shuffle(s.round,s.age)
  return {x,side:Math.abs(x)<.361?0:Math.sign(x),age:s.age}
}

const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

// Los segmentos que se comprueban contra el balón son los que se
// dibujan. Todas las articulaciones están en los ejes del lanzador.
export function keeperFrame(s){
  if(!s.round)return
  const fixed=s.keeper,dir=fixed?.side||0,t=s.flight
  const time=fixed?.age??s.age,start=fixed?.x??shuffle(s.round,time)
  const ready=fixed?(s.phase==='run'?smooth(0,.325,s.age):1):0
  const spring=smooth(.022,.251,t),extend=smooth(.067,.513,t)
  const dive=dir!==0,reach=dive?extend:0
  const land=dive?smooth(.483,.838,t):0
  const read=smooth(.107,.383,t),high=read*clamp((s.height-.38)/1.878,0,1)
  const crouch=.057*Math.sin(5.3*time)**2*(1-ready)+.143*ready*(1-spring)
  const x=dive?start+dir*(.143*ready+.949*reach+.228*land):start*(1-.91*ready)
  const y=mix(.841-crouch+(dive?-.261*extend+.66*high*extend:
    .222*high*spring-.228*read*(1-high))*(1-smooth(.557,.884,t)),.247,land)
  const settle=s.phase==='result'?smooth(.239,1.083,s.age):0
  const z=-goal.mark+.121+.248*spring
  const roll=dir*(.144*ready+reach*(1.106-.225*high)+land*(.257+.225*high))
  const turn=settle*Math.sign(x-s.aimX)*(dive?.081:.316)
  const torso=pose(x,y,z,Math.PI+turn,-.229-.24*crouch+.083*spring,roll)
  const head=point(torso,[0,.649,-.038])
  const contacts=[],limbs=[]
  const segment=(a,b,r)=>contacts.push({a,b,r})
  segment([x,y,z],point(torso,[0,.492,0]),.205)
  segment(head,head,.142)
  for(const sgn of [-1,1]){
    const hip=point(torso,[sgn*.094,0,0]),shoulder=point(torso,[sgn*.191,.433,0])
    const lead=sgn===-dir
    const step=.46,progress=(time/step+(sgn>0?.5:0))%1
    const t0=time-step*progress
    const slide=mix(shuffle(s.round,t0),shuffle(s.round,t0+step),smooth(.39,1,progress))
    const planted=[mix(slide,start,ready)-sgn*.294,
      .087+.056*Math.sin(Math.PI*smooth(.39,1,progress))*(1-ready),-goal.mark+.021]
    const footTarget=blend(planted,[x-dir*(lead?.52:.819),
      .093+(lead?.555:.249)*(1-land)*(1-high*.34),z+(lead?.237:-.084)],reach)
    const [knee,foot]=joint(hip,footTarget,[-sgn*.387,.21*reach,1],.451,.445)
    const reachFor=blend([x-.557*sgn,y+.071+.113*ready,z+.275],
      dive?[x+dir*(lead?.976:.848),y+(lead?.145:.665)+high*.328-.077*land,z+.424]:
        [x-sgn*.108,.287+2.066*high,z+.48],smooth(.069,.424,t))
    const hands=blend(reachFor,dive?[x+.58*dir,y+.077,z+.455]:[x-sgn*.327,y-.064,z+.191],settle)
    const [elbow,wrist]=joint(shoulder,hands,[-sgn*.71,-1,-.38],.29,.261)
    const glove=wrist.map((v,i)=>v+.317*(v-elbow[i]))
    segment(hip,knee,.089)
    segment(knee,foot,.079)
    segment(foot,[foot[0],foot[1]-.031,foot[2]+.16],.074)
    segment(shoulder,elbow,.079)
    segment(elbow,wrist,.067)
    segment(wrist,glove,.121)
    limbs.push({sgn,hip,knee,foot,shoulder,elbow,wrist,glove})
  }
  return {x,y,z,roll,torso,head,turn,limbs,contacts}
}
