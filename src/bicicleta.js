import { angle, clamp, distance, len2, mul, offset, point, pose } from './math.js'
import { ciclo, delantera, faro, horquilla, pedalear, posturaCiclista, rueda, trasera } from './pedaleo.js'
import { obstructed, wheelStep } from './dos-ruedas.js'
import { parkingClear } from './contactos.js'
import { rollingStart } from './patinetes.js'

// De paseo se rueda a 30 km/h y el esprint llega a 50.
const spec={bike:true,rear:trasera,front:delantera,radius:rueda,clearance:.299,cruise:30/3.6,topSpeed:50/3.6,tyre:.045}
const margin={...spec,clearance:.364}
const reach=2.936
const byCity=new WeakMap()

// Evita dejar la rueda delantera frente a un coche estacionado si se
// puede salir por el otro lado de la fila o por uno de sus extremos.
function clearExit(city,q,a){
  for(let i=0;i<12;i++){
    const yaw=a+(i%2?.5:-.5)*Math.PI+Math.floor(i/2)*Math.PI/6
    let d=.48
    for(;d<5.53;d+=.412)if(city.collision(...offset(q,0,-d,yaw),.415))break
    if(d>=5.53)return true
  }
  return false
}

// Punto de partida en el lado accesible de una fila. No se envía al jugador
// al centro del soporte, dentro de su propia colisión o sobre la calzada.
function approach(city,rack){
  let cost=Infinity,access,bike
  for(const [j,b] of rack.bikes.entries()){
    const p=[b.x,b.z]
    const plaza=city.stepAt(...p)!=null
    for(const depth of [2.223,-2.223,1.888,-1.888,2.573,-2.573,1.582,-1.582,.266]){
      for(const u of [0,.654,-.654,1.21,-1.21,1.87,-1.87,2.183,-2.183]){
        // Ver el cuadro de tres cuartos. En la prolongación del eje,
        // el soporte y la rueda trasera pueden tapar la bici entera.
        const rank=Math.abs(Math.abs(u)-1.21)+Math.abs(Math.abs(depth)-2.223)+.086*Math.abs(j-(rack.bikes.length-1)/2)
        if(rank>=cost || Math.hypot(u,depth)>reach-.157 || Math.hypot(u,depth)<1.238)continue
        const q=offset(p,u,depth,b.yaw)
        if(city.collision(...q,.689) || city.net.surface(...q,.202,true))continue
        const piso=city.stepAt(...q),ground=piso??city.land.base(...q)
        if(Math.abs(b.y-ground)>.588)continue
        const mid=[(p[0]+q[0])/2,(p[1]+q[1])/2]
        if(city.buildingAt(...mid,.137))continue
        const back=offset(q,u*.774,depth*.774,b.yaw)
        let candidate=rank+Math.abs(b.y-ground)+Number(!!city.buildingAt(...back,.29))
        // En las Velas se accede desde la plaza. Dejar libre el carril bici.
        if(plaza && piso==null)candidate+=1.5
        if(candidate<cost && !clearExit(city,q,b.yaw))candidate+=4
        if(candidate<cost){access=q;bike=b;cost=candidate}
      }
    }
  }
  if(!bike)return
  const road=city.net.nearest(...access,{drive:true,radius:182,filter:e=>!e.road.private})
  const street=rack.name||city.net.nearest(...access,{named:true,radius:124})?.e.road.name||'Aparcabicis'
  const count=rack.bikes.length
  return {bikeId:bike.id,street,name:'Bicicletas · '+street,count,description:count===1?'1 bicicleta':count+' bicicletas',
    p:access,access,face:[bike.x,bike.z],pitch:.248,icon:'bike',carAccess:road?[road.x,road.z]:access}
}

export function* prepareBikeVisits(city){
  const stops=[]
  let work=0
  for(const rack of city.bikeRacks||[]){
    const pick=approach(city,rack)
    if(pick)stops.push(pick)
    if(++work%11===0)yield
  }
  byCity.set(city,stops)
  const angles=city.districtViews?.get('Nueva Andalucía')?.angles
  if(angles && !angles.some(t=>t.key==='Bicicleta')){
    const stop=nearestBike(city,city.survey?[1071,35]:[1441,-135])
    if(stop)angles.push({...stop,key:'Bicicleta',name:'Nueva Andalucía',description:'Coger una bicicleta'})
  }
}

export function bikeStations(city){
  if(!byCity.has(city))for(const _ of prepareBikeVisits(city)){}
  return byCity.get(city)
}

export function nearestBike(city,p){
  let best=Infinity,choice
  for(const stop of bikeStations(city)){
    const d=distance(p,stop.access)
    if(d<best){best=d;choice=stop}
  }
  return choice
}

export function nearbyBike(sim){
  if(sim.bike || sim.scooter || sim.drive || sim.passenger || sim.skate || sim.voyage || sim.ride ||
    sim.agility || sim.room || sim.walker.bench || sim.walker.onDeck || sim.transfer || sim.camera.scope)return
  const p=sim.walker,own=sim.parkedBike
  if(own && len2(own.x-p.x,own.z-p.z)<2.488 && Math.abs(own.y-p.y)<.746)return own
  let pick,best=Infinity
  const tx=Math.sin(p.yaw),tz=-Math.cos(p.yaw)
  const target=sim.bikeTarget??sim.goal?.bikeId
  for(const b of sim.city.bicycles||[]){
    const dx=b.x-p.x
    if(Math.abs(dx)>reach || b.id===own?.id)continue
    const dz=b.z-p.z,d=len2(dx,dz)
    if(d>reach || Math.abs(b.y-p.y)>.747)continue
    const dot=(tx*dx+tz*dz)/(d||1)
    if(dot<-.57 && d>1.41)continue
    if(target===b.id && !sim.city.buildingAt(p.x+dx*.5,p.z+dz*.5,.087))return b
    const score=d+.518*(1-dot)
    if(score>=best || sim.city.buildingAt(p.x+dx*.5,p.z+dz*.5,.087))continue
    best=score;pick=b
  }
  return pick
}

export function newBike(home){
  return {home:home.id,finish:home.finish,speed:0,steer:0,lean:0,spin:0,frontSpin:0,pitch:0,
    brake:false,crouch:0,accel:0,lights:true,rest:true,cycle:{...ciclo(Math.PI*.5),impulso:0,apoyo:1}}
}

// Reanudar en reposo sin reservar dos bicis. Si el soporte ha cambiado
// de sitio o las ruedas ya no caben, queda la misma posición a pie.
export function resumeBike(sim,previous){
  const p=sim.walker,b=previous.bike
  if(!b || sim.drive || sim.room || p.onDeck)return
  const source=previous.city?.bicycles?.[b.home]||b
  // Al recuperar una fila que faltaba, cambia el índice de las que
  // vienen detrás. Confirmar el soporte por su posición guardada.
  const coincide=t=>t && Math.hypot(t.x-source.x,t.z-source.z)<=.1
  const bikes=sim.city.bicycles,unit=bikes?.[b.home]
  const home=coincide(unit)?unit:bikes?.find(t=>coincide(t) || coincide(t.previousHome))
  if(!home || Math.hypot(p.x-previous.walker.x,p.z-previous.walker.z)>.4 ||
    obstructed(sim,p.x,p.z,p.yaw,spec))return
  const y=d=>sim.groundY(...offset([p.x,p.z],0,d,p.yaw))
  const front=y(delantera),rear=y(trasera)
  if(Math.abs(front-rear)>.389 || Math.abs((front+rear)/2-p.y)>.36)return
  sim.bike=newBike(home)
  sim.bike.lights=b.lights
  sim.bike.pitch=Math.atan2(front-rear,trasera-delantera)
  sim.resetCamera()
}

// Al abandonar una fila estrecha no basta con comprobar el manillar.
// Verificar el recorrido de ambas ruedas, incluidos bordillos y escalones.
function departure(sim,b){
  const p=sim.walker,a=rollingStart(sim,b)
  const horizon=6.9
  let best=0,choice,clear=0
  const test=delta=>{
    const yaw=angle(a+delta)
    let d=0,y=p.y,hill=0,rise=0
    for(;d<horizon;d+=.132){
      const [x,z]=offset([p.x,p.z],0,-d,yaw)
      if(obstructed(sim,x,z,yaw,margin))break
      const front=sim.groundY(...offset([x,z],0,delantera,yaw))
      const rear=sim.groundY(...offset([x,z],0,trasera,yaw))
      const h=(front+rear)/2
      if(Math.abs(front-rear)>.38 || Math.abs(h-y)>.348)break
      if(d<2.6)hill=Math.max(hill,front-rear)
      if(d<3.5)rise=Math.max(rise,h-p.y)
      y=h
    }
    // Un repecho sostenido cuesta más al arrancar que un bordillo corto
    // con la misma inclinación máxima entre las ruedas.
    const penalty=5.56*Math.max(0,hill-.071)+2.96*Math.max(0,rise-.28)
    const score=d-.317*Math.abs(delta)-penalty+(d>=horizon?1.12:0)
    if(d>.53 && score>best){best=score;choice=yaw;clear=d}
    return d>=horizon && !penalty
  }
  // Entre dos coches el hueco útil puede quedar entre dos de los radios.
  // Afinar el ángulo sólo cuando no hay una salida franca para las primeras pedaladas.
  for(const n of [24,96,288]){
    for(let i=0;i<n;i++){
      const step=Math.ceil(i/2)
      if(n===96 && !(step%4) || n===288 && !(step%3))continue
      if(test(step*Math.PI*2/n*(i%2?-1:1)))break
    }
    if(clear>=horizon || clear<.53)break
  }
  return choice
}

export function takeBike(sim){
  const b=nearbyBike(sim),p=sim.walker
  if(!b || p.jump>.001 || p.vy>0 || sim.training)return false
  const yaw=departure(sim,b)
  if(yaw==null){
    sim.announce('Da un paso atrás para sacar la bicicleta')
    return false
  }
  sim.bike=newBike(b)
  sim.bikeTarget=sim.dockTarget=sim.parkedBike=null
  sim.placeWalker(p.x,p.z,yaw)
  sim.neighbours.reset()
  sim.resetCamera()
  sim.replan()
  sim.announce('Bicicleta · B timbre · F bajar')
  sim.event('bike')
  return true
}

// Al bajar fuera de un aparcabicis, apoyar la bici junto al jugador.
// Si no hay sitio seguro, vuelve a su soporte y nunca ocupa la calzada.
function parkBike(sim,b){
  const {x,z,y,yaw}=sim.walker
  for(const rack of sim.city.bikeRacks)for(const unit of rack.bikes){
    if(len2(unit.x-x,unit.z-z)<3.317 && Math.abs(unit.y-y)<.683)return null
  }
  for(const d of [-.903,.903,-1.429,1.429,-1.987,1.987,-2.323,2.323]){
    const p=offset([x,z],d,0,yaw)
    const free=v=>{
      const [a,c]=offset(p,0,v,yaw)
      return !sim.city.collision(a,c,.383) && !sim.city.net.surface(a,c,.413) &&
        !sim.touchCar(a,c) && !sim.traffic?.hitCar(a,c,1.271) && !sim.traffic?.hitPerson(a,c,.541) &&
        Math.abs(sim.groundY(a,c)-y)<.186
    }
    if(!free(0)||!free(trasera)||!free(delantera)||!parkingClear(sim,{x:p[0],z:p[1],yaw},true))continue
    const h=sim.groundY(...p)+.009
    const frame=pose(p[0],h,p[1],yaw,b.pitch,-.119)
    return {x:p[0],y:h,z:p[1],yaw,departure:yaw,finish:b.finish,id:b.home,
      model:mul(frame,pose(0,0,0,-Math.PI/2))}
  }
  return null
}

export function leaveBike(sim,returnNow=false){
  if(!sim.bike)return false
  const p=sim.walker
  sim.parkedBike=returnNow?null:parkBike(sim,sim.bike)
  sim.bike=null
  sim.placeWalker(p.x,p.z,p.yaw)
  const {yaw,manual}=sim.camera
  sim.resetCamera()
  if(manual>0)sim.camera.yaw=yaw
  sim.replan()
  sim.event('step',1.8)
  sim.announce(sim.parkedBike?'Bicicleta aparcada · F para volver a subir':'Bicicleta devuelta al aparcabicis')
  return true
}

export function stopBike(sim){
  if(Math.abs(sim.bike.speed)<.5)return leaveBike(sim)
  sim.bike.exit=!sim.bike.exit
  sim.announce(sim.bike.exit?'Frenando para bajar…':'Sigues en bicicleta')
  return true
}

export function bikeStep(sim,dt,input){
  const p=sim.walker,b=sim.bike
  const dist=wheelStep(sim,b,spec,dt,input)
  b.rest=input.forward<=.02 || b.speed>spec.cruise+.01 && !input.run
  if(!b.golpe)pedalear(b,dist,dt,p)
  sim.distanceCycled+=Math.abs(dist)
  if(b.exit && !b.golpe && p.speed<.225)leaveBike(sim)
}

export function cyclist(p,b){
  return {...b,x:p.x,y:p.y,z:p.z,yaw:p.yaw,style:0}
}

export function bikeLamp(p,b){
  const frame=pose(p.x,p.y,p.z,p.yaw,b.pitch,b.lean*(1-b.cycle.apoyo))
  const fork=mul(frame,horquilla(b.steer))
  const [x,y,z]=point(fork,faro)
  const d=len2(fork[8],fork[10])
  return {x,y,z,dx:-fork[8]/d,dz:-fork[10]/d,pitch:-fork[9]/d-.136,on:b.lights,power:.57}
}

export function handlebarView(p,b,time,hour,yaw,pitch){
  const model=pose(p.x,p.y,p.z,p.yaw,b.pitch,b.lean*(1-b.cycle.apoyo))
  const {cabeza}=posturaCiclista(cyclist(p,b),time)
  // Retrasar ligeramente el ojo cuando planta el pie y adelanta el
  // torso. El horizonte y las dos empuñaduras siguen dentro del cuadro.
  const [x,y,z]=point(mul(model,cabeza),[0,.025,.127+.096*b.cycle.apoyo])
  const tilt=clamp(pitch+.087,-.833,1.266)
  return {hour,eye:[x,y,z],target:[x+Math.sin(yaw),y-Math.tan(tilt),z-Math.cos(yaw)],fov:1.392,inside:true,yaw}
}
