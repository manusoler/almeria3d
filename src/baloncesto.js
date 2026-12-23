import { angle, clamp, heading, mix, offset, smooth } from './math.js'
import { cadence } from './marcha.js'
import { stepAthlete } from './paso-pista.js'

// Cada marca contiene tiempo, distancia hasta el aro, desplazamiento
// transversal y giro en la pista. Los apoyos avanzan con el recorrido.
const gravity=9.81
const practice=[
  [0,5.55,1.58,1.19],[1.68,3.54,.56,1.414],[2.86,3.54,.56,1.414],
  [4.23,1.25,.25,1.38],[4.57,1.25,.25,1.38],[5.16,1.25,.25,-1.87],
  [7.6,5.55,1.58,-1.87],[8.2,5.55,1.58,1.19]
]
const guard=[
  [0,6.53,2.1,1.23],[1.56,5.08,1.88,.216],[2.26,5.08,1.88,.216],
  [3.8,4.87,2.59,.77],[5.26,4.2,2.08,1.11],[6.79,4.2,2.08,1.11],
  [8.44,4.04,.42,2.79],[10.4,4.76,2.48,-1.68]
]
const wing=[
  [0,3,-2.62,-2.51],[1.99,4.05,-3.18,-2.942],[2.73,4.05,-3.18,-2.942],
  [3.07,4.05,-3.18,2.18],[4.17,3.55,-1.85,2.05],[5.38,3.55,-1.85,2.05],
  [7.46,2.8,-1.39,2.09],[8.83,1.67,-1.28,-2.36],[10.4,2.12,-1.54,-1.06]
]
const rebound=[
  [0,4.76,2.48,-1.68],[1.6,3.7,1.75,-1.68],[2.79,3.38,1.56,-.11],
  [4.1,2.34,.82,-.43],[5.86,1.52,.88,.92],[6.3,1.52,.88,.92],
  [7.24,1.52,.88,-2.28],[8.61,4.31,3.77,-1.64],[9.9,6.53,2.1,-.81],
  [10.4,6.53,2.1,1.23]
]
const defense=[
  [0,2.12,-1.54,-1.06],[2.3,2.66,-2.27,-1.04],[4.28,2.24,-1.41,-1.246],
  [5.1,2.24,-1.41,-1.246],[6.52,1.05,-.86,2.23],[7.54,1.36,-1.67,-2.97],
  [8.73,2.18,-3.76,-2.29],[10.4,3,-2.62,-2.51]
]
const hold=[0,1.21,-.464],release=[.078,1.928,-.342],pass=[0,1.394,-.621]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const leap=(t,span)=>Math.max(0,gravity*.5*(span*span-t*t))
const pulse=(t,start,peak,end)=>smooth(start,peak,t)*(1-smooth(peak,end,t))

export function courtPoint(court,back,side){
  return offset([court.x,court.z],court.rim-back,side,court.yaw)
}

function position(court,path,t){
  let i=1
  while(i<path.length-1 && t>path[i][0])i++
  const [start,u,v,a]=path[i-1],[end,w,z,b]=path[i]
  const dt=end-start,q=clamp((t-start)/dt,0,1),k=smooth(0,1,q)
  const [x,worldZ]=courtPoint(court,mix(u,w,k),mix(v,z,k))
  const yaw=court.yaw+a+k*angle(b-a)
  const length=Math.hypot(w-u,z-v),velocity=length/dt
  return {x,z:worldZ,yaw,distance:length*k,velocity,speed:velocity*6*q*(1-q),
    direction:angle(court.yaw+Math.atan2(u-w,v-z)-yaw)}
}

function move(p,court,path,t,jump=0,crouch=0){
  const q=position(court,path,t),speed=q.speed/p.size
  Object.assign(p,{x:q.x,z:q.z,yaw:q.yaw,y:court.y+jump,jump,crouch,speed:q.speed,
    phase:q.distance/p.size*cadence(1.25*q.velocity/p.size),gait:smooth(.06,1.14,speed),
    motion:{speed,direction:q.direction,locks:[]},hands:[],speech:0})
}

// Metas de las muñecas en el espacio del jugador. La articulación resuelve
// la posición del codo y el ángulo final de la mano al dibujar la postura.
function reach(p,s,pos,weight,up=[0,0,-1],bounce=0){
  if(weight<=0)return
  p.hands[s>0?1:0]={pos,weight,shape:'open',pole:[s*.73,-1,.37],up,across:[1-bounce,s*bounce,0]}
}
function carry(p,[x,y,z],r,weight=1){
  const high=smooth(1.49,1.91,y)
  for(const s of [-1,1]){
    const shooting=s>0?high:0
    reach(p,s,[x+s*(r/p.size+.014)*(1-shooting*.79),y-(r/p.size+.055)*shooting,z+.088+.019*shooting],
      weight,[0,.86*high,-1+.55*high])
  }
}
function guardBall(p,t,weight){
  for(const s of [-1,1])reach(p,s,[.398*s,1.37+t*.402,-.19],.89*weight,[s*.385,.64+t,-.417])
}
function fromHands(p,[a,h,b]){
  const [x,z]=offset([p.x,p.z],a*p.size,b*p.size,p.yaw)
  return [x,p.y+h*p.size,z]
}
function anchor(court,path,t,p,point,lift=0){
  // El bote y el pase deben volver a las manos aunque el jugador se
  // haya apartado de su marca. El aro permanece en la pista.
  const q=position(court,path,t)
  if(p.trackStep){q.x+=p.trackStep.dx;q.z+=p.trackStep.dz}
  return fromHands({...q,size:p.size,y:court.y+lift},point)
}
// Al soltar el balón, recordar el origen del tiro o del pase. El
// lanzador puede volver a su marca mientras el balón sigue en el aire.
function launch(ball,time,from){
  if(!ball.launch || Math.abs(ball.launch.time-time)>.0001)ball.launch={time,from}
  return ball.launch.from
}
function dribble(p,t,cycles,r,gather=0){
  // La velocidad vertical se invierte al tocar el suelo. La mano se
  // despega durante la caída y recupera el balón en la subida.
  const beat=t*cycles%1,fall=2*Math.min(beat,1-beat)
  const y=mix(1.083,r/p.size,fall*fall)
  const ball=blend([.354,y,-.326],hold,gather)
  const wrist=[.354,Math.max(.963,y+r/p.size+.024),-.243]
  carry(p,ball,r,gather)
  const target=blend(wrist,[r/p.size+.014,hold[1],hold[2]+.088],gather)
  target[1]+=.15*gather*(1-gather)
  reach(p,1,target,1,[0,-.32*(1-gather),-1],1-gather)
  return fromHands(p,ball)
}

// Tiro y pase balísticos. La red frena la salida del balón y lo desvía
// hacia la pista. Tras un bote lo recoge el jugador que ha ido al rebote.
function flight(a,b,t,duration){
  const p=blend(a,b,t/duration)
  p[1]+=.5*gravity*t*(duration-t)
  return p
}
function basket(court,ball,start,end,t,arc){
  const [x,z]=courtPoint(court,0,0),rim=[x,court.rimY,z]
  if(t<arc)return flight(start,rim,t,arc)
  const net=[x,court.rimY-.402,z]
  t-=arc
  if(t<.12)return flight(rim,net,t,.12)
  const floor=blend(net,end,.32)
  floor[1]=court.y+ball.radius
  if(t<.58)return flight(net,floor,t-.12,.46)
  return flight(floor,end,t-.58,.41)
}
function setBall(ball,court,time,p,players){
  const [x,y,z]=p
  Object.assign(ball,{x,y,z,spin:time*8.46,yaw:court.yaw+Math.PI*.5,floor:court.y})
  for(const a of players){
    const d=Math.hypot(a.x-x,a.z-z)
    const gaze=smooth(.55,1.36,d)
    a.glance=gaze*clamp(angle(heading([a.x,a.z],[x,z])-a.yaw),-.74,.74)
    a.nod=gaze*clamp(Math.atan2(y-a.y-1.6*a.size,d),-.39,.69)
  }
}

export function solo(court,p,ball,time,sim){
  const t=time%8.2,shot=2.4,arc=1.04,caught=shot+arc+.99
  if(t<shot || t>=caught)ball.launch=null
  const r=ball.radius
  move(p,court,practice,t,leap(t-shot,.187),pulse(t,1.63,2.05,2.28)+.66*pulse(t,2.54,2.68,2.88))
  if(sim)stepAthlete(sim,p)
  let pos
  if(t<1.68)pos=dribble(p,t/1.68,3,r,smooth(1.48,1.68,t))
  else if(t<shot){
    const point=blend(hold,release,smooth(1.96,shot,t))
    carry(p,point,r)
    pos=fromHands(p,point)
  }else if(t<caught){
    carry(p,release,r,1-smooth(shot+.12,shot+.54,t))
    carry(p,hold,r,smooth(caught-.37,caught-.08,t))
    const start=launch(ball,time-t+shot,anchor(court,practice,shot,p,release,leap(0,.187)))
    pos=basket(court,ball,start,
      anchor(court,practice,caught,p,hold),t-shot,arc)
  }else if(t<5.16){
    carry(p,hold,r)
    pos=fromHands(p,hold)
  }else pos=dribble(p,(t-5.16)/3.04,5,r,1-smooth(5.16,5.39,t))
  setBall(ball,court,time,pos,[p])
}

// Dos contra dos a media pista. Tras cada canasta los defensores sacan
// el balón. Las posiciones finales coinciden con el inicio del otro equipo.
export function pickup(court,team,ball,time,sim){
  const t=time%10.4,shot=4.8,arc=1.02,caught=shot+arc+.99
  if(t<2.04 || t>=2.68 && t<shot || t>=caught)ball.launch=null
  const [a,b,c,d]=time%20.8<10.4?team:[team[2],team[3],team[0],team[1]]
  const r=ball.radius
  move(a,court,guard,t,0,.37+.31*pulse(t,1.44,1.79,2.04))
  const change=smooth(9.41,10.32,t)
  move(b,court,wing,t,leap(t-shot,.245),.94*pulse(t,4.04,4.4,4.65)+.72*pulse(t,5,5.12,5.38)+.35*change)
  move(c,court,rebound,t,0,.37+.23*pulse(t,1.1,1.82,2.39))
  move(d,court,defense,t,leap(t-4.91,.198),.35*(1-change)+.53*pulse(t,4.31,4.56,4.75))
  // El receptor del pase o del rebote elige primero por dónde pasar.
  if(sim){
    const order=t<2.04?[a,b,c,d]:t<shot?[b,a,c,d]:[c,b,a,d]
    for(const p of order)stepAthlete(sim,p,team)
  }
  guardBall(c,pulse(t,1.27,2.1,3.31),1-smooth(3.24,3.85,t))
  guardBall(d,pulse(t,3.48,4.87,5.86),1-smooth(5.96,6.52,t))
  guardBall(a,pulse(t,7.23,8,9.3),smooth(7.13,7.59,t))
  guardBall(b,0,change)
  let pos
  if(t<1.56)pos=dribble(a,t/1.56,3,r,smooth(1.37,1.56,t))
  else if(t<2.04){
    const point=blend(hold,pass,smooth(1.73,2.04,t))
    carry(a,point,r)
    pos=fromHands(a,point)
  }else if(t<2.68){
    carry(a,pass,r,1-smooth(2.12,2.46,t))
    carry(b,hold,r,smooth(2.17,2.56,t))
    const start=launch(ball,time-t+2.04,anchor(court,guard,2.04,a,pass))
    pos=flight(start,anchor(court,wing,2.68,b,hold),t-2.04,.64)
  }else if(t<4.17){
    pos=dribble(b,(t-2.68)/1.49,3,r,1-smooth(2.68,2.87,t)+smooth(3.97,4.17,t))
  }else if(t<shot){
    const point=blend(hold,release,smooth(4.35,shot,t))
    carry(b,point,r)
    pos=fromHands(b,point)
  }else if(t<caught){
    carry(b,release,r,1-smooth(shot+.17,shot+.63,t))
    carry(c,hold,r,smooth(caught-.4,caught-.07,t))
    const start=launch(ball,time-t+shot,anchor(court,wing,shot,b,release,leap(0,.245)))
    pos=basket(court,ball,start,
      anchor(court,rebound,caught,c,hold),t-shot,arc)
  }else pos=dribble(c,(t-caught)/(10.4-caught),7,r,1-smooth(caught,caught+.21,t))
  setBall(ball,court,time,pos,team)
}
