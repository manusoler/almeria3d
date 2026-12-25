import test from 'node:test'
import assert from 'node:assert/strict'
import { Sound } from '../src/audio.js'
import { coursePose, courseStep, courseView, cue, dogCourse, gloriaCourse, flight, hoop, hurdle, laneTop, poleHeight, rampLevel,
  signalDog, startCourse, stride, trackPoint, tunnel } from '../src/circuito-canino.js'
import { distance, nearest, offset, point } from '../src/math.js'
import { STRIDE } from '../src/mesh.js'
import { courseKey, syncBest } from '../src/partida.js'
import { dogPose, drawDogs } from '../src/perro.js'

const tracks=[false,true,'Gloria Fuertes']
function setup(track=false){
  const course=track==='Gloria Fuertes'?gloriaCourse([0,0,0]):dogCourse([0,0,0],track)
  course.y=1.5
  const events=[]
  const sim={events,bests:{},walker:{},time:0,hour:15,neighbours:{reset(){}},event:name=>events.push(name)}
  startCourse(sim,course)
  return sim
}
function frame(sim,hz,input){
  const dt=1/hz
  sim.time+=dt
  const n=Math.ceil(dt*120)
  for(let i=0;i<n;i++)courseStep(sim,dt/n,input)
}
function finish(sim,hz,run){
  const race=sim.agility
  for(let i=0;i<hz*55 && !race.finish;i++){
    const hint=cue(race)
    if(hint?.prompt)assert.ok(signalDog(race,hint.mark.command))
    frame(sim,hz,{forward:1,run})
  }
  assert.ok(race.finish)
  return race
}
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

test('Agility · Dos pestañas conservan cada récord y el HTML portátil recupera su propia marca',()=>{
  const store=()=>{
    const data=new Map()
    return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))}
  }
  const localStorage=store(),location={protocol:'file:'}
  const first={location,localStorage,sessionStorage:store()}
  const second={location,localStorage,sessionStorage:store()}
  const a=setup(),b=setup(true)
  const race=finish(a,30,true),other=finish(b,60,true)
  syncBest(a,race.course,first)
  syncBest(b,other.course,second)
  assert.equal(Number(localStorage.getItem(courseKey('Bizet'))),race.time)
  assert.equal(Number(localStorage.getItem(courseKey('Andarax'))),other.time)
  const slower=setup()
  finish(slower,30,false)
  assert.ok(slower.agility.record)
  syncBest(slower,slower.agility.course,second)
  assert.ok(!slower.agility.record)
  assert.equal(slower.agility.best,race.time)
  const reload=setup(true)
  localStorage.setItem(courseKey('Andarax'),'NaN')
  syncBest(reload,reload.agility.course,second)
  assert.equal(reload.agility.best,other.time)
  assert.equal(Number(localStorage.getItem(courseKey('Andarax'))),other.time)
  const blocked={get localStorage(){throw new Error('Sin almacenamiento')}}
  syncBest(reload,reload.agility.course,blocked)
  assert.equal(reload.agility.best,other.time)
})

test('Agility · Los tres trazados mantienen radio, tangente y espacio para cada obstáculo',()=>{
  for(const track of tracks){
    const {course:c}=setup(track).agility
    assert.deepEqual(trackPoint(c,0).slice(0,2),c.start)
    const [length,count]={Andarax:[159,14],Bizet:[71,6],'Gloria Fuertes':[43,5]}[c.name]
    close(c.total,length,.5)
    assert.equal(c.marks.length,count)
    let end=0
    for(const mark of c.marks){
      assert.ok(mark.at-mark.extent>end)
      end=mark.at+mark.extent
      assert.ok(end<c.total)
      const [x,z]=trackPoint(c,mark.at)
      const pose=coursePose(c,mark.at)
      if(mark.side)close(distance([x,z],[pose.x,pose.z]),.722)
      if(mark.command==='jump')assert.ok(pose.jump>hurdle)
    }
    for(let d=0;d<c.total;d+=.05){
      const a=trackPoint(c,d),b=trackPoint(c,d+.05)
      close(distance(a,b),.05)
      assert.ok(Math.abs(a[2]-b[2])<.017)
      assert.ok(Math.abs(a[0])+1.4<c.w && Math.abs(a[1])+1.4<c.d)
    }
  }
})

test('Agility · No se adelanta una orden y se espera en la batida hasta recibir la correcta',()=>{
  const sim=setup(true),r=sim.agility
  for(let i=0;i<60;i++)frame(sim,20,{})
  assert.equal(r.time,0)
  assert.ok(!signalDog(r,'jump'))
  const expected=['jump','jump','jump','right','left','right','jump','jump','jump','jump']
  for(const [i,command] of expected.entries()){
    for(let j=0;j<600 && !r.waiting;j++)frame(sim,30,{forward:1,run:true})
    const {mark,prompt,before}=cue(r)
    assert.equal(mark.command,command)
    assert.ok(prompt && r.waiting)
    close(before,0)
    const stop=r.progress,t=r.time
    assert.ok(!signalDog(r,command==='right'?'left':'right'))
    for(let j=0;j<60;j++)frame(sim,60,{forward:1})
    assert.equal(r.progress,stop)
    assert.equal(r.stops,i+1)
    close(r.time,t+1)
    if(mark.side)frame(sim,60,{right:mark.side})
    else assert.ok(signalDog(r,'jump'))
    assert.ok(!signalDog(r,command))
    assert.ok(!r.waiting && r.ready)
    if(command==='jump'){
      // El salto debe terminar incluso al soltar la palanca en el aire.
      for(let j=0;j<91;j++)frame(sim,120,{})
      assert.ok(r.progress>=mark.at+flight)
      assert.equal(coursePose(r.course,r.progress).jump,0)
    }
  }
  assert.equal(finish(sim,30,true).stops,expected.length)
  assert.equal(sim.events.filter(k=>k==='dogWait').length,expected.length)
})

test('Agility · La cadencia, las marcas y el cronómetro coinciden a 20, 30, 60 y 120 FPS',()=>{
  for(const track of tracks){
    let reference
    for(const hz of [20,30,60,120]){
      const sim=setup(track),slow=finish(sim,hz,false)
      assert.ok(slow.record && slow.stops===0)
      const c=slow.course
      startCourse(sim,c)
      const quick=finish(sim,hz,true)
      assert.equal(quick.index,c.marks.length)
      assert.ok(quick.record && quick.stops===0 && quick.time<slow.time)
      assert.equal(sim.bests[c.name],quick.time)
      const values=[slow.time,quick.time,quick.phase]
      reference??=values
      assert.deepEqual(values,reference)
      for(let i=0;i<20;i++)frame(sim,hz,{forward:1})
      assert.equal(quick.time,reference[1])
      for(const type of ['startRun','splitRun','finishRun']){
        assert.equal(sim.events.filter(k=>k===type).length,type==='splitRun'?2*c.marks.length:2)
      }
      startCourse(sim,c)
      const repeat=finish(sim,hz,false)
      assert.equal(repeat.best,quick.time)
      assert.equal(repeat.record,false)
    }
  }
})

test('Agility · Cuatro apoyos articulados sin alargar los huesos al subir, saltar ni girar',()=>{
  const sim=setup(true),r=sim.agility
  const lengths=new Map()
  for(let i=0;i<120*40 && !r.finish;i++){
    const hint=cue(r)
    if(hint?.prompt)signalDog(r,hint.mark.command)
    frame(sim,120,{forward:1,run:r.index%2===0})
    const {legs}=dogPose(r.course,r,sim.time)
    assert.equal(legs.length,4)
    for(const {name,upper,lower,wrist,paw} of legs){
      for(const [k,a,b] of [['brazo',upper,lower],['pierna',lower,wrist],['pie',wrist,paw]]){
        const d=Math.hypot(a[12]-b[12],a[13]-b[13],a[14]-b[14])
        assert.ok(d>.08 && d<.25)
        if(!lengths.has(k+name))lengths.set(k+name,d)
        close(lengths.get(k+name),d)
        close(Math.hypot(a[4],a[5],a[6]),1)
      }
    }
  }
  assert.ok(r.finish)
})

test('Agility · Las mallas de los tres perros pasan bajo el túnel, dentro del aro y por encima de la valla',()=>{
  const renderer={upload(m){
    const vertices=[]
    for(let i=0;i<m.n;i++){
      const n=i*STRIDE/4
      vertices.push(m.floats.slice(n,n+3))
    }
    return vertices
  }}
  for(const track of tracks){
    const sim=setup(track),race=sim.agility,{course}=race
    const world={city:{courses:[course]},renderer}
    for(const kind of course.name==='Gloria Fuertes'?['aro','valla','tunel']:['aro','valla','tunel','rampa']){
      const mark=course.marks.find(m=>m.kind===kind)
      const [u,v,a]=trackPoint(course,mark.at),dx=Math.cos(a),dz=Math.sin(a)
      const limit=mark.command?1:mark.extent+.79
      let min=Infinity
      for(const run of [0,1])for(let d=-limit;d<=limit;d+=.047){
        race.progress=mark.at+d
        race.run=run
        race.speed=mark.command?5:run?6.36:1.93
        race.phase=race.progress/stride(run)
        const items=[]
        drawDogs(world,items,{agility:race,eye:[u,0,v],time:race.progress/5})
        for(const {model,mesh,blend} of items){
          if(blend)continue
          for(const vertex of mesh){
            const [px,h,pz]=point(model,vertex)
            const x=(px-u)*dx+(pz-v)*dz,y=h-course.y-laneTop,z=(pz-v)*dx-(px-u)*dz
            if(kind==='rampa')min=Math.min(min,y-rampLevel(z))
            if(kind==='tunel' && Math.abs(z)<tunnel.half+tunnel.rib)
              min=Math.min(min,tunnel.radius-tunnel.rib-Math.hypot(x,Math.max(0,y-tunnel.base)))
            if(Math.abs(z)>.078)continue
            if(kind==='aro')min=Math.min(min,hoop.radius-.077-Math.hypot(x,y-hoop.y))
            if(kind==='valla')min=Math.min(min,y-hurdle)
          }
        }
      }
      assert.ok(Number.isFinite(min) && min>=-.001,course.dog+' · '+kind+' · '+min)
    }
  }
})

test('Agility · Las cámaras salvan las vallas y los postes del zigzag en vertical y en horizontal',()=>{
  for(const track of tracks){
    const sim=setup(track),race=sim.agility,{course}=race
    const obstacles=course.marks.map(m=>({...m,p:trackPoint(course,m.at)}))
    for(const aspect of [.44,1.8])for(const camera of [0,1,2]){
      race.camera=camera
      for(let s=0;s<course.total;s+=.042){
        race.progress=s
        const [x,y,z]=courseView(sim,aspect).eye
        const height=y-course.y-laneTop
        if(Math.min(course.w-Math.abs(x),course.d-Math.abs(z))<.17)assert.ok(height>1.3)
        for(const {at,p:[a,b],kind,side} of obstacles){
          if(Math.abs(s-at)>7)continue
          if(kind==='aro' && Math.abs(z-b)<.17)
            assert.ok(Math.abs(hoop.radius-Math.hypot(x-a,height-hoop.y))>.17)
          if(kind==='tunel' && Math.abs(z-b)<tunnel.half+.14)
            assert.ok(Math.abs(tunnel.radius-Math.hypot(x-a,height-tunnel.base))>tunnel.rib+.1)
          if(!side)continue
          // Comprobar la línea de visión hasta los dos extremos del
          // cuerpo, también cuando el poste queda detrás del perro.
          const dog=coursePose(course,s)
          for(const d of [-.48,0,.49]){
            const end=offset([dog.x,dog.z],0,d,dog.yaw)
            const q=nearest(a,b,[x,z],end)
            const h=height+(dog.y-course.y-laneTop+.39-height)*q.t
            assert.ok(Math.hypot(q.d,Math.max(0,h-poleHeight))>.19,'Poste en '+at+' · vista '+camera+' · '+s)
          }
        }
      }
    }
  }
})

test('Agility · Dibujar tres cámaras, reflejos y vistas lejanas no altera la carrera ni duplica las mallas',()=>{
  const sim=setup(true),r=sim.agility
  let uploads=0
  const world={city:{courses:[r.course]},renderer:{upload(){return ++uploads}}}
  const out=[]
  drawDogs(world,out,{eye:[120,0,110]})
  assert.equal(uploads,0)
  for(const aspect of [.48,1.8])for(const camera of [0,1,2]){
    r.camera=camera
    for(const mark of r.course.marks){
      r.progress=mark.at
      const before=structuredClone(r)
      const view=courseView(sim,aspect)
      assert.ok([...view.eye,...view.target,view.fov].every(Number.isFinite))
      const render=()=>{
        const items=[]
        drawDogs(world,items,{...view,agility:r,time:sim.time})
        return items
      }
      const items=render(),count=uploads
      assert.equal(items.length,24)
      assert.ok(items.every(o=>o.model.every(Number.isFinite)))
      assert.deepEqual(render(),items)
      assert.equal(uploads,count)
      assert.deepEqual(r,before)
    }
  }
})

test('Agility · Los pasos distinguen la superficie, se interrumpen en el aire y respetan el silencio',()=>{
  const sound=new Sound(),hits=[]
  sound.hit=(...args)=>hits.push(args)
  const surfaces=new Set()
  for(const track of tracks){
    const sim=setup(track),race=sim.agility
    sim.event=(name,surface)=>{
      if(name!=='paw')return
      assert.ok(race.progress>=race.flightEnd)
      assert.ok(race.progress>0)
      surfaces.add(surface)
      sound.effect(name,surface)
    }
    finish(sim,30,true)
  }
  assert.deepEqual(surfaces,new Set(['sand','grass','tunnel','ramp']))
  assert.ok(hits.length>100)
  hits.length=0
  sound.effect('dogWait')
  assert.ok(hits.length>1)
  for(const [enabled,paused] of [[true,true],[false,false]]){
    hits.length=0
    Object.assign(sound,{enabled,paused})
    sound.effect('dogWait')
    sound.effect('paw','ramp')
    assert.deepEqual(hits,[])
  }
})
