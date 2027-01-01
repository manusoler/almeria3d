import test from 'node:test'
import assert from 'node:assert/strict'
import { Pitidos } from '../src/pitidos.js'
import { Traffic } from '../src/traffic.js'

// Una calle recta hacia el norte, con el coche de detrás en el origen.
const calle=(extra={})=>({a:[0,100],b:[0,-100],dx:0,dz:-1,len:200,id:0,road:{width:7},from:{id:1},to:{id:2},...extra})
const otro=(extra={})=>({id:0,x:0,z:0,yaw:0,speed:0,e:calle(),reverse:false,dist:100,...extra})
const jugador=(extra={})=>({x:0,z:-6.4,yaw:0,travel:0,speed:0,...extra})
function escena(a=otro(),car=jugador(),{player=car,peds=[],cars=[],rider=null}={}){
  const traffic={cars:[a,...cars],peds,riders:{list:[]}},pitidos=new Pitidos(),oidos=[]
  const pitar=pitidos.pitar
  let time=0
  pitidos.pitar=function(b,toques,...r){oidos.push([+time.toFixed(2),b.id,toques]);return pitar.call(this,b,toques,...r)}
  const pasar=(s,cada=()=>{},hz=20)=>{
    for(let i=0;i<Math.round(s*hz);i++){
      time+=1/hz
      cada(1/hz,time)
      pitidos.step(1/hz,traffic,player,car,time,rider)
    }
  }
  return {a,car,traffic,pitidos,oidos,pasar}
}

test('Si cierras el paso avisan, insisten cada vez menos y acaban por desistir',()=>{
  const s=escena()
  s.pasar(2)
  assert.equal(s.oidos.length,0,'un momento de paciencia')
  s.pasar(58)
  assert.deepEqual(s.oidos.map(([,,t])=>t),[[.2],[.17,.17],[.9],[.2,.9]])
  const veces=s.oidos.map(([t])=>t)
  assert.ok(veces[0]<5.5)
  assert.ok(veces[2]-veces[1]>veces[1]-veces[0] && veces[3]-veces[2]>veces[2]-veces[1],veces.join())
  assert.equal(s.pitidos.activos.length+s.pitidos.previstos.length,0,'ninguno se queda sonando')
  // Al dejarle pasar se olvida.
  s.a.speed=5;s.pasar(.2);s.a.speed=0;s.pasar(6)
  assert.equal(s.oidos.length,5)
  // El resultado no depende de los fotogramas.
  const rapida=escena(),lenta=escena()
  rapida.pasar(40,undefined,120);lenta.pasar(40,undefined,15)
  assert.equal(rapida.oidos.length,lenta.oidos.length)
  rapida.oidos.forEach(([t],i)=>assert.ok(Math.abs(t-lenta.oidos[i][0])<.4))
})

test('Nadie pita si hay un motivo para esperar',()=>{
  const rojo={signal:true,phase:0},casos={
    'otro coche delante':()=>escena(otro(),jugador(),{cars:[otro({id:9,z:-13})]}),
    'alguien cruza':()=>escena(otro(),jugador(),{peds:[{x:.5,z:-10}]}),
    'luces de emergencia':()=>escena(otro(),jugador({hazards:true})),
    'autobús en su parada':()=>escena(otro(),jugador({bus:true})),
    'en el otro carril':()=>escena(otro(),jugador({x:-3.4})),
    'peatón en las franjas':()=>escena(otro({e:calle({crossings:[104.5]})}),jugador({x:80}),{player:jugador({z:-4.5})}),
    'autobús del tráfico':()=>escena(otro({bus:true}))
  }
  for(const [n,f] of Object.entries(casos)){
    const s=f();s.pasar(30)
    assert.equal(s.oidos.length,0,n)
  }
  // Con semáforo sólo cuenta el tiempo en verde: de 8 a 14 s de cada 16.
  const s=escena(otro({e:calle({to:rojo}),dist:170}))
  s.pasar(16)
  assert.ok(s.oidos.length>0 && s.oidos.every(([t])=>t>10 && t<14),JSON.stringify(s.oidos))
  // A pie en mitad de la calzada sí molesta.
  const pie=escena(otro(),jugador({x:80}),{player:jugador({z:-4.5})})
  pie.pasar(8)
  assert.ok(pie.oidos.length>0)
})

test('Pitan a quien se les cruza y obliga a frenar en seco, una sola vez',()=>{
  const cruzar=(extra,luz)=>{
    const s=escena(otro({speed:9,...luz}),jugador({x:-2,z:-9,yaw:Math.PI/2,travel:Math.PI/2,speed:6,...extra}))
    s.pasar(.2)
    s.pasar(1.2,dt=>{s.a.speed=Math.max(0,s.a.speed-9*dt)})
    return s.oidos.map(([,,t])=>t)
  }
  const [toque,...mas]=cruzar()
  assert.ok(toque.length===1 && toque[0]>=.5 && !mas.length)
  assert.equal(cruzar({x:-30}).length,0,'lejos de su trayectoria')
  assert.equal(cruzar({x:0,yaw:0,travel:0,speed:8}).length,0,'delante y al mismo ritmo')
  assert.equal(cruzar({x:-3,yaw:Math.PI,travel:Math.PI}).length,0,'de frente por su carril')
  assert.equal(cruzar({},{e:calle({to:{signal:true,phase:0}}),dist:170}).length,0,'frenaba por el semáforo')
  // Frenar con suavidad no es un susto.
  const suave=escena(otro({speed:9}),jugador({x:-2,z:-9,yaw:Math.PI/2,travel:Math.PI/2,speed:6}))
  suave.pasar(.2);suave.pasar(2,dt=>{suave.a.speed=Math.max(0,suave.a.speed-4*dt)})
  assert.equal(suave.oidos.length,0)
})

test('Tras un golpe protestan una vez y no pitan dos coches a la vez',()=>{
  const s=escena()
  s.a.golpe={}
  s.pasar(3)
  assert.equal(s.oidos.length,1)
  assert.ok(s.oidos[0][2][0]>=.7)
  const juntos=escena(otro(),jugador(),{player:jugador(),cars:[otro({id:13,x:.4,z:.2}),otro({id:26,x:-.4,z:.1})]})
  let peor=0
  juntos.pasar(40,()=>{peor=Math.max(peor,new Set(juntos.pitidos.activos.map(p=>p.a)).size)})
  assert.ok(juntos.oidos.length>4)
  assert.equal(peor,1)
})

test('El claxon no altera la circulación y se vacía al viajar',()=>{
  const e={...calle({len:800,a:[0,400],b:[0,-400],yaw:0}),road:{width:9,major:true,name:'Avenida',hw:'primary'},from:{edges:[]},to:{edges:[]}}
  e.from.edges.push(e);e.to.edges.push(e)
  const city={land:{base:()=>0,height:()=>0},stepAt:()=>null,collision:()=>null,buildingAt:()=>null,obstacles:{cell:()=>[]},
    net:{surface:()=>({delta:-2}),grid:{cell:()=>[e],near:()=>[]},nearest:()=>({e,d:0,t:.5})}}
  const correr=mudo=>{
    const t=new Traffic(city),car={x:0,z:-40,yaw:0,travel:0,speed:0}
    if(mudo)t.pitidos.step=()=>{}
    t.populate=()=>{}
    t.strollers.step=t.riders.step=()=>{}
    for(let i=0;i<4;i++)t.cars.push({id:i,x:0,z:i*12,yaw:0,speed:8,style:1,side:1,e,reverse:false,dist:400-i*12,base:8,stuck:0,gait:1,phase:0,age:0})
    let pitadas=0
    for(let i=0;i<400;i++){t.step(.05,car,car,i*.05);pitadas=Math.max(pitadas,t.pitidos.activos.length)}
    return {t,pitadas,poses:t.cars.map(({x,z,yaw,speed,dist})=>[x,z,yaw,speed,dist])}
  }
  const con=correr(false),sin=correr(true)
  assert.ok(con.pitadas>0)
  assert.equal(sin.pitadas,0)
  assert.deepEqual(con.poses,sin.poses)
  con.t.pitidos.pitar(con.t.cars[0],[.9])
  con.t.riders.reset=con.t.strollers.reset=()=>{}
  con.t.reset({x:0,z:0})
  assert.equal(con.t.pitidos.activos.length+con.t.pitidos.previstos.length,0)
})
