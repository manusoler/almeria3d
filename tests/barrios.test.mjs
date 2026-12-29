import test from 'node:test'
import assert from 'node:assert/strict'
import { vaso } from '../src/americano.js'
import { benchPosture, cupLift, drawNeighbours, sipPeriod } from '../src/bancos.js'
import { pigeon, startle } from '../src/bandadas.js'
import { breeze, flag, linen } from '../src/brisa.js'
import { restPose, restStep } from '../src/descanso.js'
import { bin, craneMotion, head, hold, reach } from '../src/descarga.js'
import { cue, cycle, musicBox } from '../src/escenario.js'
import { groupBounds } from '../src/frustum.js'
import { locomotion, posture } from '../src/marcha.js'
import { Grid, offset, point, pose } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { cafePair } from '../src/merenderos.js'
import { cafeTable, seatHeight } from '../src/mobiliario.js'
import { People } from '../src/people.js'
import { millDrive } from '../src/molienda.js'
import { bellPose, chimes, hangBells, pealPeriod } from '../src/repique.js'
import { benchActor, benchStep, rise, sitPosture } from '../src/sentarse.js'

const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

test('El repique conserva los golpes en ambos extremos a distintas frecuencias y se atenúa al alejarse',()=>{
  const sim={city:{bells:{x:0,z:0}},player:{x:0,z:0}}
  for(const hz of [5,20,60,120]){
    const hits=[[],[]]
    const sound={hit(hz,level){
      if(hz===314 || hz===418)hits[hz===314?0:1].push([sim.time,level])
    }}
    for(let i=1;i<=hz*pealPeriod*2;i++){
      sim.time=i/hz
      sim.player.x=sim.time>pealPeriod?105:0
      chimes(sound,sim,(i-1)/hz)
      chimes(sound,sim,sim.time)
    }
    for(const [i,[start,interval,count]] of [[0,[1.72,1.069,10]],[1,[3.296,.875,12]]]){
      assert.equal(hits[i].length,count*2)
      for(let j=0;j<count;j++){
        const t=start+interval*j
        close(hits[i][j][0],t,1/hz+1e-8)
        const a=bellPose(i,t).angle
        assert.ok(Math.abs(a)>.34 && (j%2?a<0:a>0))
        for(const dt of [-.01,.01])assert.ok(Math.abs(bellPose(i,t+dt).angle)<Math.abs(a))
        assert.ok(hits[i][j][1]>hits[i][j+count][1])
      }
    }
  }
  const quiet={hit:()=>assert.fail('Golpe fuera de la plaza o del intervalo de reproducción')}
  sim.time=1.73
  sim.player.x=180
  chimes(quiet,sim,1.68)
  sim.player.x=0
  chimes(quiet,sim,.2)
  sim.room={}
  chimes(quiet,sim,1.68)
})

test('Los badajos comparten malla y conservan la unión con cada yugo durante el balanceo',()=>{
  const parts=[]
  const world={city:{},movingPart(m,x,z,d,...motions){parts.push(motions)}}
  hangBells(world,[[0,15,0,.36],[2,15,-2,-1.47]])
  assert.equal(parts[2].length,2)
  for(let n=0;n<2;n++)for(let t=0;t<16;t+=.027){
    const pivot=point(parts[n][0](t),[0,-.33,0]),rod=point(parts[2][n](t),[0,0,0])
    for(let i=0;i<3;i++)close(pivot[i],rod[i])
    const pose=bellPose(n,t),repeat=bellPose(n,t+pealPeriod)
    close(pose.angle,repeat.angle)
    close(pose.tilt,repeat.tilt)
  }
})

test('La cuchara sigue a las poleas, cierra en la bodega y sólo vierte sobre la tolva',()=>{
  const coincide=(a,b)=>a.forEach((v,i)=>close(v,b[i],.0001))
  for(const side of [-1,1]){
    const crane={x:side*hold,z:0,yaw:0,base:0,side}
    let pickup=false,dump=false,previous=null
    for(let i=0;i<80*30;i++){
      const {tower,cable,grab,jaws,release}=craneMotion(crane,i/30)
      const centre=point(grab,[0,0,0])
      for(const x of [-.796,.796]){
        coincide(point(cable,[x,0,0]),point(tower,[x,head,reach]))
        coincide(point(cable,[x,-1,0]),point(grab,[x,2.477,0]))
      }
      for(const jaw of jaws)coincide(point(jaw,[0,0,0]),centre)
      const [a,b]=jaws.map(jaw=>point(jaw,[0,-2.613,0]))
      const aperture=Math.hypot(a[0]-b[0],a[2]-b[2])
      if(centre[1]<10.091 && aperture<.001){
        coincide(centre,[side*hold,centre[1],reach])
        pickup=true
      }
      if(release>=0 && release<3.32){
        coincide(centre,[side*bin[0],centre[1],bin[1]])
        assert.ok(aperture>.1 && a[1]>12.4)
        dump=true
      }
      if(previous)assert.ok(Math.hypot(...previous.map((v,k)=>v-centre[k]))<.32)
      previous=centre
    }
    assert.ok(pickup && dump)
  }
})

test('La muela conserva la inercia al cerrar o invertir la compuerta a distintas tasas de imagen',()=>{
  const {start,operate,advanceMotion}=millDrive
  const run=hz=>{
    const s=start(),history=[]
    const advance=seconds=>{
      for(let j=0;j<Math.round(hz*seconds);j++){
        const before=s.runTime
        advanceMotion(s,1/hz)
        assert.ok(s.runTime>=before && s.speed>=0 && s.speed<=1 && s.flow>=0 && s.flow<=1)
      }
      history.push({...s})
    }
    operate(s);advance(.6)
    assert.ok(s.flow>0 && s.speed>s.flow)
    operate(s);advance(.2)
    assert.ok(s.flow>history[0].flow && s.speed<history[0].speed)
    operate(s);advance(1)
    assert.equal(s.flow,0)
    assert.ok(s.speed>.15)
    advance(9)
    assert.equal(s.speed,0)
    advance(.4)
    assert.equal(s.runTime,history[3].runTime)
    operate(s);advance(.4)
    assert.ok(s.speed>0 && s.speed<s.flow)
    advance(12)
    assert.equal(s.speed,1)
    return history
  }
  const sample=run(120)
  for(const hz of [5,20,30,60])run(hz).forEach((value,i)=>{
    for(const k of ['flow','speed','runTime'])close(value[k],sample[i][k],1e-10)
  })
})

test('Al entrar y salir por cualquiera de los lados las rodillas pasan bajo la mesa y las manos por encima',()=>{
  const people=new People({upload:m=>m},true)
  people.build().next()
  const rig=people.rigs[0]
  const arms=new Set([rig.arm,rig.gripArm,...rig.hands.loose,...rig.hands.fist,...rig.hands.glass])
  const {chair,width,depth,surface,thickness}=cafeTable
  for(const side of [-1,1])for(const americano of [false,true]){
    const seat={x:0,y:0,z:0,yaw:0,cafe:{side,americano}}
    const bench={seat,aligned:true,elapsed:1,approach:1,startFeet:[-.03,-.03],feet:[0,0],t:0}
    const walker={bench,y:-.03,yaw:0,phase:0,gait:0,jump:0,speed:0}
    let above=0,below=0
    for(let i=1;i<=260 && walker.bench;i++){
      if(i===186)rise(walker)
      benchStep({walker},1/30,{forward:0,right:0})
      if(!walker.bench)break
      const items=[]
      people.draw(items,benchActor(walker),0,i/30,true)
      for(const {mesh,model} of items){
        const arm=arms.has(mesh)
        if(!arm && mesh!==rig.upper && mesh!==rig.shin)continue
        for(let j=0;j<mesh.n;j++){
          const k=j*STRIDE/4
          const [x,y,z]=point(model,mesh.floats.subarray(k,k+3))
          if(Math.abs(x)>width/2 || Math.abs(z+chair)>depth/2)continue
          if(arm){above++;assert.ok(y>=surface)}
          else{below++;assert.ok(y<=surface-thickness)}
        }
      }
    }
    assert.ok(above && below && !walker.bench)
  }
})

for(const [bebida,pedido] of [['americano','americano'],['zumo de naranja','zumo']])
test('El '+bebida+' pasa del plato a la mano una sola vez en las dos cámaras',()=>{
  const people=new People({upload:m=>m},true)
  people.build().next()
  const seat={x:0,y:0,z:0,yaw:0,cafe:{side:1,[pedido]:true}}
  const {x,surface,plate,z,chair}=cafeTable
  seat.cafe.cup=pose(x,surface+plate,z-chair)
  const bench={seat,aligned:true,elapsed:1,approach:1,startFeet:[0,0],feet:[0,0],t:0}
  const walker={bench,x:.987,y:0,z:-.105,yaw:0,phase:0,gait:0,jump:0,speed:0}
  const sim={walker,city:{cafeSeats:[seat]},groundY:()=>0,car:{}}
  const mano=people.rigs[0].hands.glass[1]
  let arriba=0
  for(let i=1;i<=240 && walker.bench;i++){
    sim.time=i/30
    if(i===174)rise(walker)
    benchStep(sim,1/30,{forward:0,right:0})
    for(const inside of [true,false]){
      const items=[]
      people.drawPlayer(items,sim,{inside,eye:[0,1.3,1]})
      const vasos=items.filter(t=>t.mesh===people[pedido] && !t.hidden)
      assert.equal(vasos.length,1)
      const {model}=vasos[0]
      if(model[13]<1)continue
      const manoVisible=items.find(t=>t.mesh===mano && !t.hidden)
      assert.ok(manoVisible)
      const agarre=point(model,vaso.agarre)
      agarre.forEach((v,j)=>close(v,manoVisible.model[12+j],.003))
      arriba++
    }
  }
  assert.ok(arriba>30 && !walker.bench)
})

test('La taza sale del plato, gira cerca de la boca y vuelve a apoyarse sin desplazar a quien bebe',()=>{
  const seat={side:0,feet:[0,0],cafe:true,delay:0}
  const at=t=>benchPosture(posture({},t,null,1),seat,t)
  const floor=cafeTable.surface+cafeTable.plate
  for(const t of [0,2.52,6.65,11.53]){
    const {cup}=at(t)
    close(cup[12],cafeTable.x)
    close(cup[13],floor)
    close(cup[14],cafeTable.z-cafeTable.chair)
    close(cup[5],1)
  }
  const high=at(4.69)
  assert.ok(high.cup[13]>floor+.24 && high.cup[5]<.88)
  assert.deepEqual(high,at(4.69))
  let prev=at(2.5).cup
  for(let i=1;i<=480;i++){
    const {hands,cup}=at(2.5+i/120)
    assert.ok(cup[13]>=floor-.00001)
    const grip=point(cup,[.151,.06,.073])
    grip.forEach((v,j)=>close(v,hands[1].pos[j]))
    for(let j=12;j<15;j++)assert.ok(Math.abs(prev[j]-cup[j])<.009)
    prev=cup
  }
})

test('En la terraza se turnan al hablar y asienten sin perder el contacto con la taza',()=>{
  const city={}
  cafePair(city,[0,0],0,0,4,0,true)
  const pareja=city.tables[0].residents.map(p=>p.seat)
  const postura=(seat,t,h)=>benchPosture(posture({},t,null,1),seat,t,h)
  const turnos=new Set(),gestos=new Set()
  for(let i=0;i<Math.ceil(sipPeriod*60);i++){
    const t=i/60
    let voces=0
    for(const seat of pareja){
      const tarde=postura(seat,t,17),mañana=postura(seat,t,8)
      assert.deepEqual(tarde.cup,mañana.cup)
      assert.deepEqual(tarde.hands[1],mañana.hands[1])
      if(cupLift(t+seat.delay)>0)assert.deepEqual(tarde,mañana)
      if(tarde.speech){
        voces++
        if(tarde.hands[0].pos[1]>.95)turnos.add(seat.turno)
      }
      if(tarde.nod<mañana.nod-.11)gestos.add(seat.turno)
    }
    assert.ok(voces<=1)
  }
  assert.equal(turnos.size,2)
  assert.equal(gestos.size,2)
  for(const seat of pareja){
    const t=8.6-seat.delay
    const tarde=postura(seat,t,17)
    assert.deepEqual(postura(seat,t,0),postura(seat,t,24))
    assert.deepEqual(postura({...seat,turno:0},t,17),postura(seat,t,8))
    assert.ok(postura(seat,t,11).speech<tarde.speech)
    assert.ok(postura(seat,t,22).speech<tarde.speech)
    assert.deepEqual(postura(seat,t,17),tarde)
  }
})

test('La mano libre gira por encima del tablero al dibujar la terraza a distintas horas',()=>{
  const people=new People({upload:m=>m},true)
  people.build().next()
  const rig=people.rigs[0],mano=rig.hands.loose[0]
  const {chair,width,depth,surface}=cafeTable
  const p={x:0,y:0,z:0,yaw:0,style:0,seat:{side:0,feet:[0,0],cafe:true,delay:0,turno:-1}}
  const city={benches:new Grid(42)},view={people,r:{}}
  city.benches.insert({x:0,z:0,residents:[p]},{x0:0,x1:0,z0:0,z1:0})
  const palma=(t,hour)=>{
    const items=[]
    drawNeighbours(view,items,city,{eye:[1,1,1],yaw:0,hour},t)
    return items.find(item=>item.mesh===mano).model
  }
  let anterior=palma(7,17),alzada=false
  for(let i=1;i<=145;i++){
    const t=7+i/30,m=palma(t,17)
    alzada||=m[13]>.95
    for(let j=0;j<mano.n;j++){
      const k=j*STRIDE/4
      const [x,y,z]=point(m,mano.floats.subarray(k,k+3))
      if(Math.abs(x)<width/2 && Math.abs(z+chair)<depth/2)assert.ok(y>=surface)
    }
    let traza=0
    for(let k=0;k<12;k++)traza+=m[k]*anterior[k]
    assert.ok(traza>1+2*Math.cos(.16))
    anterior=m
  }
  assert.ok(alzada)
  const cerca=palma(8.7,17)
  assert.ok(cerca[13]>palma(8.7,8)[13]+.1)
  let voz
  rig.head.animated=(t,speech)=>{voz=speech;return rig.head.basic}
  people.eye=[2.6,1.3,0]
  people.renderer.height=268
  assert.deepEqual(palma(8.7,17),cerca)
  assert.equal(voz,0)
  people.renderer.height=720
  assert.deepEqual(palma(8.7,17),cerca)
  assert.ok(voz>.9)
})

test('El telón y los dieciséis compases completan juntos el ciclo del escenario',()=>{
  close(cue(0).open,1)
  close(cue(26).open,0)
  assert.ok(cue(22).open>cue(23).open && cue(30).open>cue(29).open)
  const hits=pulse=>{
    const notes=[]
    musicBox({hit:(...args)=>notes.push(args)},pulse)
    return notes
  }
  assert.ok(hits(0).length>=2)
  assert.equal(hits(78).length,0)
  for(let i=0;i<cycle*3;i++){
    close(cue(i/3).open,cue(cycle+i/3).open)
    assert.deepEqual(hits(i),hits(i+cycle*3))
    for(const note of hits(i))assert.ok(note.slice(0,3).every(n=>Number.isFinite(n) && n>0))
  }
})

test('El descanso depende del esfuerzo y de la luz, se funde con la marcha y no cambia al dibujar otra cámara',()=>{
  function step(hz,sunny){
    const p={x:0,y:0,z:0},m=locomotion(p)
    m.run=1
    for(let i=0;i<hz*4;i++)restStep(p,1/hz,false,sunny)
    m.run=0
    const frames=[]
    for(let i=1;i<=hz*15;i++){
      restStep(p,1/hz,true,sunny)
      if([1,5,13,15].includes(i/hz)){
        const before=structuredClone(p)
        const rest=restPose(p)
        assert.deepEqual(restPose(p),rest)
        assert.deepEqual(p,before)
        frames.push(rest)
      }
    }
    p.gesture=.8
    assert.equal(restPose(p),undefined)
    p.gesture=0
    for(let i=0;i<hz;i++)restStep(p,1/hz,false,sunny)
    assert.equal(restPose(p),undefined)
    return frames
  }
  const [recover,shade,check,normal]=step(30,true)
  assert.ok(recover.lean<-.1 && recover.hands[0].weight>.7)
  assert.equal(shade.hands[1].shape,'open')
  assert.equal(check.hands[0].watch,true)
  assert.equal(normal.hands.length,0)
  assert.equal(step(30,false)[1].hands.length,0)
  const other=step(120,true)
  for(const [i,f] of [recover,shade,check,normal].entries()){
    for(const k of ['lean','tilt','twist','glance','nod'])close(f[k],other[i][k])
  }
})

test('El libro gira la hoja alrededor del lomo, la mano la acompaña y los pies no resbalan',()=>{
  const pose=t=>{
    const seat={feet:[.035,-.028],reader:true,delay:0,side:0}
    const body=posture({},t,null,1)
    const rest=benchPosture(body,seat,t)
    close(body.height,seatHeight+.114)
    for(const [i,f] of body.feet.entries()){
      close(f.y-.087,seat.feet[i])
      close(f.z,-.414)
      close(f.hip[1],body.height)
    }
    return rest
  }
  const a=pose(8),b=pose(8.43),c=pose(8.98)
  assert.ok(a.angle<b.angle && b.angle<c.angle)
  for(const {angle,book,hands} of [a,b,c]){
    const q=point(book,[.12*Math.cos(angle),.12*Math.sin(angle)+.016,.046])
    for(let i=0;i<3;i++)close(hands[1].pos[i],q[i])
  }
  assert.deepEqual(pose(8.43),b)
})

test('Al sentarse en pendiente hay siempre un apoyo y la pelvis se mantiene dentro del alcance de cada pierna',()=>{
  const bench={seat:{x:14,y:4,z:6,yaw:.726},elapsed:5,gap:.86,feet:[-.034,.019],startFeet:[.105,.111]}
  const p={y:4.108,yaw:bench.seat.yaw,bench}
  let previous
  for(let i=1;i<=150;i++){
    bench.t=i/120
    const actor=benchActor(p),body=posture(actor,1)
    sitPosture(body,actor,1)
    const contacts=body.feet.map(f=>{
      assert.ok(Math.hypot(f.x-f.hip[0],f.y-f.hip[1],f.z-f.hip[2])<=.893001)
      if(f.clearance<.000001)return offset([actor.x,actor.z],f.x,f.z,actor.yaw)
    })
    assert.ok(contacts.some(Boolean))
    for(let j=0;j<2;j++)if(contacts[j] && previous?.[j]){
      close(contacts[j][0],previous[j][0])
      close(contacts[j][1],previous[j][1])
    }
    previous=contacts
  }
  assert.ok(previous.every(Boolean))
})

test('Las costuras de la ropa y los mástiles quedan fijos, y las cajas de recorte contienen la tela al viento',()=>{
  for(const [material,build,free,span] of [
    [M.pennant,m=>flag(m,0,3,0,2.4,1,[1,2,3]),5,2.4],
    [M.pennant,m=>flag(m,0,3,0,1.71,.9,[1],{pointed:true}),5,1.71],
    [M.linen,m=>linen(m,[1,2,3],[2,2.06,4],.94,1),6,.94]
  ]){
    const m=new Mesh()
    build(m)
    const boxes=groupBounds(m)
    let pinned=0,tips=0
    for(let i=0;i<m.n;i++){
      const n=i*7
      assert.equal(m.bytes[4*n+15],material)
      const [x,y,z]=m.floats.subarray(n,n+3),d=m.floats[n+free]
      const a=breeze(x,y,z,1.28,d),b=breeze(x,y,z,2.4,d)
      assert.ok(Math.abs(a)<=boxes[6] && Math.abs(b)<=boxes[6])
      if(!d){close(a,0);close(b,0);pinned++}
      if(Math.abs(d-span)<.001 && Math.abs(a-b)>.005)tips++
    }
    assert.ok(pinned && tips)
    assert.ok(m.indices.subarray(0,m.count).every(index=>index<m.n))
  }
})

test('Una bandada remonta sin saltos al volver al final del aterrizaje y deja intacta la otra partida',()=>{
  const g={x:2,z:5,y:1,period:4.4}
  const b={...g,seed:.3,height:3.85,side:-1,yaw:.17,rest:-1,delay:.013,radius:4.2}
  const flocks=new Grid(48)
  flocks.insert(g,{x0:g.x,z0:g.z,x1:g.x,z1:g.z},9)
  const sim={city:{flocks},flights:new Map(),player:{x:g.x,y:g.y,z:g.z}}
  startle(sim,2)
  const flight=sim.flights.get(g)
  const state=pigeon(b,g,flight,2)
  assert.equal(state.lift,0)
  const air=pigeon(b,g,flight,3.8)
  assert.ok(air.y>4.5 && air.open===1)
  assert.deepEqual(air,pigeon(b,g,flight,3.8))
  const t=flight.end-.081
  const down=pigeon(b,g,flight,t)
  startle(sim,t)
  const up=pigeon(b,g,flight,t)
  for(const k of ['x','y','z','yaw','open','bank','pitch','lift'])close(down[k],up[k])
  assert.ok(pigeon(b,g,flight,t+1).y>4)
  const end=pigeon(b,g,flight,flight.end+.15)
  for(const k of ['x','y','z','yaw','open','lift'])close(state[k],end[k])
  assert.equal(pigeon(b,g,null,t+1).y,g.y)
})
