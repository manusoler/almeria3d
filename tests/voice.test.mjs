import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Announcements,stopClip,turnClip } from '../src/announcements.js'
import { clips } from '../src/voice-bank.js'
import { angle,curvePose } from '../src/math.js'
import { cornerFor, crossingLimit, Traffic } from '../src/traffic.js'

test('Los avisos se decodifican por separado y las paradas homónimas comparten datos',()=>{
  const data=readFileSync(new URL('../assets/avisos.bin',import.meta.url))
  const unique=new Map()
  for(const [id,[offset,size]] of Object.entries(clips)){
    assert.equal(data[offset],255,id)
    assert.equal(data[offset+1]&224,224,id)
    assert.ok(size>830 && size<50000,id)
    if(unique.has(offset))assert.equal(unique.get(offset),size)
    unique.set(offset,size)
  }
  let end=0
  for(const [offset,n] of [...unique].sort((a,b)=>a[0]-b[0])){
    assert.equal(offset,end)
    end+=n
  }
  assert.equal(end,data.length)
  assert.ok(unique.size>180)
  assert.equal(stopClip({ref:57,name:'Otra ciudad'}),null)
})

test('La voz suena una vez por diálogo y se omite si solo hay texto',()=>{
  assert.ok(clips.fosforito[1]>1000)
  assert.ok(clips.bienvenida[1]>1000)
  const voice=new Announcements({gpsVoice:false,busVoice:false}),spoken=[]
  voice.say=(_,bus,keys)=>spoken.push([bus,...keys])
  const message={who:{entry:{voice:'fosforito'}},start:7}
  const sim={time:7,neighbours:{message},car:{}}
  for(let i=0;i<30;i++){
    sim.time+=.033
    voice.update(null,sim)
  }
  assert.deepEqual(spoken,[[false,'fosforito']])
  sim.neighbours.message={...message,start:sim.time}
  voice.update(null,sim)
  sim.neighbours.message={who:{entry:{line:'Buenas tardes'}},start:sim.time}
  voice.update(null,sim)
  assert.deepEqual(spoken,[[false,'fosforito'],[false,'fosforito']])
})

test('Un aviso al salir, sin repetirlo en los semáforos ni al subir y bajar la velocidad',()=>{
  const voice=new Announcements(),spoken=[]
  voice.say=(_,bus,keys)=>spoken.push([bus,...keys])
  const p={bus:true,wait:true,next:{ref:57,name:'Parque del Generalife'},vehicle:{speed:0}}
  const car={},sim={car,passenger:p}
  voice.update(null,sim)
  assert.equal(spoken.length,0)
  p.wait=false
  for(const speed of [1,5,0,1,7,0]){
    p.vehicle.speed=speed
    voice.update(null,sim)
  }
  assert.deepEqual(spoken,[[true,'next','57']])
  p.next={ref:58,name:clips[58][2]}
  p.vehicle.speed=1
  voice.update(null,sim)
  assert.equal(spoken[1][2],'58')
  sim.passenger=null
  sim.drive=car.bus=true
  car.work={kind:'bus',path:{departure:{next:p.next}},opened:true}
  car.speed=2
  voice.update(null,sim)
  assert.equal(spoken.length,2)
  car.work.opened=false
  voice.update(null,sim)
  assert.equal(spoken.length,3)
  car.work.path=null
  voice.update(null,sim)
  voice.update(null,sim)
  assert.deepEqual(spoken[3],[true,'end'])
  voice.busVoice=false
  car.work.path={departure:{next:p.next}}
  voice.update(null,sim)
  assert.equal(spoken.length,4)
})

test('El GPS anuncia cada rotonda una sola vez mientras se conduce o se usa el patinete',()=>{
  const route={turns:[{entry:60,at:89,exit:3,angle:.67},{at:162,angle:-1.6}],progress:0}
  const voice=new Announcements(),spoken=[]
  const sim={route,car:{},player:{speed:5},scooter:{}}
  voice.say=(_,bus,keys)=>spoken.push(...keys)
  assert.equal(turnClip(route,5),null)
  assert.equal(turnClip(route,15).key,'exit3')
  for(const distance of [38,57,61,83,104,141,154]){
    route.progress=distance
    voice.update(null,sim)
  }
  assert.deepEqual(spoken,['exit3','left'])
  voice.arrive(null)
  assert.equal(spoken.at(-1),'arrive')
  voice.gpsVoice=false
  route.progress=53
  voice.update(null,sim)
  assert.equal(spoken.length,3)
})

test('Un cambio rápido de vehículo descarta la locución que todavía se estaba decodificando',async()=>{
  const voice=new Announcements()
  let started=false
  const sound={ctx:{createBiquadFilter(){started=true}}}
  voice.clip=async()=>({})
  const pending=voice.say(sound,true,['next','57'])
  voice.stop()
  await pending
  assert.ok(!started && !voice.failed && !voice.speech)
})

test('La salida de una vía ancha a una glorieta pequeña mantiene el giro por delante',()=>{
  const edge=(yaw,len,road,start)=>({yaw,len,road,a:start,dx:Math.sin(yaw),dz:-Math.cos(yaw)})
  const e=edge(-1.08,6.4,{width:12.94,lanes:4},[10,12])
  const b=edge(.31,7.1,{width:9.81,lanes:2,oneway:true},[10+e.dx*e.len,12+e.dz*e.len])
  const bend=cornerFor({e,side:1},{e:b})
  assert.ok(bend.leave>5.4)
  for(let i=0;i<=24;i++){
    const d=angle(curvePose(bend,i/24)[2]-e.yaw)
    assert.ok(d>=-.00001 && d<=bend.change+.00001)
  }
})

test('Una L4 que sale de la rotonda libra el frontal de la L11 sin girar contra ella',async()=>{
  const {vehicleGap,makeRoom}=await import('../src/bus-traffic.js')
  const lead={x:1512.466,z:360.89,yaw:-.02,bus:true,line:4,dist:2.619,stuck:2.38,door:0,speed:0,corner:{},e:{yaw:.36}}
  const bus={x:1506.89,z:369.46,yaw:.71,bus:true,line:11,articulated:true,busAngle:-.073,work:{s:0,assist:true,blocked:2.51,path:{
    frame:d=>({x:1506.89+d*Math.sin(.71),z:369.46-d*Math.cos(.71),yaw:.71})
  }}}
  const traffic={cars:[lead],hitPerson:()=>false,city:{collision:()=>false,land:{base:()=>0}}}
  const initial=vehicleGap(bus,lead)
  assert.ok(initial>.016 && initial<.03)
  assert.ok(makeRoom(traffic,bus,lead,1/30))
  assert.equal(lead.yaw,-.02)
  assert.ok(lead.z<360.88 && vehicleGap(bus,lead)>initial)
})

test('El fuelle queda protegido cuando dos articulados cruzan sus trayectorias',async()=>{
  const {vehicleGap,crowded}=await import('../src/bus-traffic.js')
  const shared={bus:true,articulated:true,line:11}
  const crossing={...shared,x:3.443,z:-8.656,yaw:1.10042,busAngle:-.204}
  const player={...shared,x:0,z:0,yaw:.06132,busAngle:.108}
  const behind={...player,x:-.061,z:.998}
  const traffic={enabled:true,cars:[crossing]}
  assert.ok(vehicleGap(player,crossing)<-.3)
  assert.ok(vehicleGap(behind,crossing)>.33)
  assert.ok(crowded(traffic,player,behind))
  assert.ok(!crowded(traffic,behind,player))
})

test('El tráfico distingue un cruce a pie de alguien que anda por la acera',()=>{
  const car={x:0,z:0,yaw:0,speed:9}
  const p={x:-3,z:-8.32,yaw:0,vx:2.08,vz:0}
  const limit=crossingLimit(car,p)
  assert.ok(limit>0 && limit<car.speed)
  assert.equal(crossingLimit(car,{...p,yaw:Math.PI}),limit)
  assert.equal(crossingLimit(car,{...p,vx:-2}),Infinity)
  assert.equal(crossingLimit(car,{...p,vx:0,vz:-2}),Infinity)
  assert.equal(crossingLimit(car,{...p,vx:0}),Infinity)
  assert.equal(crossingLimit(car,{...p,onDeck:true}),Infinity)
  const bus={...car,bus:true,line:7}
  assert.ok(crossingLimit(bus,p)<limit)
  assert.equal(crossingLimit(bus,{...p,z:-7.5}),0)
})

test('Un paso marcado deja espacio al peatón que reduce la marcha en el bordillo',()=>{
  const e={dx:0,dz:-1,a:[0,0],len:32,crossings:[16],road:{width:6.5}}
  const p={x:-5,z:-16,vx:1.44,vz:0}
  for(const reverse of [false,true]){
    const car={x:0,z:reverse?-26:-6,yaw:reverse?Math.PI:0,speed:10.72,reverse,dist:6}
    assert.equal(crossingLimit(car,p),Infinity)
    const limit=crossingLimit({...car,e},p)
    assert.ok(limit>0 && limit<car.speed)
    const near={...car,e,dist:10,z:reverse?-22:-10}
    assert.equal(crossingLimit(near,p),Infinity)
    assert.ok(crossingLimit(near,{...p,x:-1.6})<near.speed)
    assert.equal(crossingLimit({...car,e},{...p,x:-11}),Infinity)
    assert.equal(crossingLimit({...car,e},{...p,vx:-2}),Infinity)
  }
})

test('El tráfico anticipa el cruce del patinete y mide desde el frontal del autobús',()=>{
  const rider={x:2467.56,z:201.41,yaw:2.54}
  const car={x:2473.27,z:201.31,yaw:-8.44,speed:5.04}
  assert.ok(crossingLimit(car,rider,{speed:4.7})<car.speed)
  assert.equal(crossingLimit(car,{...rider,yaw:car.yaw},{speed:4.7}),Infinity)
  assert.equal(crossingLimit(car,rider,{speed:0}),Infinity)
  const traffic={enabled:true,cars:[{x:0,z:0,yaw:0,bus:true,line:7}]}
  assert.ok(Traffic.prototype.hitCar.call(traffic,0,-6.33,1.083,.511))
  assert.ok(!Traffic.prototype.hitCar.call(traffic,0,-6.94,1.083,.511))
  assert.ok(Traffic.prototype.hitCar.call(traffic,0,-6.94,1.083))
})

test('La L11 ve el paso de peatones aunque esté tras dos tramos cortos de la avenida',()=>{
  const edge=(z,len)=>({a:[0,z],dx:0,dz:-1,len,road:{width:7}})
  const p={x:-5.5,z:-16,vx:1.55,vz:0}
  const bus={bus:true,articulated:true,line:11,x:0,z:-4,yaw:0,speed:9,e:edge(0,7),dist:4}
  const whole={...bus,e:{...edge(0,21),crossings:[16]}}
  const marked={...edge(-11,10),crossings:[5]}
  const link={e:edge(-7,4),next:{e:marked}}
  const limit=crossingLimit(whole,p)
  assert.ok(limit>0 && limit<bus.speed)
  assert.equal(crossingLimit(bus,p),Infinity)
  assert.equal(crossingLimit({...bus,service:{next:link}},p),limit)
  const approach={...bus,choice:link}
  assert.equal(crossingLimit(approach,p),limit)
  assert.equal(crossingLimit(approach,{...p,vx:0,vz:-1.55}),Infinity)
  assert.equal(crossingLimit(approach,{...p,vx:-1.55}),Infinity)
  const reverse={e:{...marked,a:[0,-21],dz:1},reverse:true}
  assert.equal(crossingLimit({...bus,choice:{...link,next:reverse}},p),limit)
  assert.equal(crossingLimit({...bus,choice:{...link,e:{...link.e,dx:1,dz:0}}},p),Infinity)
})
test('Cada aviso pide sólo su tramo, admite servidores sin tramos y se recupera de un corte',async ()=>{
  const data=readFileSync(new URL('../assets/avisos.bin',import.meta.url)),{fetch}=globalThis
  const ctx={decodeAudioData:async bytes=>new Uint8Array(bytes)}
  const [start,size]=clips.left,expected=new Uint8Array(data.subarray(start,start+size))
  let calls=0,mode='tramos'
  globalThis.fetch=async (url,{headers}={})=>{
    calls++
    if(mode==='corte')throw new TypeError('sin red')
    if(mode==='entero' || !headers)return new Response(data)
    const [,a,b]=/bytes=(\d+)-(\d+)/.exec(headers.Range)
    return new Response(data.subarray(+a,+b+1),{status:206})
  }
  try{
    const voice=new Announcements()
    assert.deepEqual(await voice.clip(ctx,'left'),expected)
    await voice.clip(ctx,'left')
    assert.equal(calls,1)
    assert.equal(voice.file,undefined)
    mode='corte'
    await assert.rejects(voice.clip(ctx,'right'))
    mode='tramos'
    assert.equal((await voice.clip(ctx,'right')).length,clips.right[1])
    mode='entero';calls=0
    const whole=new Announcements()
    assert.deepEqual(await whole.clip(ctx,'left'),expected)
    await whole.clip(ctx,'right')
    assert.equal(calls,1)
  }finally{globalThis.fetch=fetch}
})
