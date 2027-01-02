import test from 'node:test'
import assert from 'node:assert/strict'
import { accelerate,finishStep,posture,settleFeet,stride,takeOff } from '../src/marcha.js'
import { promenade, Strollers } from '../src/paseantes.js'
import { Neighbours } from '../src/vecindario.js'
import { angle,basis,cross,diff,dot,offset,len2,distance,mul,mulLocal,point,pose,smooth,TAU,unit } from '../src/math.js'
import { arms } from '../src/saludos.js'
import { buildLook } from '../src/ropa.js'
import { bone,joint } from '../src/transfer.js'
import { flexible } from '../src/limbs.js'
import { alcanceDetalle, People } from '../src/people.js'
import { Renderer } from '../src/render.js'
import { pendienteCaida } from '../src/golpes.js'
import { sculpt } from '../src/rostros.js'
import { M,STRIDE } from '../src/mesh.js'

test('Los ejes y el origen de cada articulación ocupan columnas independientes',()=>{
  const x=new Float32Array([0,0,1]),y=[0,1,0],z=[-1,0,0],p=[3,-4,.5]
  const m=basis(x,y,z,p),otra=basis(x,y,z,p)
  x[2]=0
  p[0]=0
  otra.fill(0)
  assert.deepEqual(m,new Float32Array([0,0,1,0,0,1,0,0,-1,0,0,0,3,-4,.5,1]))
  assert.deepEqual(point(m,[1,2,-3]),[6,-2,1.5])
})

test('Al situar una pieza se puede reutilizar su matriz sin mover las demás',()=>{
  const parent=pose(823,7,1250,.88,-.17,.064),original=parent.slice()
  const pieces=[pose(.25,.414,-.18,.81,.314),bone([1,2,-1],[1,.2,-.8],[1,0,0])]
  for(const local of pieces){
    const reference=new Float32Array(16)
    for(let i=0;i<16;i+=4)for(let j=0;j<4;j++){
      reference[i+j]=parent[j]*local[i]+parent[j+4]*local[i+1]+parent[j+8]*local[i+2]+parent[j+12]*local[i+3]
    }
    const before=local.slice()
    assert.deepEqual(mul(parent,local),reference)
    assert.deepEqual(local,before)
    assert.equal(mulLocal(parent,local),local)
    assert.deepEqual(local,reference)
    assert.deepEqual(parent,original)
  }
  assert.deepEqual(mulLocal(parent,parent),mul(original,original))
})

test('Flexionar una articulación respeta los puntos de entrada y conserva la precisión de cada vector',()=>{
  for(const make of [a=>a,a=>Float32Array.from(a)]){
    const a=make([.45,.6,-.13]),pole=make([1,0,0])
    for(const to of [a,make([.849,-.04,.1]),make([2,.6,-.13])]){
      const saved=[a.slice(),to.slice(),pole.slice()]
      const [knee,end]=joint(a,to,pole,.451,.445)
      assert.equal(knee.constructor,a.constructor)
      assert.equal(end.constructor,a.constructor)
      assert.ok(bone(a,knee,pole).every(Number.isFinite))
      assert.ok(Math.abs(Math.hypot(...diff(knee,a))-.451)<1e-6)
      assert.ok(Math.abs(Math.hypot(...diff(end,knee))-.445)<1e-6)
      assert.deepEqual([a,to,pole],saved)
    }
  }
})

test('Al caer y levantarse, la ropa, los zapatos y las manos apoyan sin hundirse en la calzada',()=>{
  const renderer={
    upload:m=>m.floats.slice(0,m.n*STRIDE/4),
    update:(gpu,m)=>gpu.set(m.floats.subarray(0,gpu.length))
  }
  const people=new People(renderer,true)
  for(const _ of people.build())if(people.rigs[2])break
  for(const [sx,sz] of [[0,0],[.09,-.12]])for(const style of [0,2])for(const sentido of [-1,1])for(const yaw of [-1.6,0,1.1,2.52]){
    for(let i=0;i<=24;i++){
      const sube=Math.max(0,(i-8)/16)
      const ang=Math.PI*.5*(i<=8?i/8:1-smooth(.12,.94,sube))
      const alto=i<8?.27*Math.sin(i*Math.PI/8):0
      const p={...actor(),style,yaw,golpe:{rumbo:0,sentido,ang,alto,sube}}
      const suelo=(x,z)=>p.y+sx*(x-p.x)+sz*(z-p.z)
      pendienteCaida(p,suelo)
      if(!style)p.casco=people.scooters.helmet
      const items=[]
      people.draw(items,p,style,1.2)
      const deEspaldas=sentido*Math.cos(yaw)>=0
      const enCuclillas=deEspaldas && sube>=.36 && sube<=.72
      let bajo=Infinity,pies=0
      for(const {model:m,mesh:v,blend} of items){
        const x=m[1]-sx*m[0]-sz*m[2],y=m[5]-sx*m[4]-sz*m[6],z=m[9]-sx*m[8]-sz*m[10]
        const base=m[13]-suelo(m[12],m[14])
        if(blend){
          assert.ok(Math.max(Math.abs(x),Math.abs(z),Math.abs(base))<.001,'sombra en el plano del suelo')
          continue
        }
        let apoyo=Infinity
        for(let j=0;j<v.length;j+=STRIDE/4)apoyo=Math.min(apoyo,base+x*v[j]+y*v[j+1]+z*v[j+2])
        bajo=Math.min(bajo,apoyo)
        if(enCuclillas && v===people.rigs[style].foot){
          assert.ok(Math.abs(apoyo)<.012,'ambos pies sobre el suelo al recoger las rodillas')
          assert.ok(Math.max(Math.abs(x),Math.abs(z))<.01,'suela plana durante el giro')
          pies++
        }
      }
      if(enCuclillas)assert.equal(pies,2)
      const error=bajo-alto
      assert.ok(error>-.025 && error<.035,[style,sentido,yaw,i,error].join(' '))
      if(i===8 || i===(deEspaldas?11:12)){
        for(const [lado,mesh] of people.rigs[style].hands.open.entries()){
          const mano=items.find(obj=>obj.mesh===mesh).model
          assert.ok(Math.abs(mano[13]-suelo(mano[12],mano[14])-.048)<.023,'altura de la muñeca')
          assert.ok((lado?1:-1)*(mano[1]-sx*mano[0]-sz*mano[2])>.95,'palma hacia la calzada')
        }
      }
    }
  }
})

test('Al caer de espaldas los codos conservan el lado de flexión al acercarse al suelo',()=>{
  const people=new People({upload:()=>({})},true)
  for(const _ of people.build())if(people.rigs[3])break
  const rig=people.rigs[3]
  for(const impulso of [3.8,6.6,10.72]){
    const p={...actor(),style:3,yaw:1.55},previos=[]
    for(let i=0;i<=72;i++){
      const t=i/120,ang=Math.min(Math.PI*.5,(3+.34*impulso)*t)
      p.golpe={ang,alto:Math.max(0,.24*impulso*t-4.905*t*t),rumbo:0,sentido:1,sube:0}
      const items=[]
      people.draw(items,p,3,t)
      const brazos=items.filter(o=>o.mesh===rig.arm || o.mesh===rig.gripArm)
      assert.equal(brazos.length,4)
      for(const [j,{model:m}] of brazos.entries()){
        const antes=previos[j]
        if(antes){
          const a=unit([m[4],m[5],m[6]]),b=unit([antes[4],antes[5],antes[6]])
          assert.ok(dot(a,b)>Math.cos(.58),[impulso,i,j].join(' '))
        }
        previos[j]=m
      }
    }
  }
})

test('El apoyo se conserva en reposo, tiene en cuenta el bordillo y descarta otra planta',()=>{
  const p={...actor(),golpe:{rumbo:0}}
  let consultas=0
  const suelo=(x,z)=>{consultas++;return p.y+(x-p.x)*.1}
  pendienteCaida(p,suelo)
  const plano=p.golpe.plano
  assert.ok(plano)
  for(let i=0;i<60;i++)pendienteCaida(p,suelo)
  assert.equal(consultas,4)
  assert.equal(p.golpe.plano,plano)
  p.z+=.2
  pendienteCaida(p,(x,z)=>p.y+(z>p.z+.4?.14:0))
  assert.ok(Math.abs(p.golpe.resalte-.07)<1e-6)
  assert.ok(Math.abs(Math.tan(p.golpe.pendiente)-.14/1.2)<1e-6)
  p.z+=.2
  pendienteCaida(p,(x,z)=>p.y+(z>p.z+.4?2.91:0))
  assert.equal(p.golpe.plano,null)
})

test('Una postura inclina y gira los ejes locales sin mover el punto de apoyo',()=>{
  for(const [yaw,pitch,roll] of [[0,0,0],[TAU/4,0,-TAU/2],[-.65,.3,.76],[1.9,-1.23,-.33]]){
    const m=pose(15,-3,8,yaw,pitch,roll)
    const giros=mul(mul(pose(15,-3,8,yaw),pose(0,0,0,0,pitch)),pose(0,0,0,0,0,roll))
    assert.ok(m instanceof Float32Array)
    assert.deepEqual(point(m,[0,0,0]),[15,-3,8])
    for(let i=0;i<16;i++)assert.ok(Math.abs(m[i]-giros[i])<2e-7)
  }
})

test('Un parpadeo restaura los labios y al hablar se recupera la apertura de los ojos',()=>{
  const renderer={
    upload:m=>m.floats.slice(0,m.n*STRIDE/4),
    update:(gpu,m)=>gpu.set(m.floats.subarray(0,gpu.length))
  }
  const {basic,animated}=sculpt(renderer,0,0xd4a87c,0x44332b,true)
  const ojos=159*STRIDE/4+1,labio=13*STRIDE/4+1
  const voz=animated(0,1).slice()
  assert.equal(voz[ojos],basic[ojos])
  assert.ok(voz[labio]>basic[labio])
  const parpadeo=animated(1.621)
  assert.ok(parpadeo[ojos]<basic[ojos])
  assert.equal(parpadeo[labio],basic[labio])
  assert.equal(animated(0),basic)
  assert.deepEqual(animated(0,1),voz)
})

const actor=()=>({x:4,y:3,z:-2,vx:0,vy:0,vz:0,speed:0,yaw:0,phase:0,gait:0,jump:0})
const walk={forward:1,right:0},sprint={...walk,run:true},stop={forward:0,right:0}
function advance(p,input=walk,dt=1/120,dir=0,callback=()=>{},floor=3,blocked=false){
  const wish=accelerate(p,input,dir,dt)
  const dx=blocked?0:p.vx*dt,dz=blocked?0:p.vz*dt
  p.x+=dx
  p.z+=dz
  const ground=typeof floor==='function'?floor:null
  finishStep(p,dt,dx,dz,ground?ground(p.x,p.z):floor,wish,dir,false,false,false,false,callback,ground)
  return posture(p,0,ground)
}

test('El impulso se limita también en diagonal y se pierde al chocar',()=>{
  const p=actor()
  advance(p,{...sprint,right:1})
  assert.ok(p.speed<=10.646/120)
  for(let i=0;i<120;i++)advance(p,sprint)
  assert.ok(p.speed>5.87)
  advance(p,sprint,1/120,0,undefined,3,true)
  assert.equal(len2(p.vx,p.vz),0)
  assert.equal(p.speed,0)
  const s=p.phase
  for(let i=0;i<120;i++)advance(p,sprint,1/120,0,undefined,3,true)
  assert.equal(p.phase,s)
  assert.ok(p.gait<.01)
  advance(p,sprint)
  assert.ok(p.speed<.1)
})

test('El salto conserva el impulso, alcanza su altura y amortigua una sola caída',()=>{
  for(const hz of [60,120,240]){
    const p=actor()
    const sounds=[]
    for(let i=0;i<hz;i++)advance(p,sprint,1/hz)
    assert.ok(takeOff(p))
    let max=0,flex=0,low=2
    for(let i=0;i<hz;i++){
      const body=advance(p,{...sprint,forward:-1},1/hz,0,(e,v)=>sounds.push([e,v]),i<hz*.65?3:2.84)
      max=Math.max(max,p.y-3)
      if(i<hz*.7){
        assert.ok(!takeOff(p))
        assert.ok(p.vz<-4.1)
      }
      flex=Math.max(flex,body.land)
      if(body.land>.8)low=Math.min(low,body.height)
    }
    assert.ok(max>.729 && max<.734)
    assert.equal(p.y,2.84)
    assert.equal(p.jump,0)
    assert.equal(p.vy,0)
    assert.ok(flex>.94 && low<.812)
    assert.deepEqual(sounds.map(x=>x[0]),['land'])
    assert.ok(takeOff(p))
  }
})

test('Los apoyos mantienen la posición en el suelo y las rodillas respetan la longitud del hueso',()=>{
  for(const keys of [walk,sprint]){
    const p=actor(),last=[null,null]
    let contacts=0,air=0,flat=0,beats=0
    const lit=()=>beats++
    for(let i=0;i<484;i++){
      const pose=advance(p,keys,1/120,0,lit)
      if(i<120){beats=0;continue}
      if(!pose.feet.some(f=>f.contact))air++
      for(const [k,f] of pose.feet.entries()){
        const foot=[f.x,f.y,f.z]
        const [knee,end]=joint(f.hip,foot,[0,0,-1],.451,.445)
        const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
        assert.ok(d(foot,end)<.002)
        assert.ok(Math.abs(d(f.hip,knee)-.451)<1e-6)
        assert.ok(Math.abs(d(end,knee)-.445)<1e-6)
        if(f.contact && Math.abs(f.pitch)<.0001){
          const point=offset([p.x,p.z],f.x,f.z,p.yaw)
          if(last[k]){
            assert.ok(distance(last[k],point)<.002)
            flat++
          }else contacts++
          last[k]=point
        }else last[k]=null
      }
    }
    assert.ok(contacts>6 && flat>50)
    assert.ok(beats>=7 && beats<=13)
    if(keys.run)assert.ok(air>70)
    else assert.equal(air,0)
  }
})

function brazosDePrueba(){
  const rig={look:buildLook(0,[0,0,0,0,0]),arm:'brazo',gripArm:'manga',
    hands:{loose:['izq','der'],fist:['izq','der']}}
  rig.shoulder=rig.look.shoulder
  return rig
}

function comprobarManoLibre(rig,torso,lado,p,time,b,f,rodilla){
  const j=lado<0?0:1
  const eje=unit(diff(rodilla,f.hip))
  let mano
  arms((mesh,m)=>{if(mesh===rig.hands.loose[j])mano=m},rig,torso,lado,p,time,b,torso)
  // La mano y el puño pasan por fuera de la pernera en ambos sentidos.
  for(const y of [0,-.074]){
    const v=diff(point(mano,[0,y,0]),f.hip)
    const t=Math.max(0,Math.min(.451,dot(eje,v)))
    const radial=diff(v,eje.map(x=>t*x))
    assert.ok(dot(radial,radial)>.116**2,[p.speed,p.phase,lado,y].join(' '))
  }
}

test('La pierna libre no tira de la cadera al extenderse y la mirada acompaña al paso',()=>{
  const rig=brazosDePrueba()
  for(const speed of [1.4,2.08,2.75,3.55,4.14,5.89]){
    const p={...actor(),style:0,speed,gait:1}
    let antes
    for(let i=0;i<=96;i++){
      p.phase=i*TAU/96
      const b=posture(p,1)
      const torso=pose(b.sway,b.height,b.along,b.twist,b.pitch,b.roll)
      const head=mul(torso,pose(0,.613,-.026,b.look,-.748*b.pitch,-.328*b.roll))
      assert.ok(Math.abs(head[8])<.06,'la cabeza mantiene el rumbo al girar los hombros')
      if(i)assert.ok(Math.abs(b.height-antes)<.006,'altura de la cadera entre dos fases consecutivas')
      antes=b.height
      for(const [j,lado] of [-1,1].entries()){
        const f=b.feet[j],tobillo=[f.x,f.y,f.z]
        const d=diff(tobillo,f.hip)
        assert.ok(dot(d,d)<.892**2,'queda flexión en la rodilla')
        const [rodilla]=joint(f.hip,tobillo,[Math.sin(f.yaw)+lado*.094,0,-Math.cos(f.yaw)],.451,.445)
        comprobarManoLibre(rig,torso,lado,p,1,b,f,rodilla)
      }
    }
  }
})

test('El tobillo sale de la huella progresivamente al acelerar, frenar, girar e invertir la marcha',()=>{
  for(const [inicio,fin] of [[walk,sprint],[sprint,walk],[sprint,{...sprint,forward:0,right:1}],[sprint,{...sprint,forward:-1}]]){
    for(let j=0;j<8;j++){
      const p=actor(),last=[null,null]
      p.phase=j*TAU/8
      let salidas=0
      for(let i=-150;i<125;i++){
        const b=advance(p,i<0?inicio:fin)
        if(i< -1)continue
        for(const [k,f] of b.feet.entries()){
          const [x,z]=offset([p.x,p.z],f.x,f.z,p.yaw)
          const pos=[x,p.y+f.y,z]
          if(last[k]?.apoyo && !f.contact){
            assert.ok(Math.hypot(...diff(pos,last[k].pos))<.055,[j,i,k].join(' '))
            salidas++
          }
          last[k]={apoyo:f.contact,pos}
        }
      }
      assert.ok(salidas>=2)
    }
  }
})

test('La zapatilla abandona la huella sin giros bruscos al dar media vuelta',()=>{
  const dt=1/120
  for(const inicio of [{...walk,forward:.16},{...walk,forward:.58},walk,sprint])for(const signo of [-1,1]){
    let maximo=0
    for(let j=0;j<12;j++){
      const p=actor(),anterior=[]
      p.phase=TAU*j/12
      const vuelta={...inicio,forward:-inicio.forward,right:signo*.0001}
      for(let i=-192;i<126;i++){
        const b=advance(p,i<0?inicio:vuelta,dt)
        if(i< -1)continue
        for(const [k,f] of b.feet.entries()){
          const rumbo=p.yaw+f.yaw
          if(i>=0)maximo=Math.max(maximo,Math.abs(angle(rumbo-anterior[k])))
          anterior[k]=rumbo
        }
      }
      assert.ok(Math.cos(p.yaw)<-.99)
    }
    assert.ok(maximo<.245,'giro de una zapatilla en un solo paso de física '+maximo)
  }
})

test('La orientación del pie en reposo varía de forma continua al pasar por el rumbo opuesto',()=>{
  const p=actor()
  settleFeet(p,1/120,p.yaw)
  const reposo=structuredClone(p.stance)
  for(const [k,f] of p.stance.feet.entries()){
    p.yaw=f.yaw+Math.PI-.0001
    const antes=posture(p,0).feet[k]
    p.yaw+=.0002
    const despues=posture(p,0).feet[k]
    assert.ok(Math.abs(angle(despues.yaw-antes.yaw))<.001)
  }
  assert.deepEqual(p.stance,reposo)
})

function pasoEnLlano(p,input,dt,dir=0,first=true){
  const wish=accelerate(p,input,dir,dt)
  const dx=p.vx*dt,dz=p.vz*dt
  p.x+=dx
  p.z+=dz
  finishStep(p,dt,dx,dz,3,wish,dir,first,false,false,false,()=>{})
}

test('Al desplazarse con la vista fija, el paso sigue a la palanca y la cámara conserva el rumbo',()=>{
  const suelo=()=>3
  for(const hz of [120,144])for(const ritmo of [.05,.33,1,2])for(const grados of [-120,-90,-45,45,90,120,180]){
    const p=actor(),dt=1/hz,dir=.317
    const a=grados*Math.PI/180,k=Math.min(1,ritmo)
    const input={forward:k*Math.cos(a),right:k*Math.sin(a),run:ritmo>1}
    const anterior=[]
    let apoyos=0
    for(let i=-2*hz;i<hz;i++){
      pasoEnLlano(p,input,dt,dir)
      if(i<0)continue
      const b=posture(p,0,suelo)
      for(const [j,f] of b.feet.entries()){
        if(!f.contact || Math.abs(f.pitch)>.0001){
          anterior[j]=null
          continue
        }
        const [x,z]=offset([p.x,p.z],f.x,f.z,p.yaw)
        const yaw=p.yaw+f.yaw
        const punta=[x+.196*Math.sin(yaw),z-.196*Math.cos(yaw)]
        if(anterior[j]){
          assert.ok(distance(anterior[j],punta)<.0003,[hz,ritmo,grados,i].join(' '))
          apoyos++
        }else anterior[j]=punta
      }
    }
    assert.ok(apoyos>7)
    assert.equal(p.yaw,dir)
    assert.ok(Math.abs(p.speed-(input.run?5.89:2.08)*k)<.00001)
    const original=structuredClone(p)
    assert.deepEqual(posture(p,1,suelo),posture(p,1,suelo))
    assert.deepEqual(p,original)
  }
})

test('Al parar de lado las rodillas quedan separadas y al cambiar de cámara se vuelve a la marcha frontal',()=>{
  const dt=1/120
  for(const signo of [-1,1])for(const run of [false,true])for(const parar of [true,false]){
    const p=actor(),lado={forward:0,right:signo,run}
    let antes
    for(let i=-192;i<171;i++){
      pasoEnLlano(p,i>=0 && parar?stop:lado,dt,0,i<0||parar)
      if(i< -1)continue
      const b=posture(p,0)
      const rodillas=b.feet.map((f,k)=>{
        const pole=[Math.sin(f.yaw)+(k?1:-1)*.094,0,-Math.cos(f.yaw)]
        return joint(f.hip,[f.x,f.y,f.z],pole,.451,.445)[0]
      })
      assert.ok(Math.hypot(...diff(...rodillas))>.122,'las rodillas no se cruzan')
      const giros=b.feet.map(f=>p.yaw+f.yaw)
      if(antes)for(const [k,g] of giros.entries())assert.ok(Math.abs(angle(g-antes[k]))<.23)
      antes=giros
      if(i===-1){
        assert.equal(p.yaw,0)
        assert.ok(giros.every(g=>Math.sin(g)*signo>.96))
      }
    }
    assert.ok(antes.every(g=>Math.abs(angle(g-p.yaw))<.122))
    if(parar)assert.ok(p.speed<.001)
    else assert.ok(signo*Math.sin(p.yaw)>.99)
  }
})

test('La mano deja sitio al muslo durante la carrera lateral y al frenar',()=>{
  const rig=brazosDePrueba()
  for(const s of [-1,1])for(const run of [false,true]){
    const p=actor(),dt=1/120
    const keys={forward:0,right:s,run}
    for(let i=-240;i<=229;i++){
      pasoEnLlano(p,i<116?keys:stop,dt)
      if(i<0)continue
      const b=posture(p,i*dt),torso=pose(b.sway,b.height,b.along,b.twist,b.pitch,b.roll)
      for(const [k,f] of b.feet.entries()){
        const lado=k?1:-1
        const [rodilla]=joint(f.hip,[f.x,f.y,f.z],[Math.sin(f.yaw)+lado*.094,0,-Math.cos(f.yaw)],.451,.445)
        comprobarManoLibre(rig,torso,lado,p,i*dt,b,f,rodilla)
      }
    }
  }
})

test('Al retroceder en primera persona el brazo acompaña a la pierna contraria',()=>{
  const rig=brazosDePrueba(),dt=1/120
  for(const grados of [-120,120,180])for(const run of [false,true]){
    const a=grados*Math.PI/180,u=Math.sin(a),w=-Math.cos(a)
    const input={forward:-w,right:u,run},p=actor()
    let opuestos=0,muestras=0
    for(let i=-192;i<192;i++){
      pasoEnLlano(p,input,dt)
      if(i<0)continue
      const b=posture(p,i*dt),torso=pose(b.sway,b.height,b.along,b.twist,b.pitch,b.roll)
      let manos=0,pies=0
      for(const [k,f] of b.feet.entries()){
        const lado=k?1:-1
        arms((mesh,model)=>{
          if(mesh!==rig.hands.loose[k])return
          const [x,,z]=point(model,[0,-.074,0])
          manos+=lado*(x*u+z*w)
        },rig,torso,lado,p,i*dt,b,torso)
        pies+=lado*(f.x*u+f.z*w)
      }
      // Hay un pequeño desfase al pasar una mano junto al cuerpo.
      if(Math.abs(pies)>.12 && Math.abs(manos)>.09){
        muestras++
        if(pies*manos<0)opuestos++
      }
    }
    assert.ok(muestras>125 && opuestos>muestras*.86,[grados,run,muestras,opuestos].join(' '))
  }
})

test('La mano interior deja espacio para la rodilla al virar y al aterrizar de lado',()=>{
  const rig=brazosDePrueba(),dt=1/120
  for(const [grados,signo,salta,run] of [[0,1,false,false],[45,1,false,true],[150,-1,false,true],[90,1,true,true]]){
    const a=grados*Math.PI/180
    const teclas=t=>({forward:Math.cos(t),right:Math.sin(t),run})
    const recto=teclas(a),giro=teclas(a+signo*Math.PI/2)
    for(let j=0;j<4;j++){
      const p=actor()
      p.phase=TAU*j/4
      for(let i=-196;i<152;i++){
        if(salta && i===0)assert.ok(takeOff(p))
        pasoEnLlano(p,i<(salta?35:0)?recto:giro,dt,0,grados!==0)
        if(i<0)continue
        const b=posture(p,i*dt),torso=pose(b.sway,b.height,b.along,b.twist,b.pitch,b.roll)
        for(const [k,f] of b.feet.entries()){
          const lado=k?1:-1
          const [rodilla]=joint(f.hip,[f.x,f.y,f.z],[Math.sin(f.yaw)+lado*.094,0,-Math.cos(f.yaw)],.451,.445)
          comprobarManoLibre(rig,torso,lado,p,i*dt,b,f,rodilla)
        }
      }
    }
  }
})

test('La sombra y la costura del pantalón giran con las piernas al saltar de lado',()=>{
  const people=new People({upload:()=>({}),update(){}},true)
  people.build().next()
  const ejes=new Map()
  let muestras=0
  people.rigs[0].trouser=(s,muslo,pierna)=>{
    const anterior=ejes.get(s)
    const alineados=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
    assert.ok(alineados(muslo,pierna)>.8,'la costura continúa en la rodilla')
    if(anterior){
      assert.ok(alineados(anterior[0],muslo)>.97)
      assert.ok(alineados(anterior[1],pierna)>.97)
    }
    ejes.set(s,[muslo,pierna])
    muestras++
    return {}
  }
  for(const s of [-1,1]){
    ejes.clear()
    const p=actor(),dt=1/120
    for(let i=-192;i<126;i++){
      if(i===2)assert.ok(takeOff(p))
      pasoEnLlano(p,{forward:0,right:s,run:true},dt)
      if(i<0)continue
      const items=[]
      people.draw(items,p,0,i*dt,false,false,()=>3)
      const sombra=items.find(a=>a.mesh===people.shadow || a.mesh===people.high)
      assert.ok(sombra.model[2]*s>.98)
    }
  }
  assert.equal(muestras,504)
})

test('Al correr hacia atrás con la cámara en primera persona se apoya la punta y se recoge el talón',()=>{
  const dt=1/120
  for(const a of [Math.PI,Math.PI*.92,-Math.PI*.92]){
    const p=actor(),input={forward:Math.cos(a),right:Math.sin(a),run:true}
    let altura,anterior,puntas=0,talones=0
    for(let i=-192;i<240;i++){
      pasoEnLlano(p,input,dt)
      if(i< -1)continue
      const b=posture(p,0)
      if(i>=0){
        assert.ok(Math.abs(b.height-altura)<.012)
        for(const [k,f] of b.feet.entries()){
          const prev=anterior[k]
          if(f.contact && !prev.contact && f.pitch<0)puntas++
          if(!f.contact && prev.contact && prev.pitch>0)talones++
        }
      }
      altura=b.height
      anterior=b.feet
    }
    assert.ok(puntas>=6 && talones>=6)
    assert.equal(p.yaw,0)
    assert.ok(Math.abs(p.speed-5.89)<1e-6)
  }
})

test('Un toque suave del mando libera la postura de reposo y vuelve a apoyar los dos pies',()=>{
  const p=actor(),suave={...walk,forward:.16}
  for(let i=0;i<60;i++)advance(p,stop)
  assert.ok(p.stance)
  const inicio=p.z
  for(let i=0;i<120;i++)advance(p,suave)
  assert.ok(inicio-p.z>.28 && p.speed<.48)
  assert.equal(p.stance,null)
  let b
  for(let i=0;i<120;i++)b=advance(p,stop)
  assert.ok(p.stance && !p.stance.move)
  assert.ok(b.feet.every(f=>f.contact && !f.clearance))
})

test('Al inclinar poco la palanca se acorta la zancada y la suela apoyada no patina',()=>{
  const dt=1/120
  for(const [v,dir] of [[.08,0],[.105,Math.PI/2],[.25,0],[.33,-.74],[.45,0],[.74,0],[1.14,.36]]){
    const p=actor(),input={...walk,forward:v/2.08}
    for(let i=0;i<60;i++)advance(p,stop)
    for(let i=0;i<240;i++)advance(p,input,dt,dir)
    const fase=p.phase,huellas=[null,null]
    let apoyos=0,muestras=0
    assert.ok(Math.abs(p.speed-v)<.0001)
    assert.ok(Math.abs(p.yaw-dir)<.001)
    for(let i=0;i<480;i++){
      const b=advance(p,input,dt,dir)
      assert.equal(p.stance,null)
      for(const [j,f] of b.feet.entries()){
        if(!f.contact || Math.abs(f.pitch)>.0001){
          huellas[j]=null
          continue
        }
        const pos=offset([p.x,p.z],f.x,f.z,p.yaw)
        if(!huellas[j]){
          huellas[j]=pos
          apoyos++
        }else{
          const [x,z]=huellas[j]
          assert.ok(Math.hypot(pos[0]-x,pos[1]-z)<.001,'apoyo a '+v+' m/s')
          muestras++
        }
      }
    }
    const pasos=(p.phase-fase)/Math.PI
    assert.ok(apoyos>=4 && muestras>120)
    assert.ok(pasos>4 && pasos<8)
    let detenido
    for(let i=0;i<120;i++)detenido=advance(p,stop,dt,dir)
    assert.ok(p.stance && !p.stance.move)
    assert.ok(detenido.feet.every(f=>f.contact && !f.clearance))
  }
})

test('Un paso corto enlaza con la marcha en una rampa sin levantar de golpe el tobillo',()=>{
  for(const pendiente of [-.16,-.06,.06,.16])for(let i=0;i<8;i++){
    const p={...actor(),phase:TAU*i/8}
    const suelo=(x,z)=>3-(z+2)*pendiente
    const lento={...walk,forward:.16},antes=[]
    let cadera
    for(let j=-150;j<125;j++){
      const input=j<0?lento:walk
      const b=advance(p,input,1/120,0,undefined,suelo)
      for(const [lado,f] of b.feet.entries()){
        const y=p.y+f.y
        if(j>=0)assert.ok(Math.abs(y-antes[lado])<.022,'altura del tobillo')
        antes[lado]=y
      }
      const y=p.y+b.height
      if(j>=0)assert.ok(Math.abs(y-cadera)<.011,'altura de la cadera')
      cadera=y
    }
  }
})

test('En un bordillo a paso corto el pie sube antes de cruzar y baja cuando ha pasado el talón',()=>{
  for(const alto of [.16,-.16])for(const v of [.25,.51])for(let i=0;i<8;i++){
    const p={...actor(),x:0,z:.6+1.5*v,y:0,phase:TAU*i/8}
    const input={...walk,forward:v/2.08},suelo=(x,z)=>z<0?alto:0
    const anterior=[]
    let cadera
    for(let n=0;p.z>=-.65 && n<950;n++){
      const b=advance(p,input,1/120,0,undefined,suelo)
      if(p.z>.6)continue
      const y=p.y+b.height
      if(cadera!=null)assert.ok(Math.abs(y-cadera)<.056,'altura de la cadera')
      cadera=y
      for(const [lado,f] of b.feet.entries()){
        const pos=[p.x+f.x,p.y+f.y,p.z+f.z]
        if(anterior[lado])assert.ok(Math.hypot(...diff(pos,anterior[lado]))<.07,'avance del tobillo')
        anterior[lado]=pos
      }
    }
    assert.ok(p.z<-.65 && Math.abs(p.y-alto)<.001)
  }
})

test('Al parar junto al canto el último ajuste del pie conserva la altura entre dibujos',()=>{
  const v=.33,p={...actor(),x:0,y:0,z:.65+1.5*v,phase:TAU*5/12}
  const caminar={...walk,forward:v/2.08},suelo=(x,z)=>z<0?.16:0
  let antes,muestras=0
  for(let n=0;n<490;n++){
    const b=advance(p,p.z>.254?caminar:stop,1/120,0,undefined,suelo)
    const paso=p.stance?.move
    if(paso && paso.f.s===-1){
      if(paso.t>.016){
        assert.ok(Math.abs(b.feet[0].y-antes)<.045,'último apoyo sobre el escalón')
        if(!muestras){
          const estado=structuredClone(p)
          assert.deepEqual(posture(p,0,suelo),b)
          assert.deepEqual(p,estado)
        }
        muestras++
      }
    }
    antes=b.feet[0].y
  }
  assert.ok(muestras>10 && p.stance && !p.stance.move)
  assert.ok(p.z>.20 && p.z<.25)
})

test('La carrera sigue la pendiente y conserva el apoyo al cambiar la rasante',()=>{
  for(const grade of [-.16,.16]){
    const p=actor(),dt=1/120
    const suelo=(x,z)=>3+grade*Math.max(0,Math.min(3,-z-7))
    let anterior,cuesta=0
    for(let i=0;i<300;i++){
      const b=advance(p,sprint,dt,0,undefined,suelo)
      const y=p.y+b.height
      if(i>132 && i<180){
        assert.ok(Math.abs(y-anterior)<.024,'la cadera sigue la rampa')
        if(Math.abs(b.along)>.09){
          assert.equal(Math.sign(b.along),Math.sign(grade))
          cuesta++
        }
      }else if(i>120)assert.ok(Math.abs(y-anterior)<.055,'enlace de la cuesta con el llano')
      anterior=y
    }
    assert.ok(cuesta>15)
    assert.ok(Math.abs(p.motion.pendiente)<.005)
  }
})

test('En una cuesta continua el talón no salta al recibir el peso ni al soltarlo',()=>{
  for(const grado of [-.16,.16]){
    const p=actor(),anterior=[null,null]
    const suelo=(x,z)=>3-(z+2)*grado
    let apoyos=0
    for(let i=0;i<300;i++){
      const b=advance(p,sprint,1/120,0,undefined,suelo)
      for(const [j,f] of b.feet.entries()){
        const pos=[p.x+f.x,p.y+f.y,p.z+f.z],a=anterior[j]
        if(i>135 && a.contact!==f.contact){
          const salto=Math.hypot(...diff(pos,a.pos))
          assert.ok(salto<(f.contact?.015:.045),[grado,i,j,salto].join(' '))
          if(f.contact)apoyos++
        }
        anterior[j]={pos,contact:f.contact}
      }
    }
    assert.ok(apoyos>=4)
  }
})

test('La cadera absorbe el bordillo y repetir el dibujo conserva el paso y la postura',()=>{
  const dt=1/120
  for(const signo of [-1,1])for(const input of [walk,sprint])for(let i=0;i<8;i++){
    const p={...actor(),x:0,z:input.run?8.387:3.825,y:0,phase:TAU*i/8}
    const plano={...p}
    const suelo=(x,z)=>z<0?signo*.16:0
    let altura,cruce=false
    for(let j=0;j<320;j++){
      const b=advance(p,input,dt,0,undefined,suelo)
      advance(plano,input,dt,0,undefined,0)
      if(!cruce && p.z<0){
        cruce=true
        assert.ok(signo*p.motion.escalon<0)
        const guardado=structuredClone(p)
        assert.deepEqual(posture(p,0,suelo),b)
        assert.deepEqual(p,guardado)
      }
      const y=p.y+b.height
      if(altura!=null && Math.abs(p.z)<.83){
        assert.ok(Math.abs(y-altura)<(signo>0?.028:.051),'cambio de altura sobre el canto')
      }
      altura=y
    }
    assert.ok(cruce)
    assert.equal(p.motion.escalon,0)
    assert.equal(p.motion.ground,signo*.16)
    assert.equal(p.z,plano.z)
    assert.equal(p.phase,plano.phase)
    assert.equal(p.speed,plano.speed)
  }
})

test('La huella de llegada permanece fija durante el vuelo del pie en una carrera recta',()=>{
  const speed=5.89
  for(const yaw of [0,.82,-1.23]){
    let inicial
    for(let i=0;i<20;i++){
      const ciclo=.55+i*.01
      const [x,z]=offset([4,-2],0,-2*stride(speed)*(ciclo-.55),yaw)
      const p={...actor(),x,z,yaw,speed,gait:1,phase:TAU*ciclo}
      let destino
      // En esta parte del ciclo sólo el pie derecho se dirige a
      // una huella que está a más de un metro del cuerpo.
      posture(p,0,(u,v)=>{
        if((u-x)*Math.sin(yaw)-(v-z)*Math.cos(yaw)>1)destino=[u,v]
        return p.y
      })
      assert.ok(destino)
      inicial??=destino
      assert.ok(distance(inicial,destino)<1e-8,'el ángulo de la puntera no desplaza la siguiente huella')
    }
  }
})

const perfilSuela=[[-.206,-.071],[-.165,-.086],[-.084,-.087],[.054,-.087],[.079,-.078]]

function recorrerEscalera(n,huella,peldaño,input,fases,limite,holgura){
  for(const sentido of [-1,1]){
    const suelo=(x,z)=>sentido*peldaño*Math.max(0,Math.min(n,Math.ceil(-z/huella)))
    for(let i=0;i<fases;i++){
      const p={...actor(),z:input.run?8.387:3.825,y:0,phase:TAU*i/fases}
      let altura
      for(let j=0;j<680 && p.z> -n*huella-1;j++){
        const b=advance(p,input,1/120,0,undefined,suelo)
        if(p.z>1)continue
        const y=p.y+b.height
        if(altura!=null)assert.ok(Math.abs(y-altura)<limite(sentido),'la cadera sube o baja en varios pasos de física')
        altura=y
        for(const f of b.feet){
          const zapato=pose(p.x+f.x,p.y+f.y,p.z+f.z,f.yaw,f.pitch,f.roll)
          for(const [z,h] of perfilSuela){
            const [u,v,w]=point(zapato,[0,h,z])
            assert.ok(v>=suelo(u,w)-holgura,'la suela salva el peldaño')
          }
        }
      }
      assert.equal(p.motion.ground,sentido*peldaño*n)
    }
  }
}

test('Al pisar escaleras el talón y la puntera salvan el canto y la cadera reparte el desnivel',()=>{
  for(const input of [walk,sprint])recorrerEscalera(4,.34,.158,input,8,s=>s>0?.056:.066,.022)
})

test('La puntera salva dos contrahuellas en los tramos largos de Puerto Sur',()=>{
  recorrerEscalera(17,.314,5.986/34,sprint,12,()=>.078,.01)
})

test('Al aterrizar corriendo en una escalera, el talón libre queda por debajo de la cadera',()=>{
  for(const sentido of [-1,1])for(const signo of [-1,1])for(const avance of [2.77,3.54,3.94,4.23,4.69]){
    const p=actor(),dt=1/120
    const input={...sprint,forward:sentido}
    for(let i=0;i<180;i++)pasoEnLlano(p,input,dt)
    const inicio=p.z-sentido*avance
    const suelo=(x,z)=>3+signo*.166*Math.max(0,Math.min(11,Math.ceil(sentido*(inicio-z)/.32)))
    assert.ok(takeOff(p,suelo))
    let apoyos=0,altura=p.y+posture(p,0,suelo).height
    for(let i=0;i<166;i++){
      const wish=accelerate(p,input,0,dt),dz=p.vz*dt
      p.z+=dz
      finishStep(p,dt,0,dz,suelo(p.x,p.z),wish,0,true,false,false,false,()=>{},suelo)
      const b=posture(p,i*dt,suelo)
      assert.ok(Math.abs(p.y+b.height-altura)<.099)
      altura=p.y+b.height
      if(p.airY!=null)continue
      for(const f of b.feet){
        assert.ok(f.hip[1]-f.y>.15,'el tobillo deja sitio para flexionar la rodilla')
        assert.ok(Math.hypot(f.x-f.hip[0],f.y-f.hip[1],f.z-f.hip[2])>.247)
        if(f.contact)apoyos++
        const zapato=pose(p.x+f.x,p.y+f.y,p.z+f.z,f.yaw,f.pitch,f.roll)
        for(const [z,h] of perfilSuela){
          const [u,v,w]=point(zapato,[0,h,z])
          assert.ok(v>=suelo(u,w)-.01,[sentido,signo,avance,i,'la suela salva el peldaño'].join(' '))
        }
      }
    }
    assert.ok(apoyos>0)
  }
})

test('La rodilla acompaña al pie al saltar a una escalera de frente, de lado y de espaldas',()=>{
  const dt=1/120,alto=.166
  for(const signo of [-1,1])for(const grados of [0,90,120,180])for(const run of [false,true]){
    const a=grados*Math.PI/180,u=Math.sin(a),w=-Math.cos(a),input={forward:-w,right:u,run}
    // El talón deja el canto al andar. Al correr, la puntera llega al segundo peldaño.
    const p=actor(),fase=run?14/17:3/17
    p.phase=TAU*fase
    for(let i=-196;i< -24;i++)pasoEnLlano(p,input,dt,0,grados!==0)
    const inicio=p.x*u+p.z*w+p.speed*(24*dt+.442+.385*fase)
    const suelo=(x,z)=>3+signo*alto*Math.max(0,Math.min(11,Math.ceil((x*u+z*w-inicio)/.32)))
    const anterior=[]
    for(let i=-24;i<=152;i++){
      if(i===0)assert.ok(takeOff(p,suelo))
      const wish=accelerate(p,input,0,dt),dx=p.vx*dt,dz=p.vz*dt
      p.x+=dx
      p.z+=dz
      finishStep(p,dt,dx,dz,suelo(p.x,p.z),wish,0,grados!==0,false,false,false,()=>{},suelo)
      if(i< -1)continue
      const b=posture(p,i*dt,suelo)
      for(const [id,f] of b.feet.entries()){
        const eje=[Math.sin(f.yaw)+(id ? .094 : -.094),0,-Math.cos(f.yaw)]
        const [r,pie]=joint(f.hip,[f.x,f.y,f.z],eje,.451,.445)
        const [x,z]=offset([p.x,p.z],r[0],r[2],p.yaw),y=p.y+r[1]
        if(anterior[id]){
          const [rx,ry,rz]=anterior[id]
          assert.ok(Math.hypot(x-rx,y-ry,z-rz)<alto,'la rodilla no salta un peldaño entero de golpe')
        }
        anterior[id]=[x,y,z]
        assert.ok(f.hip[1]-pie[1]>.15,'queda espacio para plegar la pierna al aterrizar')
        const zapato=pose(...pie,f.yaw,f.pitch,f.roll)
        for(const [d,h] of perfilSuela){
          const [lx,v,lz]=point(zapato,[0,h,d])
          const [wx,wz]=offset([p.x,p.z],lx,lz,p.yaw)
          assert.ok(p.y+v>=suelo(wx,wz)-.01,'la puntera salva el borde también en vuelo')
        }
      }
    }
    assert.equal(p.airY,null)
  }
})

test('Un pie se eleva sobre el peldaño y el otro queda en la cota anterior',()=>{
  const p=actor()
  const b=posture(p,1.43,(x,z)=>3+(x>p.x?.174:0))
  assert.ok(Math.abs(b.feet[0].y-.087)<.001)
  assert.ok(Math.abs(b.feet[1].y-.261)<.001)
  const slope=posture(p,1.43,(x,z)=>3+(p.z-z)*.159)
  assert.ok(slope.feet.every(f=>f.pitch>.15 && f.pitch<.17))
})

test('Talón y puntera apoyan a la vez en una rampa, cuesta arriba y cuesta abajo',()=>{
  const p=actor()
  for(const grade of [-.21,.17]){
    const level=(x,z)=>3+(p.z-z)*grade
    for(const f of posture(p,0,level).feet){
      for(const z of [-.183,.067]){
        const [u,h,v]=point(pose(f.x,f.y,f.z,f.yaw,f.pitch),[0,-.087,z])
        assert.ok(Math.abs(p.y+h-level(p.x+u,p.z+v))<.0001)
      }
    }
  }
})

test('Ambos bordes de la suela apoyan al cruzar la cuesta de lado o en diagonal',()=>{
  const p=actor()
  for(const yaw of [0,.761,1.52,2.18,-.147])for(const pendiente of [-.21,.17]){
    p.yaw=yaw
    const nivel=(x,z)=>3+(x-p.x)*pendiente+(p.z-z)*.084
    let muestras=0
    const {feet}=posture(p,0,(x,z)=>{muestras++;return nivel(x,z)})
    assert.equal(muestras,4)
    for(const f of feet){
      const zapato=pose(f.x,f.y,f.z,f.yaw,f.pitch,f.roll)
      for(const x of [-.043,.043])for(const z of [-.123,.054]){
        const [u,h,v]=point(zapato,[x,-.087,z])
        const [px,pz]=offset([p.x,p.z],u,v,yaw)
        assert.ok(Math.abs(p.y+h-nivel(px,pz))<.0001)
      }
    }
  }
})

test('En una rampa el apoyo lateral sigue al pie también durante el vuelo del paso',()=>{
  const nivel=(x,z)=>3+.17*(x-4)-.094*(z+2)
  for(const keys of [walk,sprint]){
    const p=actor(),ultimo=[0,0]
    const yaw=p.yaw=.59,dt=1/60
    let apoyos=0
    for(let i=0;i<180;i++){
      const {feet}=advance(p,keys,dt,yaw,undefined,nivel)
      for(const [j,f] of feet.entries()){
        if(i)assert.ok(Math.abs(f.roll-ultimo[j])<.01)
        ultimo[j]=f.roll
        if(!f.contact || Math.abs(f.pitch-f.incline)>.0001)continue
        const zapato=pose(f.x,f.y,f.z,f.yaw,f.pitch,f.roll)
        const [u,h,v]=point(zapato,[.043,-.087,-.123])
        const [px,pz]=offset([p.x,p.z],u,v,yaw)
        assert.ok(Math.abs(p.y+h-nivel(px,pz))<.0001)
        apoyos++
      }
    }
    assert.ok(apoyos>30)
  }
})

test('La sombra de contacto y la zapatilla conservan la pendiente del suelo al girar',()=>{
  const people=new People({upload:m=>m,update(){}},true)
  people.build().next()
  const nivel=(x,z)=>3+.18*(x-4)-.073*(z+2),p=actor()
  for(const yaw of [0,.83,1.79,-.56]){
    const items=[]
    p.yaw=yaw
    people.draw(items,p,0,1.2,false,false,nivel)
    const pies=items.filter(o=>o.mesh===people.rigs[0].foot)
    const sombras=items.filter(o=>people.contacts.includes(o.mesh))
    assert.equal(pies.length,2)
    assert.equal(sombras.length,2)
    for(const {model,blend} of [...pies,...sombras])for(const x of [-.04,.04]){
      const [u,h,v]=point(model,[x,blend?0:-.087,-.1])
      assert.ok(Math.abs(h-nivel(u,v))<.0001)
    }
  }
})

test('Un bordillo entre los dos pies no provoca una inclinación lateral',()=>{
  const p=actor()
  for(const h of [.082,.133,.175]){
    const {feet}=posture(p,0,x=>3+(x>p.x?h:0))
    assert.ok(feet.every(f=>!f.roll))
    assert.ok(Math.abs(feet[1].y-feet[0].y-h)<.0001)
  }
})

test('Un giro en parado alterna el pie libre y mantiene el de apoyo en la misma baldosa',()=>{
  const p=actor(),lifted=new Set(),last=[]
  for(let i=0;i<240;i++){
    const yaw=p.yaw
    if(i<120)p.yaw+=.012
    settleFeet(p,1/120,yaw)
    const {feet}=posture(p,i/120)
    assert.ok(feet.some(f=>f.contact))
    for(const [k,f] of feet.entries()){
      if(f.clearance>.032)lifted.add(k)
      const flat=f.contact && Math.abs(f.pitch)<.00001
      const anchor=flat?offset([p.x,p.z],f.x,f.z,p.yaw):null
      if(anchor && last[k])assert.ok(distance(anchor,last[k])<.00001)
      last[k]=anchor
    }
  }
  assert.equal(lifted.size,2)
  assert.ok(posture(p,2).feet.every(f=>f.contact && Math.abs(f.yaw)<.27))
})

test('El salto sale con la rodilla adelantada y vuelve a apoyar ese pie sin congelar el vuelo',()=>{
  for(const sign of [-1,1]){
    const p=actor(),leg=sign>0?1:0
    for(let i=0;i<120;i++)advance(p,sprint)
    p.phase=TAU*(leg?.71:.21)
    assert.ok(takeOff(p))
    const poses=[]
    while(p.airY!=null && poses.length<120)poses.push(advance(p,sprint))
    assert.equal(p.motion.kick,sign)
    assert.ok(poses.every(b=>b.feet[leg].z<b.feet[1-leg].z))
    assert.ok(poses.at(-1).feet[leg].contact)
    assert.ok(poses[44].feet[leg].y>poses[26].feet[leg].y+.012)
    assert.ok(poses[44].feet[leg].pitch<poses[61].feet[leg].pitch-.07)
    for(const b of poses.slice(0,-1))assert.ok(b.feet.every(f=>!f.contact))
  }
})

test('Al saltar después de frenar se suelta la huella sin recolocar los dos pies de golpe',()=>{
  const suelo=()=>3
  for(const hz of [120,144])for(const grados of [0,90,120,180])for(const run of [false,true]){
    const a=grados*Math.PI/180,dt=1/hz
    const keys={forward:Math.cos(a),right:Math.sin(a),run}
    for(const pausa of [.134,.191,.27,.39,.51,.64]){
      const p=actor()
      p.phase=TAU*pausa
      for(let i=0;i<hz;i++)pasoEnLlano(p,keys,dt)
      for(let i=0;i<Math.round(pausa*hz);i++)pasoEnLlano(p,stop,dt)
      let antes=posture(p,0,suelo)
      assert.ok(takeOff(p))
      for(let i=0;i<hz*.19;i++){
        pasoEnLlano(p,stop,dt)
        const b=posture(p,i*dt,suelo)
        for(const [k,f] of b.feet.entries()){
          const prev=antes.feet[k]
          assert.ok(!f.contact)
          const d=Math.hypot(f.x-prev.x,f.y-prev.y,f.z-prev.z)
          assert.ok(d<8.5*dt,[hz,grados,run,pausa,i,k,d].join(' '))
        }
        antes=b
      }
      assert.ok(!p.stance)
    }
  }
})

test('Un segundo salto conserva la flexión del aterrizaje al despegar',()=>{
  for(const hz of [60,120,240])for(const teclas of [stop,walk,sprint]){
    const p=actor(),dt=1/hz
    const sonido=[]
    const paso=()=>advance(p,teclas,dt,0,e=>{if(e==='land')sonido.push(e)})
    for(let i=0;i<hz;i++)paso()
    assert.ok(takeOff(p))
    for(let i=0;i<Math.round(.85*hz);i++)paso()
    const antes=posture(p,0)
    assert.ok(antes.land>.8)
    assert.ok(takeOff(p))
    const b=paso()
    assert.ok(b.land>.76 && b.land<=antes.land)
    assert.ok(Math.abs(b.height-antes.height)<2.1*dt)
    assert.ok(b.feet.every(f=>!f.contact))
    for(let i=0;i<Math.round(.17*hz);i++)paso()
    assert.equal(posture(p,0).land,0)
    for(let i=0;i<hz;i++)paso()
    assert.deepEqual(sonido,['land','land'])
    assert.equal(p.y,3)
  }
})

test('Al bajar de un saliente la gravedad actúa sin impulso de salto',()=>{
  const p=actor()
  let low=3
  for(let i=0;i<60;i++){
    const b=advance(p,stop,1/120,0,undefined,2.53)
    assert.equal(b.tuck,0)
    assert.ok(p.y<=low)
    low=p.y
  }
  assert.equal(low,2.53)
  assert.equal(p.airY,null)
})

test('Al perder pie se suelta la cota anterior sin hundir el talón que queda sobre el borde',()=>{
  for(const hz of [120,165])for(const ritmo of [.16,1,2])for(const sentido of [-1,1]){
    const dt=1/hz,input={forward:sentido*Math.min(1,ritmo),right:0,run:ritmo>1}
    for(const fase of [.02,.29,.62,.85]){
      const p=actor()
      p.phase=TAU*fase
      for(let i=0;i<hz*1.5;i++)pasoEnLlano(p,input,dt)
      const borde=p.z-sentido*(24*p.speed*dt+.00001)
      const suelo=(x,z)=>sentido*(borde-z)>0?2.52:3
      let anterior,caidas=0
      const sonido=e=>{if(e==='land')caidas++}
      for(let i=-24;i<hz*.67;i++){
        const wish=accelerate(p,input,0,dt),dz=p.vz*dt
        p.z+=dz
        finishStep(p,dt,0,dz,suelo(p.x,p.z),wish,0,true,false,false,false,sonido,suelo)
        const b=posture(p,i*dt,suelo)
        if(i===0){
          assert.ok(p.airY!=null && p.vy<0)
          assert.ok(Math.abs(p.y+b.height-3-anterior.height)<.005)
          assert.deepEqual(posture(p,i*dt,suelo),b)
        }
        if(i>=0)for(const [id,f] of b.feet.entries()){
          if(p.airY!=null)assert.ok(!f.contact)
          if(i===0){
            const q=anterior.feet[id]
            assert.ok(Math.hypot(f.x-q.x,f.y-q.y,f.z-q.z)<.01)
          }
          const zapato=pose(p.x+f.x,p.y+f.y,p.z+f.z,f.yaw,f.pitch,f.roll)
          for(const [z,h] of perfilSuela){
            const [u,v,w]=point(zapato,[0,h,z])
            assert.ok(v>=suelo(u,w)-.01,[hz,ritmo,sentido,fase,i,id,v].join(' '))
          }
        }
        anterior=b
      }
      assert.equal(caidas,1)
      assert.equal(p.airY,null)
      assert.equal(p.y,2.52)
    }
  }
})

test('La sombra de cada pie conserva el punto de apoyo al despegar y al volver al suelo',()=>{
  const p=actor(),suelo=()=>3,dt=1/120
  for(let i=0;i<80;i++)advance(p,walk,dt,0,undefined,suelo)
  const inicio=posture(p,0,suelo)
  assert.ok(takeOff(p,suelo))
  const salida=posture(p,0,suelo)
  for(const [id,f] of salida.feet.entries()){
    const q=inicio.feet[id]
    assert.ok(Math.hypot(f.x-q.x,f.y-q.y,f.z-q.z)<.00001)
    assert.ok(!f.contact)
  }
  let cerca=0
  for(let i=0;i<120;i++){
    const b=advance(p,walk,dt,0,undefined,suelo)
    if(p.jump>0 && p.jump<.16)for(const f of b.feet){
      assert.ok(Math.abs(p.y+f.floor+f.shadowLift-3)<.00001)
      assert.ok(f.clearance>=0 && Number.isFinite(f.clearance))
      cerca++
    }
  }
  assert.ok(cerca>=16)
})

test('La articulación conserva el largo de los huesos incluso si el objetivo y el polo coinciden',()=>{
  const a=[1,2,-1]
  for(const target of [a,[1,2,-3],[2,2,-1]]){
    const [knee,end]=joint(a,target,[0,0,-1],.451,.445)
    const d=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]))
    assert.ok(Math.abs(d(a,knee)-.451)<1e-6)
    assert.ok(Math.abs(d(knee,end)-.445)<1e-6)
  }
  const b=bone(a,[3,2,-1],[1,0,0])
  for(const j of [0,4,8])assert.equal(Math.hypot(...b.slice(j,j+3)),1)
  // Los vectores de trabajo no salen de cada llamada: un resultado no
  // cambia al resolver después otra articulación u otro hueso.
  const primero=joint(a,[1.3,1.4,-1.2],[0,0,-1],.451,.445),copia=structuredClone(primero),hueso=b.slice()
  const segundo=joint([0,1,0],[.2,.3,.4],[1,0,0],.29,.261)
  bone(segundo[0],segundo[1],[0,0,1])
  assert.deepEqual(primero,copia)
  assert.deepEqual(b,hueso)
  assert.ok(primero[0]!==segundo[0] && primero[1]!==segundo[1])
  // Con puntos con tipo se conserva el redondeo de su formato.
  const f=new Float32Array([1.1,2.2,-1.3]),g=[1.3,1.4,-1.2]
  assert.equal(bone(f,g,[1,0,0])[5],Math.fround(Math.fround(f[1]-g[1])/(Math.hypot(Math.fround(f[0]-g[0]),Math.fround(f[1]-g[1]),Math.fround(f[2]-g[2]))||1)))
})

test('La tela mantiene el volumen al flexionarse y cada lado reutiliza su propio búfer',()=>{
  let updates=0
  const renderer={
    upload:m=>m.data().vertices.slice(),
    updateVertices(g,m){g.set(m.data().vertices);updates++}
  }
  const garment=flexible(renderer,m=>{
    for(const y of [0,-.3,-.56])m.vertex([0,y,.051],[0,0,1],0x445576,M.denim,.14,.53)
  },.3,.09)
  const upper=pose(12,2,-5,.56),rest=pose(12,1.7,-5,.56)
  const left=garment(-1,upper,rest),right=garment(1,upper,rest)
  const v=new Float32Array(left.buffer),norm=new Int8Array(left.buffer)
  const initial=left.slice()
  for(const a of [-2.57,-1.34,.28,2.104,Math.PI]){
    const lower=pose(12,1.7,-5,.56,a)
    assert.equal(garment(-1,upper,lower),left)
    assert.equal(garment(-1,upper,lower),left)
    assert.ok(Math.abs(Math.hypot(v[8]+.3,v[9])-.051)<1e-6)
    const tip=point(upper,v.slice(14,17)),end=point(lower,[0,-.26,.051])
    assert.ok(Math.hypot(...tip.map((x,i)=>x-end[i]))<1e-6)
    const scaled=m=>m.map((v,i)=>i<12?v*.598:v)
    assert.equal(garment(-1,scaled(upper),scaled(lower)),left)
    for(let i=0;i<3;i++){
      const j=i*STRIDE
      assert.deepEqual(left.slice(j+15,j+STRIDE),initial.slice(j+15,j+STRIDE))
      assert.ok(Math.abs(Math.hypot(...norm.slice(j+12,j+15))-127)<1)
    }
    assert.deepEqual(initial,right)
  }
  assert.equal(updates,5)
})

test('Los vértices con el mismo peso conservan costuras, normales y orden al mover la ropa',()=>{
  const renderer={
    upload:m=>m.data().vertices.slice(),
    updateVertices(g,m){g.set(m.data().vertices)}
  }
  const alturas=[-.52,0,-.31,-.42,-.31,-.58,0,-.31,-.42]
  const crear=ids=>flexible(renderer,m=>{
    for(const i of ids)m.vertex([.012*i,alturas[i],.054],[0,0,i%2?1:-1],0x772233+i,M.denim,i*.1,.6)
  },.36,.1)
  const indices=alturas.map((_,i)=>i),prenda=crear(indices)
  const sueltos=indices.map(i=>crear([i]))
  for(const a of [-2.397,-1.052,-.391,.02,.635,1.128,2.51]){
    const giro=pose(0,-.36,0,0,a),tejido=prenda(1,pose(0,0,0),giro)
    const normales=new Int8Array(tejido.buffer)
    for(const i of indices){
      const muestra=sueltos[i](1,pose(0,0,0),giro)
      assert.deepEqual(tejido.subarray(i*STRIDE,(i+1)*STRIDE),muestra)
      if(alturas[i]<-.46){
        const z=i%2?127:-127
        assert.equal(normales[i*STRIDE+13],Math.round(giro[9]*z)||0)
        assert.equal(normales[i*STRIDE+14],Math.round(giro[10]*z)||0)
      }
    }
  }
})

test('El vecino del Zapillo mira la esfera y la toca dos veces sin atravesarla',()=>{
  const people=new People({upload:m=>m,update(){}},true)
  for(const _ of people.build())if(people.rigs[11])break
  const rig=people.rigs[11],mano=rig.hands.point[1]
  const p={...actor(),style:11,yaw:.71,gesture:1}
  function separacion(t){
    const items=[]
    p.elapsed=t
    people.draw(items,p,11,t)
    const matriz=mesh=>items.find(o=>o.mesh===mesh).model
    const reloj=matriz(rig.hands.wrist),dedo=matriz(mano),cara=matriz(rig.head.animated(t))
    const centro=point(reloj,[0,.013,.046]),normal=reloj.slice(8,11)
    const mirada=unit(diff(centro,point(cara,[0,.077,-.081])))
    assert.ok(dot(normal,mirada)<-.94)
    assert.ok(dot(cara.slice(8,11),mirada)<-.94)
    let d=Infinity
    for(let i=0;i<mano.n;i++){
      const v=diff(point(dedo,mano.floats.subarray(7*i,7*i+3)),centro)
      if(Math.hypot(...cross(normal,v))<.019)d=Math.min(d,dot(normal,v))
    }
    return d
  }
  for(const t of [.794,1.31]){
    const toque=separacion(t)
    assert.ok(toque>=0 && toque<.004)
  }
  for(const t of [.535,1.05,1.57])assert.ok(separacion(t)>.026)
})

test('Los vecinos lejanos usan el modelo ligero y solo lanzan sombra dentro del mapa',()=>{
  // Altura en píxeles de una figura de 1,75 m con la vista a pie.
  const px=(alto,d)=>alto*1.75/(2*d*Math.tan(1.025/2))
  assert.ok(Math.abs(px(720,alcanceDetalle(720,1.025))-24)<1e-9)
  assert.ok(px(720,93)<13 && px(627,93)<11)
  assert.ok(alcanceDetalle(720,1.025)>46 && alcanceDetalle(720,1.025)<47)
  assert.ok(alcanceDetalle(627,1.025)>40 && alcanceDetalle(627,1.025)<41)

  const renderer={upload:m=>m,update(){},gl:{},quality:0,width:1280,height:720}
  const people=new People(renderer,true)
  for(const _ of people.build())if(people.rigs[11])break
  const rig=people.rigs[11]
  const vecino=d=>({...actor(),x:0,y:0,z:-d,style:11,speech:0,gesture:0,glance:0,nod:0})
  const cast=[20,60,90,120].map(vecino)
  const sim={time:2,hour:8,city:{},car:{},neighbours:{cast},walker:{...actor(),x:0,y:0,z:-4},groundY:()=>0}
  const camera={hour:8,eye:[0,1.7,0],target:[0,1.2,-4],fov:1.025,yaw:0}
  const escena=(calidad=0)=>{
    renderer.quality=calidad
    people.sombra=Renderer.prototype.shadowArea.call(renderer,camera,sim.hour)
    const items=[]
    people.drawPlayer(items,sim,camera)
    const cuenta=a=>{
      const cerca=o=>!o.blend && Math.hypot(o.model[12]-a.x,o.model[14]-a.z)<2
      return {piezas:items.filter(cerca).length,lanzan:items.filter(o=>cerca(o) && o.cast).length,
        detalle:items.some(o=>cerca(o) && o.mesh===rig.chest)}
    }
    return [...cast.map(cuenta),cuenta(sim.walker)]
  }
  const [a,b,c,d,jugador]=escena()
  // El de 120 m queda fuera del alcance de dibujo de los vecinos.
  assert.deepEqual([a,b,c,d].map(v=>v.piezas>0),[true,true,true,false])
  assert.deepEqual([a,b,c].map(v=>v.detalle),[true,false,false])
  assert.ok(jugador.piezas>=10 && jugador.lanzan===jugador.piezas)
  // En Fluido el mapa mide 50 m de medio lado y se centra 21,5 m por
  // delante del objetivo. Con el sol de las ocho, casi de través, el de
  // 90 m queda fuera del prisma y no puede dejar sombra en él.
  assert.equal(a.lanzan,a.piezas)
  assert.equal(b.lanzan,b.piezas)
  assert.equal(c.lanzan,0)
  // El modelo ligero separa muslo y pierna en piezas rígidas en lugar
  // de una pernera flexible que se recalcula: dos piezas más por figura.
  assert.equal(a.piezas,12)
  assert.ok(b.piezas===14 && c.piezas===14)
  // El mapa de 68 m de medio lado sí alcanza los 90 m.
  assert.equal(escena(2)[2].lanzan,c.piezas)
  // Sin datos del mapa de sombras, como en el motor por software, lanzan todas.
  people.sombra=null
  const items=[]
  people.draw(items,cast[2],11,2)
  assert.ok(items.filter(o=>!o.blend).every(o=>o.cast))

  // El cambio de modelo tiene histéresis: vuelve al detalle un 10 % más cerca.
  const r=alcanceDetalle(720,1.025),paseante=vecino(r-1)
  sim.neighbours.cast=[paseante]
  const detallado=()=>{
    const items=[]
    people.drawPlayer(items,sim,camera)
    return items.some(o=>o.mesh===rig.chest && Math.abs(o.model[14]-paseante.z)<2)
  }
  assert.ok(detallado())
  paseante.z=-(r+1)
  assert.ok(!detallado())
  paseante.z=-(r-1)
  assert.ok(!detallado())
  paseante.z=-(.9*r-1)
  assert.ok(detallado())
  paseante.z=-(r-1)
  assert.ok(detallado())
})

test('El saludo y la respuesta a pie orientan la palma sin invertirla entre fotogramas',()=>{
  const manos=['izquierda','derecha'],neutro=pose(0,0,0)
  const manosRig={loose:manos,open:manos,point:manos,fist:manos}
  const cuerpo=posture(actor(),0)
  for(const [style,duracion] of [[0,1.444],[10,1.042],[11,2.667],[12,2.772],[13,1.421]]){
    const look=buildLook(style,[0,0,0,0,0])
    const rig={look,shoulder:look.shoulder,hands:manosRig,arm:'brazo',gripArm:'manga'}
    const anterior=[]
    for(let i=0;i<405;i++){
      const t=i/120
      cuerpo.gait=style?0:1
      cuerpo.phase=t*TAU
      const gesture=style?smooth(.011,.384,t)*(1-smooth(.84,1.195,t/Math.max(2.184,duracion))):
        smooth(.063,.418,t)*(1-smooth(.911,1.444,t))
      const p={style,entry:!!style,gesture,elapsed:t}
      for(const [j,lado] of [-1,1].entries()){
        let palma
        arms((mesh,m)=>{if(mesh===manos[j])palma=m},rig,neutro,lado,p,t,cuerpo,neutro)
        const previa=anterior[j]
        if(previa){
          // La traza de la rotación relativa es 1 + 2 cos(ángulo).
          let suma=0
          for(const d of [0,4,8])for(let k=d;k<d+3;k++)suma+=previa[k]*palma[k]
          assert.ok(suma>1+2*Math.cos(.48),`Estilo ${style}, mano ${lado}, instante ${t}`)
        }
        anterior[j]=palma
      }
    }
  }
})

test('Se evita el saludo a través de una fachada aun a poca distancia',()=>{
  let closed=true
  const p=actor()
  const sim={city:{map:{source:'outside'},buildingAt:()=>closed,objectAt:()=>null},
    time:1,view:0,player:p,walker:p,camera:{yaw:0},event(){}}
  const f=new Neighbours(sim)
  f.cast=[{...actor(),rest:0,turn:0,glance:0,nod:0,z:p.z-2,
    entry:{line:'Buenos días',duration:1.04}}]
  f.update(sim,.05)
  assert.equal(f.near,null)
  assert.equal(f.contact,null)
  assert.equal(f.message,null)
  closed=false
  f.update(sim,.05)
  assert.equal(f.message.who,f.cast[0])
  closed=true
  f.update(sim,.05)
  assert.equal(f.message,null)
})

test('Quien da la vuelta en el paseo deja pasar aunque el jugador cambie de lado en la curva',()=>{
  for(const sign of [-1,1]){
    const city={}
    promenade(city,0,0,0,0,12,1,[[12+Math.PI/2,1,1.3]])
    const group=new Strollers(city)
    group.reset({x:0,z:0})
    const [p]=group.list
    const [x,z]=offset([p.x,p.z],sign*.54,-.17,p.yaw)
    const [u,v]=offset([p.x,p.z],sign*.99,0,p.yaw)
    Object.assign(p,{x:u,z:v,speed:0,shift:sign*.99,yieldSide:sign})
    assert.ok(group.hit(x,z,.238))
    for(let i=0;i<24;i++)group.step(1/60,{x,z})
    assert.ok(!group.hit(x,z,.238))
    assert.ok(sign*p.shift>1)
    for(let i=0;i<240;i++)group.step(1/60,{x:40,z:40})
    assert.equal(p.shift,0)
    assert.ok(p.speed>1)
  }
})
