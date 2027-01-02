import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarGolpes,caidaPose,derribar,impulso,inercia,jinete,puntoContacto } from '../src/golpes.js'
import { canSpawn,chassis,contact,entersPlayer,movement,standing,strollerParts } from '../src/contactos.js'
import { bodySpec,coupe,trafficSpec } from '../src/body-spec.js'
import { moveBus } from '../src/bus-control.js'
import { bikeStep,newBike } from '../src/bicicleta.js'
import { newScooter,scooterStep } from '../src/scooter.js'
import { driveCar } from '../src/driving.js'
import { fitChassis } from '../src/chassis.js'
import { newDriver } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { Neighbours } from '../src/vecindario.js'
import { promenade,sidewalkPose,Strollers } from '../src/paseantes.js'
import { point } from '../src/math.js'
import { STRIDE } from '../src/mesh.js'
import { People } from '../src/people.js'
import { SURFACE } from '../src/terrain.js'

const flat=()=>0
const cerca=(a,b,tol,msg='')=>assert.ok(Math.abs(a-b)<tol,msg+' '+a+' frente a '+b)

// Explanada con una avenida recta hacia el norte.
function escena({speed=0,muro=null}={}){
  const e={a:[0,400],b:[0,-400],dx:0,dz:-1,len:800,yaw:0,id:1,
    road:{width:9,major:true,name:'Avenida',hw:'primary'},from:{edges:[]},to:{edges:[]}}
  e.from.edges.push(e);e.to.edges.push(e)
  const city={land:{base:flat,height:flat,type:()=>SURFACE.town},
    net:{surface:()=>({delta:-2}),grid:{cell:()=>[e],near:()=>[]},nearest:()=>({e,d:0,t:.5})},
    collision:(x,z,r)=>muro!=null && z-r<=muro?'wall':null,
    buildingAt:()=>muro==null?null:{points:[[-200,muro],[200,muro],[200,muro-9],[-200,muro-9]]},
    stepAt:()=>null,obstacles:{cell:()=>[]}}
  const traffic=new Traffic(city),car=newDriver(),events=[]
  car.speed=speed
  const sim={city,car,traffic,time:0,distanceDriven:0,impact:0,lastNotice:0,events,
    event:(...a)=>events.push(a),announce(){}}
  const tick=(s,forward=0,extra={},hz=120)=>{
    for(let i=0;i<Math.round(s*hz);i++){
      driveCar(sim,1/hz,{forward,right:0,...extra})
      avanzarGolpes(traffic,1/hz,car,car)
      sim.impact=Math.max(0,sim.impact-1.95/hz)
      sim.time+=1/hz
    }
  }
  const coche=(x,z,yaw=0,extra={})=>{
    const a={id:traffic.cars.length,x,z,yaw,speed:0,style:1,side:1,e,reverse:false,dist:400-z,base:8,stuck:0,gait:1,phase:0,age:0,...extra}
    traffic.cars.push(a)
    return a
  }
  const persona=(x,z)=>{
    const a={id:0,x,z,y:0,yaw:1.57,speed:1,style:2,side:1,e,reverse:false,dist:400-z,base:1.2,stuck:0,gait:1,phase:0,age:0}
    traffic.peds.push(a)
    return a
  }
  return {sim,car,traffic,tick,coche,persona,events,e}
}

test('El impulso conserva la cantidad de movimiento y el giro, y nunca crea energía',()=>{
  const b=bodySpec(1),v=bodySpec(7)
  for(const [px,pz,nx,nz] of [[0,0,0,1],[.8,0,0,1],[-.6,.2,.6,.8],[.3,-.1,-.8,.6]]){
    const a={x:0,z:2.2,vx:1.3,vz:-14,w:.2,...inercia(b)},q={x:.7,z:-2.3,vx:0,vz:-3,w:0,...inercia(v)}
    const total=()=>{
      const [m,n]=[1/a.im,1/q.im]
      return {x:m*a.vx+n*q.vx,z:m*a.vz+n*q.vz,
        l:a.w/a.ii+q.w/q.ii+m*(a.x*a.vz-a.z*a.vx)+n*(q.x*q.vz-q.z*q.vx),
        e:m*(a.vx**2+a.vz**2)+n*(q.vx**2+q.vz**2)+a.w**2/a.ii+q.w**2/q.ii}
    }
    const antes=total()
    assert.ok(impulso(a,q,nx,nz,px,pz)>0)
    const luego=total()
    for(const k of ['x','z','l'])cerca(luego[k],antes[k],1e-6*Math.abs(antes[k])+1e-6,k)
    assert.ok(luego.e<antes.e)
    assert.equal(impulso(a,q,nx,nz,px,pz),0,'tras separarse no se repite')
  }
})

test('El punto de contacto queda en el centro del tramo que se toca',()=>{
  const a=chassis({x:0,z:0,yaw:0},coupe),q=chassis({x:1.1,z:-4.5,yaw:0},trafficSpec({style:1}))
  const [x,z]=puntoContacto(a,q)
  assert.ok(x>.4 && x<.7,x)
  cerca(z,-2.3,.1)
})

test('Por alcance se empuja al coche de delante, que desliza, enciende la emergencia y para',()=>{
  const s=escena({speed:14}),a=s.coche(0,-9)
  s.tick(.6)
  assert.ok(a.golpe && a.hazards)
  assert.ok(s.car.speed>2 && s.car.speed<10,s.car.speed)
  assert.equal(s.events.filter(e=>e[0]==='bump').length,1)
  s.tick(2,0,{brake:true})
  assert.ok(a.z< -12,a.z)
  assert.equal(contact(chassis(s.car),chassis(a,trafficSpec(a))),null)
  cerca(a.yaw,0,.03)
  s.tick(5,0,{brake:true})
  assert.equal(a.golpe,null)
  assert.ok(a.rejoin)
  cerca(a.dist,400-a.z,.01)
  assert.equal(s.traffic.golpes.length,0)
})

test('Un golpe en la esquina hace girar a los dos coches en sentido coherente',()=>{
  const izquierda=escena({speed:16}),derecha=escena({speed:16})
  const a=izquierda.coche(1.2,-9),b=derecha.coche(-1.2,-9)
  izquierda.tick(1.2);derecha.tick(1.2)
  assert.ok(Math.abs(a.yaw)>.1,a.yaw)
  cerca(a.yaw,-b.yaw,.02)
  cerca(izquierda.car.yaw,-derecha.car.yaw,.02)
  assert.ok(Math.abs(izquierda.car.yaw)>.03)
})

test('Una furgoneta se desplaza menos que un urbano con el mismo golpe',()=>{
  const recorrido=style=>{
    const s=escena({speed:12}),a=s.coche(0,-9,0,{style})
    s.tick(3,0,{brake:true})
    return -9-a.z
  }
  const urbano=[...Array(12).keys()].sort((a,b)=>trafficSpec({style:a}).length*trafficSpec({style:a}).y-trafficSpec({style:b}).length*trafficSpec({style:b}).y)
  assert.ok(recorrido(urbano.at(-1))<recorrido(urbano[0])*.92)
})

test('El golpe se transmite en cadena y se detiene ante una fachada',()=>{
  const s=escena({speed:20,muro:-24}),a=s.coche(0,-9),b=s.coche(0,-15.2)
  s.tick(5,0,{brake:true})
  assert.ok(b.z< -15.3,b.z)
  assert.ok(b.z-2.1>-24)
  assert.equal(contact(chassis(a,trafficSpec(a)),chassis(b,trafficSpec(b))),null)
})

test('Los autobuses, los contactos lentos y la calle sin tráfico conservan la parada en seco',()=>{
  const bus=escena({speed:14}),a=bus.coche(0,-12,0,{bus:true,line:3})
  bus.tick(1)
  assert.ok(!a.golpe && a.z===-12)
  const lento=escena({speed:2.1}),q=lento.coche(0,-5)
  lento.tick(1.2)
  assert.ok(!q.golpe && q.z===-5)
})

test('Una persona atropellada cae a un lado, se levanta y retoma la acera',()=>{
  for(const speed of [5,12,24]){
    const s=escena({speed}),p=s.persona(.3,-3.2)
    s.tick(.8,0,{brake:true})
    assert.ok(p.golpe,speed)
    assert.ok(p.x>.8,'aparta el cuerpo de las ruedas '+p.x)
    s.tick(1.4,0,{brake:true})
    cerca(p.golpe.ang,Math.PI/2,.01)
    assert.equal(p.golpe.alto,0)
    assert.equal(contact(chassis(s.car),standing(p)),null)
    s.tick(8,0,{brake:true})
    assert.equal(p.golpe,null)
    assert.equal(s.traffic.golpes.length,0)
    for(const v of [p.x,p.z,p.yaw,p.dist])assert.ok(Number.isFinite(v))
  }
})

test('Un solo impacto, aun acelerando, provoca una caída más larga cuanto mayor es el impulso',()=>{
  let anterior=0,altura=0
  for(const speed of [3,6,10,16,24,36]){
    const s=escena({speed}),p=s.persona(0,-2.62)
    const inicio=p.z
    let alto=0,suelo=0
    for(let i=0;i<120*8;i++){
      s.tick(1/120,i<120?1:0,{brake:i>=120})
      if(!p.golpe)continue
      const cruce=contact(chassis(s.car),standing(p))
      assert.ok(!cruce || cruce.gap>-.01,'solapamiento al caer a '+speed+' m/s')
      alto=Math.max(alto,p.golpe.alto)
      if(!p.golpe.alto && p.golpe.ang>1.55 && !p.golpe.sube)suelo++
    }
    const avance=inicio-p.z
    assert.equal(s.events.filter(([tipo])=>tipo==='bump').length,1,'contacto a '+speed)
    assert.ok(avance>anterior+.25 && avance<18,'avance a '+speed+' m/s = '+avance)
    assert.ok(alto>altura && alto<.7,'altura a '+speed+' m/s = '+alto)
    assert.ok(suelo>=60,'tiempo en el suelo '+suelo)
    assert.equal(p.golpe,null)
    anterior=avance
    altura=alto
  }
})

test('Al girar, la esquina delantera puede derribar a alguien aunque la trayectoria recta esté libre',()=>{
  const s=escena({speed:12}),p=s.persona(1.26,-1.98)
  fitChassis(s.car,s.sim.city).yawRate=2.1
  s.car.steer=.21
  s.tick(1/120,0,{right:1})
  assert.ok(p.golpe && p.golpe.vx>0)
  assert.ok(Math.abs(p.golpe.vz)<p.golpe.vx,'domina el empuje lateral')
  s.tick(1,0,{brake:true})
  assert.ok(p.x>1.55 && p.golpe.ang>1.5)
})

test('El roce del paragolpes desplaza menos que la parte central y la marcha atrás invierte la caída',()=>{
  const medir=(speed,x)=>{
    const s=escena({speed}),p=s.persona(x,-2.63*Math.sign(speed))
    const z=p.z
    s.tick(2,0,{brake:true})
    assert.ok(p.golpe)
    return {avance:z-p.z,lado:p.x-x}
  }
  const frente=medir(9,.02),esquina=medir(9,1.2),atras=medir(-9,.02)
  assert.ok(esquina.lado>0 && esquina.avance<frente.avance*.6)
  assert.ok(atras.avance<0)
  cerca(frente.avance,-atras.avance,.25)
})

test('Quien cruza por el centro del morro no cambia de acera por unos milímetros de diferencia',()=>{
  for(const hz of [15,30,60])for(const x of [-.002,0,.002])for(const lado of [-1,1]){
    const s=escena({speed:4}),p=s.persona(x,-2.77)
    p.yaw=lado*Math.PI/2
    s.traffic.updateAgent(p,1/hz,s.car,s.car,0,true)
    cerca((p.x-x)*hz,lado*2.7,.001)
    cerca(p.yaw,lado*Math.PI/2,.001)
  }
})

test('A igual velocidad del coche el impulso distingue un alcance suave de un encuentro de frente',()=>{
  const medir=(speed,paso)=>{
    const s=escena({speed}),p=s.persona(.03,-2.62)
    p.yaw=paso<0?Math.PI:0
    p.speed=Math.abs(paso)
    let alto=0,salida
    for(let i=0;i<360;i++){
      s.tick(1/120,0,{brake:i>=12})
      if(!p.golpe)continue
      alto=Math.max(alto,p.golpe.alto)
      salida??=s.car.speed
    }
    return {alto,salida,avance:-2.62-p.z}
  }
  assert.equal(medir(2.4,1.65).alto,0)
  assert.ok(medir(2.4,0).alto>0)
  const sigue=medir(8,1.65),quieto=medir(8,0),viene=medir(8,-1.65)
  assert.ok(sigue.alto>0 && sigue.alto<quieto.alto && quieto.alto<viene.alto)
  assert.ok(sigue.avance<quieto.avance && quieto.avance<viene.avance)
  assert.ok(sigue.salida>quieto.salida && quieto.salida>viene.salida)
})

test('El empuje de la esquina aumenta con la velocidad aunque el primer contacto caiga entre dos pasos',()=>{
  let anterior=0
  for(const speed of [8,9,12,16,24,32]){
    const distancias=[]
    for(const z of [-2.64,-2.7,-2.76]){
      const s=escena({speed}),p=s.persona(1.2,z)
      for(let i=0;i<320;i++)s.tick(1/120,0,{brake:i>=18})
      distancias.push(Math.hypot(p.x-1.2,p.z-z))
    }
    const min=Math.min(...distancias),max=Math.max(...distancias)
    assert.ok(min>anterior && max-min<.1,speed+' m/s · '+distancias.join(', '))
    anterior=max
  }
})

test('La caída cabe en la acera aunque haya una fachada detrás y permite volver a levantarse',()=>{
  for(const muro of [-3.12,-4.2,-7]){
    const s=escena({speed:12,muro}),p=s.persona(.18,-2.62)
    let tendido=false
    for(let i=0;i<120*8;i++){
      s.tick(1/120,0,{brake:true})
      if(!p.golpe)continue
      const huella=standing(p)
      assert.ok(huella.z-Math.abs(huella.u)*huella.n-huella.r>muro,'pared en '+muro)
      if(p.golpe.ang>1.55 && !p.golpe.alto)tendido=true
    }
    assert.ok(tendido)
    assert.equal(p.golpe,null)
  }
})

test('Junto al muro se reserva espacio para tumbarse también cuando alcanza una esquina del coche',()=>{
  for(const [speed,x,muro] of [[5,1.12,-3.02],[16,.56,-3.78],[24,.01,-4.17],[32,.56,-5.28]]){
    const s=escena({speed,muro}),p=s.persona(x,-2.68)
    let suelo=false
    for(let i=0;i<144;i++){
      s.tick(1/120,i<12 && !p.golpe?1:0,{brake:i>=12 || !!p.golpe})
      if(!p.golpe)continue
      const b=standing(p),roce=contact(chassis(s.car),b)
      assert.ok(!roce || roce.gap>-.01,'paragolpes a '+speed+' m/s')
      assert.ok(b.z-Math.abs(b.u)*b.n-b.r>muro,'pared a '+speed+' m/s')
      if(!p.golpe.alto && p.golpe.ang>1.55)suelo=true
    }
    assert.ok(suelo)
  }
})

// Avenida despejada con una fachada a la derecha o a la izquierda.
// La distancia es perpendicular a la pared desde el centro del peatón.
function juntoAFachada(speed,x,d,grados=0,hz=120,separacion=0,dibujar=null,paso=null){
  const s=escena({speed}),sentido=Math.sign(speed),z=-(2.62+separacion)*sentido
  const p=s.persona(x,z),giro=grados*Math.PI/180
  if(paso)Object.assign(p,paso)
  else p.speed=0
  const nx=-Math.sign(x)*Math.cos(giro),nz=sentido*Math.sin(giro)
  const margen=(u,v)=>d+(u-x)*nx+(v-z)*nz
  const punto=(l,f=0)=>[x-nx*(d+f)+l*nz,z-nz*(d+f)-l*nx]
  const muro={points:[punto(-45),punto(45),punto(45,12),punto(-45,12)]}
  s.sim.city.collision=(u,v,r=0)=>margen(u,v)<r?'wall':null
  s.sim.city.buildingAt=(u,v,r=0)=>margen(u,v)<r?muro:null
  const pasos=Math.ceil(120/hz),tasa=pasos*hz
  let golpes=0,tendido=0,velocidad=Infinity,coche=1,desliza=0,recula=0,terminado=false
  for(let i=0;i<7*hz && !terminado;i++){
    const brake=i/hz>=.12 || !!p.golpe
    for(let j=0;j<pasos;j++){
      const anterior=p.golpe,z0=s.car.z
      s.tick(1/tasa,brake?0:sentido,{brake},tasa)
      const g=p.golpe
      if(!g){
        if(anterior){terminado=true;break}
        continue
      }
      if(!anterior)golpes++
      recula+=Math.max(0,(s.car.z-z0)*sentido)
      if(dibujar && (!(i%10) || paso && i<18) && !j)dibujar(p,margen,nx,nz,s.car)
      const b=standing(p),roce=contact(chassis(s.car),b)
      if(roce)coche=Math.min(coche,roce.gap)
      assert.ok(margen(b.x,b.z)>=Math.abs(nx*b.v-nz*b.u)*b.n+b.r-1e-8,'cabe en la acera')
      const v=Math.hypot(g.vx,g.vz)
      assert.ok(v<=velocidad+1e-8,'el roce no añade impulso')
      if(Math.abs(g.vx*nx+g.vz*nz)<1e-8)desliza+=v/tasa
      velocidad=v
      if(g.ang>1.55 && !g.alto && !g.sube)tendido+=1/tasa
    }
  }
  assert.equal(golpes,1)
  assert.ok(tendido>.4)
  assert.equal(p.golpe,null)
  return {avance:(z-p.z)*sentido,lado:Math.sign(x)*(p.x-x),desliza,coche,recula}
}

test('La caída conserva parte del impulso a lo largo de la fachada y se frena de frente',()=>{
  const suave=juntoAFachada(8,.3,1.3),fuerte=juntoAFachada(12,.3,1.3)
  const oblicua=juntoAFachada(12,.3,1.3,20),frontal=juntoAFachada(12,.3,1.3,90)
  assert.ok(fuerte.desliza>3 && fuerte.avance>suave.avance+1)
  assert.ok(oblicua.desliza>1 && oblicua.desliza<fuerte.desliza)
  assert.ok(frontal.avance<1)
  assert.equal(frontal.desliza,0)
  assert.ok(frontal.recula<.02,'extender el brazo no debe empujar el coche hacia atrás')
  for(const hz of [15,30,60,144,240]){
    cerca(juntoAFachada(12,-.3,1.3,0,hz).avance,fuerte.avance,.12)
    cerca(juntoAFachada(-8,.3,1.3,0,hz).avance,suave.avance,.3)
  }
})

test('Al rozar la esquina sale por el lado libre del coche, también marcha atrás',()=>{
  for(const signo of [-1,1])for(const hz of [15,75,120]){
    const delante=juntoAFachada(8,signo*1.12,.48,90,hz,.03)
    const atras=juntoAFachada(-7.25,signo*1.187,.6,89.55,hz,.058)
    for(const giro of [delante,atras]){
      assert.ok(giro.lado>.8)
      assert.ok(giro.recula<.02)
    }
  }
})

test('El coche frena sin seguir de lado a quien cae entre el morro y la pared',()=>{
  for(const hz of [15,30,60,120])for(const x of [-.79,.79]){
    let toca=false
    const vigilar=(p,margen,nx,nz,car)=>{
      if(!p.golpe.sube && p.golpe.ang>1.3)toca=true
      assert.ok(Math.abs(car.x)<.03,'no arrastrar la esquina tras el impacto')
    }
    const caida=juntoAFachada(12,x,1.01,15,hz,.03,vigilar)
    assert.ok(toca && caida.avance>2)
  }
})

test('Al acercarse a una persona tendida junto a una pared se detectan también los brazos',()=>{
  const {sim,car,persona,traffic}=escena({speed:44})
  const p=persona(0,-3.84)
  p.golpe={rumbo:0,ang:Math.PI*.5,pared:true,reservaBrazos:true,sube:0}
  traffic.golpes.push(p)
  const bloqueado=movement(sim,car,chassis,2.52,()=>null,1/120)
  assert.equal(bloqueado(0,-.3,0),null)
  assert.equal(bloqueado(0,-44/120,0)?.actor,p)
})

test('Si la fachada desvía la caída hacia el paragolpes, sigue quedando espacio para los pies',()=>{
  for(const caso of [[16,.9,1.4,55,120,.02],[13,-.88,1.3,38,240,.02]]){
    assert.ok(juntoAFachada(...caso).coche>-.001,'paragolpes a '+caso[0]+' m/s')
  }
})

test('El deslizamiento por la fachada se detiene al llegar a la esquina del patio',()=>{
  const s=escena({speed:12,muro:-8}),p=s.persona(.3,-2.62),city=s.sim.city
  p.speed=0
  const tope=city.collision,fondo=city.buildingAt
  const lateral={points:[[1.6,-40],[1.6,40],[12,40],[12,-40]]}
  city.collision=(x,z,r)=>x+r>1.6?'wall':tope(x,z,r)
  city.buildingAt=(x,z,r)=>x+r>1.6?lateral:fondo(x,z,r)
  s.tick(2,0,{brake:true})
  const b=standing(p)
  assert.ok(p.golpe && b.z< -6.3 && b.z-Math.abs(b.u)*b.n-b.r> -8)
  assert.ok(b.x+Math.abs(b.v)*b.n+b.r<1.6)
  assert.equal(p.golpe.vx,0)
  assert.equal(p.golpe.vz,0)
  s.tick(5,0,{brake:true})
  assert.equal(p.golpe,null)
})

function peatones(){
  const renderer={
    upload:m=>m.floats.slice(0,m.n*STRIDE/4),
    update:(gpu,m)=>gpu.set(m.floats.subarray(0,gpu.length))
  }
  const people=new People(renderer,true)
  for(const _ of people.build())if(people.rigs[2])break
  return people
}

test('El peatón conserva la zancada al recibir el golpe, incluso con un pie en el aire',()=>{
  const people=peatones(),rig=people.rigs[2]
  function postura(p,t){
    const items=[]
    people.draw(items,p,p.style,t)
    const huesos=items.filter(o=>o.mesh===rig.chest || o.mesh===rig.foot)
    assert.equal(huesos.length,3)
    // El antebrazo gira para apoyar la palma. Comparar la posición
    // de sus extremos sin imponerle el giro de la manga.
    const brazos=items.filter(o=>o.mesh===rig.gripArm)
    assert.equal(brazos.length,2)
    const puntos=brazos.flatMap(o=>[point(o.model,[0,0,0]),point(o.model,[0,-.261,0])])
    return [...huesos.map(o=>o.model),...puntos]
  }
  for(const speed of [0,.45,1.42,2.08,4.7])for(let i=0;i<8;i++){
    const {persona,traffic,car}=escena(),a=persona(0,-12)
    Object.assign(a,{speed,phase:i*Math.PI/4,gait:Math.min(1,speed)})
    const antes=postura(a,1)
    derribar(traffic,a,0,i%2?7:-4,car)
    assert.equal(a.speed,0)
    const conGolpe=postura(a,1)
    for(let j=0;j<antes.length;j++)for(let k=0;k<antes[j].length;k++)
      cerca(antes[j][k],conGolpe[j][k],.001,'cambio al tocar el coche')
    avanzarGolpes(traffic,1/120,car,car)
    const primero=postura(a,1+1/120)
    for(let j=3;j<antes.length;j++){
      const delta=primero[j].map((v,k)=>v-antes[j][k])
      assert.ok(Math.hypot(...delta)<.14,'salto del codo o de la muñeca en el primer paso')
    }
    avanzarGolpes(traffic,7/120,car,car)
    const ahora=postura(a,1+1/15)
    assert.notDeepEqual(ahora,conGolpe)
    // Volver a dibujar con otra cámara no avanza ni la caída ni el paso.
    assert.deepEqual(postura(a,1+1/15),ahora)
  }
})

test('Al caer, el calzado apoya sin atravesar el suelo ni cambiar el recorrido con la tasa de dibujo',()=>{
  const people=peatones(),{foot}=people.rigs[2]
  const recorrido=(hz,fase)=>{
    const {persona,traffic,car}=escena(),a=persona(0,-12)
    Object.assign(a,{speed:1.42,phase:fase,yaw:0})
    derribar(traffic,a,.2,-3.1,car)
    const muestras=[]
    for(let i=1;i<=hz;i++){
      avanzarGolpes(traffic,1/hz,car,car)
      const items=[]
      people.draw(items,a,a.style,i/hz)
      const pies=items.filter(o=>o.mesh===foot)
      assert.equal(pies.length,2)
      for(const {model:m} of pies){
        let y=Infinity
        for(let j=0;j<foot.length;j+=STRIDE/4){
          y=Math.min(y,m[13]+m[1]*foot[j]+m[5]*foot[j+1]+m[9]*foot[j+2])
        }
        assert.ok(y>=a.y-.001,'la suela entra '+(a.y-y)+' m en el pavimento')
      }
      if(i%(hz/15)===0)muestras.push([a.x,a.y,a.z,a.golpe.ang,...pies.map(o=>o.model)])
    }
    return muestras
  }
  for(const fase of [.1,Math.PI,4.7]){
    const lento=recorrido(15,fase)
    for(const hz of [30,60,120])assert.deepEqual(recorrido(hz,fase),lento)
  }
})

test('Al caer y levantarse junto a una fachada caben las manos y el calzado del personaje',()=>{
  const people=peatones()
  let vistas=0
  function dibujar(p,margen,nx,nz,car,delante=false){
    const items=[],frontal=delante || nz===1 && p.golpe.ang>1.3
    people.draw(items,p,p.style,1.2)
    const b=frontal && chassis(car)
    for(const {mesh,model:m,blend} of items){
      if(blend)continue
      // Proyectar los vértices sobre la normal sin crear un vector por vértice.
      const d=margen(m[12],m[14])
      const u=nx*m[0]+nz*m[2],v=nx*m[4]+nz*m[6],w=nx*m[8]+nz*m[10]
      let libre=Infinity,suelo=Infinity
      for(let i=0;i<mesh.length;i+=STRIDE/4){
        const x=mesh[i],y=mesh[i+1],z=mesh[i+2]
        libre=Math.min(libre,d+u*x+v*y+w*z)
        const Y=m[13]+m[1]*x+m[5]*y+m[9]*z
        suelo=Math.min(suelo,Y)
        if(frontal){
          const X=m[12]+m[0]*x+m[4]*y+m[8]*z
          if(Y>.14 && Y<.75 && Math.abs(X-b.x)<b.w){
            const Z=m[14]+m[2]*x+m[6]*y+m[10]*z
            assert.ok(Z<=b.z-b.n-b.r+.001,'espacio ante el paragolpes')
          }
        }
      }
      assert.ok(suelo>=p.y-.001,'la malla entra '+(p.y-suelo)+' m en el pavimento')
      assert.ok(libre>=-.001,'la malla entra '+(-libre)+' m en la pared')
    }
    vistas++
  }
  for(const giro of [0,20,45,75,90]){
    juntoAFachada(12,.3,1.3,giro,120,0,dibujar)
    juntoAFachada(8,-1.12,.48,giro,120,.03,dibujar)
  }
  // En diagonal, comprobar tanto el talón al levantarse despacio
  // como la mano al caer junto a la esquina delantera del coche.
  const hueco=(...args)=>dibujar(...args,true)
  juntoAFachada(16,-.35,1.65,90,120,.03,hueco)
  juntoAFachada(4,.2,1.01,45,120,.03,hueco)
  juntoAFachada(12,.79,1.01,15,120,.03,hueco)
  // Un pie ya va hacia el frontal cuando el coche llega a la acera.
  // Vigilar también la primera parte del giro, antes de tocar el suelo.
  juntoAFachada(4,.2,1.01,75,120,.03,hueco,{speed:1.42,phase:0,yaw:Math.PI})
  juntoAFachada(8,-1.12,.48,45,120,.03,hueco,{speed:1.42,phase:1.57,yaw:1.57})
  juntoAFachada(8,-1.12,.48,34,120,.03,hueco,{speed:1.42,phase:1.57,yaw:2.75})
  assert.ok(vistas>100)
})

function vecino(velocidad,trafico=true){
  const s=escena({speed:velocidad}),{sim,traffic,car}=s
  traffic.enabled=trafico
  Object.assign(sim.city,{survey:true,objectAt:()=>null})
  Object.assign(sim,{drive:true,player:car,walker:{},camera:{yaw:0},groundY:flat})
  const gente=sim.neighbours=traffic.neighbours=new Neighbours(sim)
  const a=gente.cast.find(p=>p.style===11)
  const [x,z]=a.entry.p
  car.x=x-.12;car.z=z+2.7
  gente.message={who:a,start:0,until:7}
  gente.contact=gente.near=a
  const paso=(n,tecla=0)=>{
    for(let i=0;i<n;i++){
      s.tick(1/120,tecla,{brake:!tecla})
      gente.update(sim,1/120)
    }
  }
  return {...s,gente,a,paso,x,z}
}

test('El vecino del reloj también cae, se aparta y vuelve a saludar en su sitio',()=>{
  for(const trafico of [true,false]){
    const {paso,a,x,z,gente,traffic,car}=vecino(8,trafico)
    paso(72)
    assert.ok(a.golpe && a.z<z-1)
    assert.equal(gente.contact,null)
    assert.equal(gente.message,null)
    assert.equal(gente.near,null)
    // Activar o desactivar el tráfico en plena caída no lo deja clavado.
    traffic.enabled=!trafico
    traffic.populate=()=>{}
    traffic.strollers.reset=()=>{}
    traffic.reset(car,car)
    paso(96)
    assert.ok(a.golpe && a.golpe.ang>1.55)
    paso(620)
    assert.ok(!a.golpe)
    assert.equal(traffic.golpes.length,0)
    assert.equal(contact(chassis(car),standing(a)),null)
    paso(144,-1)
    paso(600)
    assert.ok(Math.hypot(car.x-x,car.z-z)<5.66,'distancia de saludo')
    cerca(a.x,x,.001)
    cerca(a.z,z,.001)
    assert.equal(gente.contact,a)
    assert.equal(a.speed,0)
  }
})

function paseante(velocidad,giro,d,carrito=false){
  const s=escena({speed:velocidad}),{sim,car,traffic}=s
  promenade(sim.city,0,(x,z)=>.035*x,0,giro,24,1.15,[[d,5,1.3,carrito]])
  const ruta=sim.city.promenades[0],inicio=sidewalkPose(ruta,d)
  car.x=inicio.x-.03;car.z=inicio.z+2.93
  const grupo=traffic.strollers=new Strollers(sim.city)
  grupo.reset(car,car,traffic)
  const paso=(hz,tecla=0)=>{
    s.tick(1/hz,tecla,{brake:!tecla})
    grupo.step(1/hz,car,car,null,traffic)
  }
  return {...s,grupo,a:grupo.list[0],paso,ruta}
}

test('Los paseantes sin carrito caen y vuelven a la recta o al giro a pie, sin saltar al punto de partida',()=>{
  for(const hz of [15,30,60])for(const [giro,d] of [[0,12],[-1.34,25.75],[2.1,41]]){
    const {a,paso,ruta,car,events,traffic}=paseante(8,giro,d)
    let suelo=0,andando=0
    for(let i=0;i<15*hz;i++){
      const t=i/hz,x=a.x,z=a.z
      paso(hz,t<.18 && !a.golpe?1:t>2.7 && t<6.88?-1:0)
      const [cuerpo]=strollerParts(a)
      assert.equal(contact(chassis(car),cuerpo),null)
      cerca(a.y,.035*a.x,.0001)
      if(a.golpe){
        if(a.golpe.ang>1.55 && !a.golpe.alto && !a.golpe.sube){
          suelo++
          cerca(cuerpo.n+cuerpo.r,.84,.001)
        }
      }else if(suelo){
        const avance=Math.hypot(a.x-x,a.z-z)
        assert.ok(avance*hz<2.1)
        if(!a.retomar)andando+=avance
      }
    }
    assert.ok(suelo>=hz*.5)
    assert.equal(events.filter(([tipo])=>tipo==='bump').length,1)
    assert.equal(traffic.golpes.length,0)
    assert.ok(!a.golpe && !a.retomar && andando>2)
    const rutaActual=sidewalkPose(ruta,a.d)
    cerca(a.x,rutaActual.x,.001)
    cerca(a.z,rutaActual.z,.001)
  }
})

test('Al volver al paseo se comprueba el trayecto entero aunque el destino no tenga orientación',()=>{
  const {a,traffic,car}=paseante(0,0,12)
  const otroLado={x:car.x,z:car.z+4}
  assert.ok(entersPlayer(traffic,a,otroLado,'stroller',car,car))
  assert.ok(!entersPlayer(traffic,a,{x:a.x+1,z:a.z},'stroller',car,car))
})

test('Al volver tras el golpe se evita la jardinera situada entre el suelo y el paseo',()=>{
  const {a,paso,ruta,sim}=paseante(14,0,12)
  const cerca=(x,z,r)=>Math.hypot(x-2.95,z+6)<r+.47
  sim.city.objectAt=(x,z,r)=>cerca(x,z,r)?{type:'prop'}:null
  sim.city.collision=(x,z,r)=>cerca(x,z,r)?'prop':null
  let tendido=false,anda=0
  for(let i=0;i<18*30;i++){
    const t=i/30,x=a.x,z=a.z
    paso(30,t<.18 && !a.golpe?1:t>2.7 && t<5?-1:0)
    assert.ok(!cerca(a.x,a.z,.247))
    if(a.golpe && a.z< -10 && !a.golpe.alto)tendido=true
    if(tendido && !a.retomar)anda+=Math.hypot(a.x-x,a.z-z)
  }
  assert.ok(tendido && anda>1)
  const final=sidewalkPose(ruta,a.d)
  assert.ok(Math.hypot(a.x-final.x,a.z-final.z)<.001)
})

test('Al bajar de un vehículo se reserva sitio para los dos extremos del cuerpo tendido',()=>{
  const v=vecino(0,false),s=escena(),p=paseante(0,0,12)
  for(const [t,a] of [[v.traffic,v.a],[s.traffic,s.persona(0,0)],[p.traffic,p.a]]){
    a.golpe={rumbo:Math.PI*.5,ang:Math.PI*.5}
    for(const lado of [-1,1]){
      const {x,z}=a
      assert.ok(t.hitPerson(x+lado*.83,z,.15))
      assert.ok(!t.hitPerson(x+lado*1.04,z,.15))
      assert.ok(!t.hitPerson(x+lado*.83,z,.15,{x:x+lado*.74,z}))
      assert.ok(t.hitPerson(x+lado*.83,z,.15,{x:x+lado*.94,z}))
      assert.ok(!t.hitPerson(x,z+lado*.52,.15))
    }
  }
})

test('El sondeo del paseo reserva el largo de la persona al caer y el de las ruedas si lleva carrito',()=>{
  const {traffic,a,car}=paseante(0,0,12)
  car.x=10
  const libre=()=>canSpawn(traffic,{x:a.x+1,z:a.z,yaw:0},'walker',car,car)
  assert.ok(libre())
  a.golpe={rumbo:Math.PI*.5,ang:Math.PI*.5}
  assert.ok(!libre())
  a.golpe=null
  a.pushing=true
  assert.ok(!libre())
})

test('El carrito y quien lo empuja mantienen su huella y detienen el coche',()=>{
  const {a,paso,car,traffic}=paseante(11,0,12,true)
  assert.ok(a.pushing)
  for(let i=0;i<45;i++){
    paso(30)
    assert.equal(traffic.golpes.length,0)
    assert.ok(!a.golpe)
    for(const parte of strollerParts(a))assert.equal(contact(chassis(car),parte),null)
  }
  assert.equal(car.speed,0)
})

test('Un paseante que ha salido de la zona se retira de la lista de golpes',()=>{
  const {a,grupo,paso,car,traffic}=paseante(8,0,12)
  paso(15)
  assert.ok(a.golpe)
  car.x=450
  paso(15)
  paso(15)
  assert.equal(grupo.list.length,0)
  assert.equal(traffic.golpes.length,0)
  assert.ok(!a.golpe)
})

test('A paso de maniobra el coche se detiene ante el peatón sin derribarlo',()=>{
  const s=escena({speed:1.8}),p=s.persona(0,-2.9)
  s.tick(1.5)
  assert.ok(!p.golpe)
  assert.equal(s.car.speed,0)
})

test('Quien va en bici o patinete vuelca hacia el lado del golpe y vuelve a rodar',()=>{
  const s=escena({speed:9})
  const a={id:3,x:.4,z:-6,y:0,yaw:Math.PI/2,speed:4,style:2,steer:0,lean:0,e:s.e,dist:20}
  s.traffic.riders.list.push(a)
  s.tick(1.5,0,{brake:true})
  // Empujado hacia su izquierda desde el sur, y el balanceo positivo
  // tumba hacia la izquierda.
  assert.ok(a.golpe.lado===-1 && a.lean>1.2,a.lean)
  s.tick(7,0,{brake:true})
  assert.equal(a.golpe,null)
  assert.equal(a.lean,0)
})

test('El resultado de un choque apenas depende de los fotogramas por segundo',()=>{
  const run=hz=>{
    const s=escena({speed:15}),a=s.coche(.8,-9)
    s.tick(3,0,{brake:true},hz)
    return [s.car.x,s.car.z,a.x,a.z]
  }
  const x=run(120),y=run(240)
  for(let i=0;i<4;i++)cerca(x[i],y[i],.45)
})

test('El cuerpo tendido se dibuja a ras de calzada y dentro de su huella',()=>{
  for(const sentido of [-1,1])for(const yaw of [0,1.1,-2.4]){
    const p={x:3,y:.5,z:-8,yaw,golpe:{ang:Math.PI/2,alto:0,rumbo:.7,sentido,sube:0}}
    const m=caidaPose(p)
    for(const y of [.05,.93,1.7]){
      const [x,h,z]=point(m,[0,y,0])
      cerca(h,.67,.01)
      assert.ok(Math.hypot(x-3,z+8)<.9)
    }
    p.golpe.ang=0
    cerca(point(caidaPose(p),[0,0,0])[1],.5,1e-6)
  }
})

function autobus(line=3,speed=9){
  const s=escena()
  s.car.x=0;s.car.z=0
  const {car}=s
  Object.assign(car,{bus:true,line,articulated:line===11,speed,door:0,yaw:0,steer:0,lean:0,dive:0,odometer:0,
    work:{assist:false,trip:0,s:0,blocked:0}})
  s.sim.traffic.neighbours=null
  const tick=(t,forward=0,extra={})=>{
    for(let i=0;i<Math.round(t*120);i++){
      moveBus(s.sim,1/120,{forward,right:0,...extra})
      avanzarGolpes(s.traffic,1/120,car,car)
      s.sim.impact=Math.max(0,s.sim.impact-1.95/120)
      s.sim.time+=1/120
    }
  }
  return {...s,tick}
}

test('El Surbus aparta un turismo perdiendo poca velocidad y mantiene el rumbo',()=>{
  for(const line of [1,3,11]){
    const s=autobus(line),a=s.coche(.4,-9.5)
    s.tick(.7,.3)
    assert.ok(a.golpe && a.z< -9.7,line+' '+a.z)
    assert.ok(s.car.speed>5.5 && s.car.speed<9,line+' '+s.car.speed)
    assert.equal(s.car.x,0)
    s.tick(3,0,{brake:true})
    assert.equal(s.car.speed,0)
  }
  const turismo=escena({speed:9}),b=turismo.coche(.4,-5.5)
  turismo.tick(.7)
  assert.ok(turismo.car.speed<6 && b.golpe)
})

test('El Surbus derriba a quien alcanza y se detiene ante otro autobús o a paso lento',()=>{
  const s=autobus(),p=s.persona(.5,-7)
  s.tick(.6)
  assert.ok(p.golpe && p.x>1)
  s.tick(9,0,{brake:true})
  assert.equal(p.golpe,null)
  const otro=autobus(),b=otro.coche(0,-14,0,{bus:true,line:3})
  otro.tick(1.5)
  assert.equal(otro.car.speed,0)
  assert.ok(!b.golpe)
  const ayuda=autobus(),r=ayuda.persona(.5,-7)
  Object.assign(ayuda.car.work,{assist:true,speedLimit:9,path:{total:300,corner:()=>0,frame:s=>({x:0,z:-s,yaw:0})}})
  ayuda.tick(1,.3)
  assert.ok(!r.golpe)
  const lento=autobus(3,1.6),q=lento.persona(0,-6.6)
  lento.tick(1)
  assert.ok(!q.golpe)
  assert.equal(lento.car.speed,0)
})

test('Al estrellarse sobre dos ruedas el jugador cae, se levanta y puede seguir',()=>{
  for(const bici of [true,false])for(const hz of [60,120]){
    const s=escena(),events=[],p={x:0,z:0,y:0,yaw:0,vx:0,vz:0,speed:0}
    const sim={...s.sim,walker:p,car:{x:90,z:90,yaw:0},groundY:flat,distanceCycled:0,distanceScooted:0,event:n=>events.push(n)}
    sim.city.collision=(x,z,r)=>z-r<-4?'wall':null
    sim.city.buildingAt=()=>null
    const v=bici?sim.bike=newBike({id:0,finish:0}):sim.scooter=newScooter()
    const step=(t,forward)=>{for(let i=0;i<t*hz;i++)(bici?bikeStep:scooterStep)(sim,1/hz,{forward,right:0})}
    v.speed=6.5
    step(1,0)
    assert.ok(v.golpe && Math.abs(v.lean)>1.1)
    assert.equal(p.speed,0)
    assert.deepEqual(events,['bump'])
    const cuerpo=jinete({...v,...p,style:0})
    assert.ok(Math.hypot(cuerpo.x-p.x,cuerpo.z-p.z)>.5)
    step(3,0)
    assert.equal(v.golpe,null)
    assert.equal(v.lean,0)
    const z=p.z
    step(1.5,-1)
    assert.ok(p.z>z+.5)
    // Un toque suave no tira a nadie.
    v.speed=0;p.z=-1
    step(2,.25)
    assert.ok(!v.golpe)
  }
})

// Ángulo entre el morro y la trayectoria, positivo hacia la derecha.
const morro=c=>Math.hypot(c.speed,c.chassis.side)<1?0:Math.atan2(-c.chassis.side,c.speed)

test('El acelerador sostiene el derrape en la curva sin acabar en trompo',()=>{
  for(const speed of [10,14,20,28,36])for(const lado of [-1,1]){
    // Freno de mano mantenido: se cruza sin pasar de unos setenta y cinco grados.
    const s=escena({speed})
    for(let i=0;i<150;i++){
      s.tick(1/60,0,{right:lado,hand:true})
      assert.ok(Math.abs(morro(s.car))<1.32,speed+' '+morro(s.car))
    }
    // Un toque y gas: el coche sigue de lado mientras se pise a fondo.
    const g=escena({speed})
    g.tick(.35,1,{right:lado,hand:true})
    g.tick(.5,1,{right:lado})
    const rumbo=g.car.yaw
    for(let i=0;i<90;i++){
      g.tick(1/60,1,{right:lado})
      const a=morro(g.car)*lado
      assert.ok(a>.65 && a<1.15,speed+' '+a)
    }
    assert.ok((g.car.yaw-rumbo)*lado>.4)
    // Al soltar el volante se cierra poco a poco, no de golpe.
    const antes=morro(g.car)*lado
    let previo=antes
    for(let i=0;i<100;i++){
      g.tick(1/60,1)
      const a=morro(g.car)*lado
      assert.ok(previo-a<.045,speed+' '+(previo-a))
      previo=a
      if(i===17)assert.ok(a>antes*.6,speed+' '+a)
    }
    g.tick(.4,1)
    assert.ok(!g.car.chassis.deriva && Math.abs(morro(g.car))<.03,speed+' '+morro(g.car))
    assert.ok(Math.abs(g.car.chassis.yawRate)<.1)
  }
})

test('Los toques de acelerador gradúan cuánto se cruza el coche',()=>{
  const medir=gas=>{
    const s=escena({speed:18})
    s.tick(.35,1,{right:1,hand:true})
    s.tick(.65,1,{right:1})
    let suma=0
    for(let i=0;i<120;i++){
      s.tick(1/60,gas(i),{right:1})
      if(i>=60)suma+=morro(s.car)/60
    }
    return {s,media:suma}
  }
  const fondo=medir(()=>1),toques=medir(i=>i%30<15?1:0),levantado=medir(()=>0)
  assert.ok(fondo.media>.85 && toques.media<fondo.media-.12 && toques.media>.5,fondo.media+' '+toques.media)
  assert.ok(toques.s.car.chassis.deriva)
  // Sin gas las ruedas vuelven a agarrar aunque se mantenga el volante.
  assert.ok(levantado.media<.35 && !levantado.s.car.chassis.deriva,levantado.media)
  // Si se pisa de nuevo antes de que agarre, la zaga se vuelve a abrir.
  const {s}=medir(i=>i<30?0:1)
  assert.ok(morro(s.car)>.8,morro(s.car))
})

test('Otro toque de freno de mano enlaza el derrape hacia el lado contrario',()=>{
  const s=escena({speed:20})
  s.tick(.4,1,{right:1,hand:true})
  s.tick(.6,1,{right:1})
  assert.ok(morro(s.car)>.7)
  s.tick(.4,1,{right:-1,hand:true})
  s.tick(.6,1,{right:-1})
  assert.ok(morro(s.car)<-.6,morro(s.car))
})

test('Contravolantear corta el derrape sin lanzar el coche hacia el otro lado',()=>{
  for(const speed of [14,25]){
    const s=escena({speed})
    s.tick(.7,0,{right:1,hand:true})
    assert.ok(morro(s.car)>.6)
    let otro=0
    for(let i=0;i<84;i++){
      s.tick(1/60,1,{right:-1})
      otro=Math.min(otro,morro(s.car))
    }
    assert.ok(!s.car.chassis.deriva && otro>-.2,otro)
  }
})

test('El freno de mano marcha atrás para recto o da la vuelta según el volante',()=>{
  const recto=escena({speed:-9})
  recto.tick(1.5,0,{hand:true})
  cerca(recto.car.yaw,0,1e-6)
  assert.ok(recto.car.speed>-5)
  const vuelta=escena({speed:-9})
  vuelta.tick(.8,0,{hand:true,right:1})
  vuelta.tick(1.2,1)
  // Sigue avanzando hacia el sur, ahora con el morro por delante.
  assert.ok(vuelta.car.speed>4 && Math.abs(morro(vuelta.car))<.1)
  assert.ok(vuelta.car.z>4 && Math.cos(vuelta.car.yaw)<-.5,String(vuelta.car.yaw))
})

test('Tras un choque se recupera el control al pedir volante o gas',()=>{
  const golpe=()=>{
    const s=escena({speed:18})
    s.tick(1/120)
    Object.assign(s.car.chassis,{side:-5,yawRate:1.6,derrape:1.1})
    return s
  }
  const quieto=golpe(),activo=golpe()
  quieto.tick(.3);activo.tick(.3,1,{right:-.4})
  assert.ok(activo.car.chassis.derrape>0)
  quieto.tick(.2);activo.tick(.2,1,{right:-.4})
  assert.ok(quieto.car.chassis.derrape>0 && !activo.car.chassis.derrape)
  activo.tick(1,1)
  assert.ok(Math.abs(morro(activo.car))<.05 && activo.car.speed>10)
})

test('El freno de mano cruza el coche, sujeta en parado y no depende de los fotogramas',()=>{
  const run=(run,hz=120,right=1)=>{
    const s=escena({speed:16})
    let max=0,cruce=0
    for(let i=0;i<1.6*hz;i++){
      s.tick(1/hz,0,{right,hand:run && i<.8*hz},hz)
      max=Math.max(max,Math.abs(s.car.chassis.side))
      cruce=Math.max(cruce,Math.abs(morro(s.car)))
    }
    return {yaw:s.car.yaw,x:s.car.x,z:s.car.z,max,cruce}
  }
  const con=run(true),sin=run(false),fino=run(true,240)
  assert.ok(con.yaw>1.2 && con.yaw>sin.yaw,con.yaw+' '+sin.yaw)
  assert.ok(con.cruce>.7 && sin.cruce<.25,con.cruce+' '+sin.cruce)
  assert.ok(con.max>4 && sin.max<2)
  for(const k of ['yaw','x','z'])cerca(con[k],fino[k],.12,k)
  const recto=run(true,120,0)
  cerca(recto.yaw,0,1e-6)
  const izquierda=run(true,120,-1)
  cerca(izquierda.yaw,-con.yaw,1e-6)
  // Sujeta el coche aunque se acelere, sin encender las luces de freno.
  const parado=escena({speed:4})
  parado.tick(3,1,{hand:true})
  assert.equal(parado.car.speed,0)
  assert.equal(parado.car.brake,false)
  parado.tick(1,1)
  assert.ok(parado.car.speed>3)
  // Echado en parado frena como el pedal y el coche arranca al soltarlo.
  const arranque=escena()
  arranque.tick(1.5,1,{hand:true})
  assert.equal(arranque.car.speed,0)
  assert.ok(arranque.car.brake && !arranque.car.chassis.deriva)
  arranque.tick(1.5,1)
  assert.ok(arranque.car.speed>5)
})

test('Las marcas de neumático aparecen al derrapar, se limitan y no dejan huecos',async()=>{
  const {Huellas,HuellasView}=await import('../src/huellas.js')
  const s=escena({speed:17})
  s.sim.huellas=new Huellas()
  s.tick(.5,0,{right:0})
  assert.equal(s.sim.huellas.n,0)
  for(let i=0;i<150;i++)s.tick(1/120,0,{right:1,hand:true})
  const h=s.sim.huellas
  assert.ok(h.n>20 && h.n<=320,h.n)
  // El final de un tramo coincide con el principio del siguiente.
  const q=h.datos
  let unidos=0
  for(let i=0;i<h.n;i++)for(let j=0;j<h.n;j++)
    if(i!==j && Math.hypot(q[i*13+9]-q[j*13],q[i*13+11]-q[j*13+2])<1e-6)unidos++
  assert.ok(unidos>h.n*.6,unidos+' de '+h.n)
  for(let i=0;i<h.n*13;i++)assert.ok(Number.isFinite(q[i]))
  const items=[],subidas=[]
  const view=new HuellasView({upload:m=>(subidas.push(m.count),{}),update:(g,m)=>subidas.push(m.count)})
  view.draw(items,h);view.draw(items,h)
  assert.equal(subidas.length,1)
  assert.equal(subidas[0],h.n*6)
  assert.ok(items.every(o=>o.blend))
  // Un viaje rápido no une dos puntos alejados y el anillo no crece.
  for(let i=0;i<2000;i++)h.pisar(0,i*.5,0,0,.2,1)
  assert.equal(h.n,320)
  h.pisar(0,5000,0,0,.2,1)
  const version=h.version
  h.pisar(0,5000.1,0,0,.2,1)
  assert.equal(h.version,version)
})

test('Un coche golpeado que se retira del tráfico deja de deslizar',()=>{
  const s=escena({speed:14}),a=s.coche(0,-9)
  s.tick(.6)
  assert.ok(a.golpe)
  s.traffic.cars.length=0
  const {x,z}=a
  s.tick(.2,0,{brake:true})
  assert.deepEqual([a.x,a.z,a.golpe,s.traffic.golpes.length],[x,z,null,0])
})

test('El freno de mano desliza la zaga del Surbus al girar y no actúa con asistencia ni en recta',()=>{
  for(const line of [3,11]){
    const s=autobus(line,12),{car}=s
    const marcas=[]
    s.sim.huellas={pisar:(...a)=>marcas.push(a),soltar:()=>marcas.push(null)}
    // En recta frena sin cruzarse.
    s.tick(.3,0,{hand:true,brake:true})
    assert.ok(!car.skid && car.yaw===0 && car.speed<12 && !marcas.length,String(line))
    car.speed=12
    const libre=autobus(line,12)
    libre.tick(1,0,{right:1})
    s.tick(1,0,{right:1,hand:true,brake:true})
    // Gira más que sin freno de mano, con un ángulo acotado, y pierde velocidad.
    assert.ok(car.skid && car.skid.n>.2 && car.skid.n<=.4,String(car.skid?.n))
    assert.ok(car.yaw>libre.car.yaw+.15 && car.speed<libre.car.speed-3 && car.slide>1)
    assert.ok(marcas.length>6 && marcas.every(m=>m && m[0]>=2 && Number.isFinite(m[1]+m[2]+m[3])))
    s.tick(2.5,.5,{right:0})
    assert.equal(car.skid,null)
    assert.equal(marcas.at(-1),null)
    assert.ok(car.speed>3)
    // Con la línea asistida es un freno normal.
    car.speed=12
    car.work.assist=true
    car.work.path={total:500,corner:()=>0,frame:d=>({x:car.x,z:car.z-.1,yaw:car.yaw})}
    s.tick(.5,0,{right:1,hand:true,brake:true})
    assert.ok(!car.skid && car.speed<8.5)
  }
})
