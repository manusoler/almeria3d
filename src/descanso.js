import { damp, smooth } from './math.js'

// El reloj pertenece a la marcha. Parar ante una pared, saltar o estar
// conversando no debe iniciar una animación de espera.
export function restStep(p,dt,waiting,sunny){
  const m=p.motion
  const idle=waiting && p.airY==null && m.landing>.4 && m.speed<.12 && m.brace<.01
  m.effort=damp(m.effort||0,m.run,m.run>(m.effort||0)?.48:.273,dt)
  m.restWeight=damp(m.restWeight||0,idle?1:0,idle?4.8:21,dt)
  if(idle){
    if(!m.restTime)m.sunny=sunny
    m.restTime=(m.restTime||0)+dt
  }else if(m.restWeight<.006)m.restTime=0
}

// El pecho guía la mirada y las manos siguen las articulaciones, incluso
// en una pendiente. Los pies continúan en sus apoyos de marcha.
export function restPose(p){
  const m=p.motion
  if(!m?.restTime || p.gesture || p.airY!=null)return
  const t=m.restTime%34,w=m.restWeight
  const beat=(start,inEnd,outStart,end)=>w*smooth(start,inEnd,t)*(1-smooth(outStart,end,t))
  const breath=Math.sin(m.restTime*4.52)
  const recover=beat(0,.51,2.77,3.8)*smooth(.08,.51,m.effort)
  const horizon=beat(3.75,4.55,6.42,7.36)
  const shade=m.sunny?horizon:0
  const watch=beat(11.9,12.58,14.05,14.72)
  const look=beat(21.3,22.64,24.8,25.79)
  const scan=horizon*(.25-.54*smooth(4.66,6.34,t))+look*.54
  const hands=[]
  if(recover){
    for(const s of [-1,1])hands.push({
      pos:[.18*s,.103+.012*breath,-.146],pole:[.88*s,-.6,.57],
      up:[-.12*s,-1,.14],shape:'loose',weight:recover
    })
  }else if(shade){
    hands[1]={pos:[.151+scan*.092,.746,-.188+scan*.121],pole:[1,-.55,-.24],
      up:[-1,.073,-.114],across:[0,1,.24],shape:'open',weight:shade}
  }else if(watch){
    hands[0]={pos:[.03,.333,-.357],pole:[-.92,-.92,.17],
      up:[1,.11,.08],across:[1-watch,-watch,-.38*watch],shape:'loose',weight:watch,watch:true}
  }
  return {
    hands,twist:.36*scan-.107*watch,
    lean:recover*(-.211+.037*breath)-.063*watch+.037*horizon,
    nod:-.585*watch-.135*recover+.098*horizon-.054*look,
    glance:scan-.094*watch,tilt:.058*watch-.046*shade+.025*look
  }
}
