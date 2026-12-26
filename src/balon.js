import { clamp, smooth } from './math.js'
import { ballRadius as r, crossbar, endBoards, goal, netDepth } from './porteria.js'
import { keeperFrame } from './portero.js'

const gravity=9.81,depth=goal.mark
const frame=[
  ...[-1,1].map(s=>({a:[s*goal.half,0,-depth],b:[s*goal.half,crossbar,-depth],r:goal.post,kind:'post'})),
  {a:[-goal.half,crossbar,-depth],b:[goal.half,crossbar,-depth],r:goal.post,kind:'bar'}
]

export const ballAtRest=()=>({x:0,y:r,z:0,vx:0,vy:0,vz:0,spin:0})

// En la zona central de la barra la parábola alcanza la diana a la
// altura elegida. Con poca fuerza cae antes y al apurar se eleva.
export function kickVelocity(x,y,power){
  // Un toque corto no llega por sí solo a once metros. El tramo
  // útil conserva la parábola y deja margen para escoger la altura.
  const touch=smooth(.034,.32,power)
  const speed=4.3+5.3*touch+20.4*power
  const flight=Math.hypot(x,depth)/speed
  const height=y+1.414*smooth(.825,1,power)
  const vy=((height-r)/flight+.5*gravity*Math.min(.684,flight))*(.341+.659*touch)
  return {vx:x/flight,vy,vz:-depth/flight}
}

export function strike(s){
  const b=s.ball
  Object.assign(b,kickVelocity(s.aimX,s.aimY,s.power))
  const t=-depth/b.vz
  s.height=b.y+b.vy*t-.5*gravity*t*t
}

// Esfera contra segmento con extremos redondeados. Se corrige primero
// la penetración y sólo se invierte la componente que entra en el poste.
function bounce(ball,{a,b,r:radius},elasticity){
  let x=ball.x-a[0],y=ball.y-a[1],z=ball.z-a[2]
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const t=clamp((x*u+y*v+z*w)/(u*u+v*v+w*w||1),0,1)
  x-=t*u;y-=t*v;z-=t*w
  const d=Math.hypot(x,y,z),limit=radius+r
  if(d>=limit || d<1e-8)return false
  x/=d;y/=d;z/=d
  ball.x+=x*(limit-d)
  ball.y+=y*(limit-d)
  ball.z+=z*(limit-d)
  const velocity=x*ball.vx+y*ball.vy+z*ball.vz
  if(velocity>=0)return false
  const impulse=(1+elasticity)*velocity
  ball.vx-=x*impulse
  ball.vy-=y*impulse
  ball.vz-=z*impulse
  return true
}

function net(b){
  const back=depth+netDepth(b.y)-r
  if(b.z< -back){
    b.z=-back
    // La malla cede y amortigua el golpe. Incluso una volea alta
    // se frena antes de volver a la raya al rodar por el suelo.
    b.vz=Math.min(.607,Math.abs(b.vz)*.037)
    b.vx*=.294
    b.vy=Math.min(b.vy*.35,0)
  }
  if(Math.abs(b.x)>goal.half-r){
    b.x=Math.sign(b.x)*(goal.half-r)
    b.vx*=-.142
    b.vz*=.572
  }
  if(b.y>crossbar-r){
    b.y=crossbar-r
    b.vy=-Math.abs(b.vy)*.133
    b.vz*=.637
  }
}

function grass(b,dt){
  if(b.y>r)return
  b.y=r
  b.vy=b.vy<-.571?-b.vy*.47:0
  const drag=b.vy?.816:Math.exp(-2.141*dt)
  b.vx*=drag
  b.vz*=drag
}

// Avanza en pasos de 1/360 s. Incluso a máxima potencia la pelota
// recorre menos de un radio por paso. Un rebote sigue pudiendo entrar.
export function ballStep(s,dt,sim){
  const b=s.ball
  s.flight+=dt
  b.x+=b.vx*dt
  b.z+=b.vz*dt
  b.y+=(b.vy-.5*gravity*dt)*dt
  b.vy-=gravity*dt
  b.spin+=dt*b.vz*(b.y<r+.01?1:.296)/r
  grass(b,dt)
  if(s.result==='goal'){
    net(b)
    return
  }
  if(!s.result && (!s.saved || b.vz<0) && s.round && Math.abs(b.z+depth)<1.531){
    for(const segment of keeperFrame(s).contacts){
      if(!bounce(b,segment,.426))continue
      if(!s.saved)sim.event('glove')
      s.saved=true
      b.vx*=.636
      b.vy*=.615
      // El portero empuja hacia el campo. Si sólo roza un disparo
      // fuerte, puede colarse a pesar de la mano.
      b.vz=b.vz<0?b.vz*.418+3.517:b.vz*.681+1.383
      break
    }
  }
  if(!s.result && Math.abs(b.z+depth)<goal.post+r){
    for(const post of frame){
      if(!bounce(b,post,.743))continue
      s.wood=post.kind
      sim.event('woodwork',post.kind)
    }
  }
  // La pelota entera ha de cruzar el borde exterior de la raya.
  if(!s.result && b.z<=-depth-goal.line*.5-r){
    if(Math.abs(b.x)<goal.half && b.y<crossbar){
      net(b)
      return 'goal'
    }
    return s.wood||(s.saved?'save':'wide')
  }
  if(!s.result && (s.flight>2.36 || b.z> -depth+.213 && (b.vz>=0 || b.y===r && b.vz>-.459)))
    return s.wood||(s.saved?'save':'short')
  // Frenar el tiro desviado contra la publicidad tras la portería.
  const limit=depth+endBoards.z-s.spot.field.d-r-.15
  if(b.z< -limit && b.y<1.014 && b.vz<0){
    b.z=-limit
    b.vz*=-.253
    b.vx*=.456
  }
}
