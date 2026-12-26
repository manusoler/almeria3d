import { clamp, mix, offset, smooth } from './math.js'
import { placeHips } from './marcha.js'
import { runUp } from './penaltis.js'
import { goal, spotPoint } from './porteria.js'

// t = 0 es el contacto del empeine con el balón. La cadera avanza
// durante el golpeo. Los apoyos se fijan en coordenadas del césped.
export function shotActor(s){
  const {spot}=s
  const t=s.phase==='aim'?-runUp:s.phase==='run'?s.age-runUp:s.flight
  const stride=smooth(-runUp,.091,t),stop=smooth(.081,.384,t)
  const u=mix(-.49,-.164,stride)+.069*stop
  const v=mix(1.083,.134,stride)-.102*stop
  const [x,z]=spotPoint(spot,u,v)
  return {x,z,y:spot.y,yaw:spot.yaw,size:spot.s,kick:{s,t,u,v,stride,stop}}
}

function boot({s,t,stop},right){
  if(!right){
    const step=smooth(-.401,-.088,t),rise=Math.sin(Math.PI*step)
    return [mix(-.609,-.254,step),.192*rise,mix(.966,.118,step),-.434*rise,-.112+.167*step]
  }
  // El antepié recorre el arco sin detenerse en el instante del chut.
  // Al dar más potencia suben el talón al armar y la rodilla al acabar.
  const wind=smooth(-.308,-.137,t),through=smooth(-.14,.146,t)
  const swing=Math.sin(Math.PI*.5*clamp(t/.142,-1,1))
  const lift=.081+(.233+.165*s.power)*swing*swing
  const x=mix(-.371,.061,wind)-.122*through
  const h=mix(0,lift,wind)
  const z=mix(1.201,.311-.714*swing,wind)
  const angle=mix(0,-.116+.713*swing,wind)
  // Orientar la puntera desde detrás de la pelota hacia la diana
  // sin alterar su distancia al centro en el instante del golpeo.
  const aim=Math.atan2(s.aimX,goal.mark)*smooth(-.149,-.04,t)*(1-stop)
  const [u,v]=offset([0,0],x,z,aim)
  return [mix(u,.063,stop),h*(1-stop),mix(v,-.103,stop),angle*(1-stop),aim-.077*wind+.228*stop]
}

export function shotPosture(body,p){
  const {s,t,u,v,stride,stop}=p.kick
  const wind=smooth(-runUp,-.099,t),side=wind-2*stride+stop
  const balance=wind-stop,ready=s.power*(1-wind)
  const react=s.phase==='result'?smooth(.067,.443,s.age):0
  const cheer=s.result==='goal'?react:0,miss=react-cheer
  const hands=[]
  for(const [i,f] of body.feet.entries()){
    const k=i?1:-1
    const [x,height,z,pitch,yaw]=boot(p.kick,i)
    f.x=x-u
    f.z=z-v
    f.y=.087+height
    f.clearance=height
    f.pitch=pitch
    f.yaw=yaw
    f.contact=height<.001
    const open=(i?.196:.398)*balance
    const pos=[k*(.274+open+.131*cheer),-.046+open+.932*cheer,
      -.094+k*.344*side+.109*balance]
    hands.push({weight:1,shape:cheer>.3?'fist':'loose',pole:[k*.698,-.928,.371],
      across:[.11,0,k],up:[k*.097,mix(-1,1,cheer),-.467],pos})
  }
  body.sway=-.053*balance
  body.height=placeHips(body.feet,.947-.079*balance-.058*ready-.019*miss,body.sway)
  body.twist=.236*side
  body.pitch=-.073-.168*balance-.11*ready+.126*cheer-.227*miss
  body.roll=.137*balance
  return {hands,twist:0,lean:0,tilt:0,nod:-.13*(1-stride)-.296*miss+.131*cheer,
    glance:s.aimX*.031-.217*side}
}
