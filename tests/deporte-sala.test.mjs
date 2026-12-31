import test from 'node:test'
import assert from 'node:assert/strict'
import { diff, point } from '../src/math.js'
import { vias } from '../src/vias-climbbox.js'
import { posturaEscalada, escalada, siguiente } from '../src/escalada.js'
import { alturaCaja, distanciaCaja, barraAlta, estaciones, posturaEntreno, entrenamiento, pulso } from '../src/entrenamiento.js'
import { repetir } from '../src/deporte-sala.js'
import { deportista } from '../src/ropa-deporte.js'
import { People } from '../src/people.js'
import { athletes } from '../src/cronometro.js'
import { MarcadorSala } from '../src/marcador-sala.js'

const distancia=(a,b)=>Math.hypot(...diff(a,b))
const cerca=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,a+' ≠ '+b)

test('El vestuario de cada deporte reutiliza la cara y las mallas sin cambiar la ropa de calle',()=>{
  for(const flexible of [false,true]){
    let subidas=0
    const renderer={update:flexible,upload(m){
      for(let i=0;i<m.n;i++){
        const k=i*7
        if(!Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))assert.fail('Vértice de ropa no válido')
      }
      return {id:++subidas}
    }}
    const people=new People(renderer,true,1)
    for(const _ of people.build())if(people.rigs.length===9)break
    const calle=people.rigAt({},0),trajes=new Set([calle.chest])
    for(const modo of ['pista','penaltis','escalada','crossfit']){
      const traje=deportista(people,0,modo),antes=subidas
      trajes.add(traje.chest)
      assert.ok(traje.head===calle.head)
      assert.ok(deportista(people,0,modo)===traje)
      if(modo==='pista')assert.ok(people.rigAt({atleta:true},0)===traje)
      if(modo==='penaltis')assert.ok(people.rigAt({kick:true},0)===traje)
      if(modo==='escalada')assert.ok(traje.foot!==calle.foot)
      assert.equal(subidas,antes)
      assert.ok(people.rigAt({},0)===calle)
    }
    assert.equal(trajes.size,5)
    const track={x:0,y:0,z:0,c:1,s:0,yaw:0}
    for(const meters of [100,400])for(const a of athletes({track,meters,time:2})){
      assert.ok(people.rigAt(a,a.style)===deportista(people,a.style,'pista'))
    }
  }
})

test('El reloj de la vía incluye las penalizaciones y muestra el mismo tiempo que la primera marca',()=>{
  const elemento=()=>({classList:{remove(){},toggle(){}},querySelectorAll:()=>[]})
  const marcador=new MarcadorSala({classList:{toggle(){}},querySelector:elemento,style:{setProperty(){}}})
  const {p,tick}=sesion(escalada,vias[0],120)
  tick(.3)
  tick(.5,{right:siguiente(p).direccion===1?-1:1})
  assert.equal(p.fallos,1)
  marcador.update(p,false,false)
  const reloj=t=>t.toFixed(1).replace('.',',')+' s'
  assert.equal(marcador.Reloj.textContent,reloj(p.tiempo+2))
  for(let i=0;i<p.sitio.pasos;i++){
    const dir=siguiente(p).direccion
    tick(.71,{right:dir,forward:+!dir})
    tick(.2)
  }
  assert.ok(p.fin)
  marcador.update(p,false,false)
  assert.equal(marcador.Reloj.textContent,reloj(p.mejor))
})

function alcance({hip,yaw,torso,limbs}){
  for(const s of [-1,1]){
    const {wrist,ankle}=limbs(s)
    const start=[hip[0]+s*.094*Math.cos(yaw),hip[1],hip[2]+s*.094*Math.sin(yaw)]
    assert.ok(distancia(start,ankle)<.896)
    for(const ancho of [.171,.206])
      assert.ok(distancia(point(torso,[s*ancho,.433,0]),wrist)<.551)
  }
}

function sesion(juego,sitio,hz){
  const sim={room:{juego},roomState:{practica:juego.inicio(sitio),marcas:{}},avisos:[],
    event(name){this.avisos.push(name)}}
  const tick=(tiempo,input={})=>{
    for(let i=0;i<Math.round(tiempo*hz);i++){
      const n=Math.ceil(120/hz)
      for(let j=0;j<n;j++)juego.paso(sim.roomState.practica,1/(hz*n),input,sim)
    }
  }
  return {sim,p:sim.roomState.practica,tick}
}

test('Climbbox · Manos y pies conservan el contacto y los apoyos alternan durante cada largo',()=>{
  for(const sitio of vias){
    for(let j=0;j<=sitio.pasos;j++){
      const q=posturaEscalada(sitio,j,0)
      for(const {signo,mano,pie} of sitio.apoyos.slice(j,j+2)){
        const {hand,ankle}=q.limbs(signo)
        assert.ok(distancia(mano,point(hand,[0,0,0]))<.104)
        assert.ok(distancia(pie,[ankle[0],ankle[1]-.087,ankle[2]-.16])<.05)
      }
      if(j===sitio.pasos)break
      const s=sitio.apoyos[j+1].signo,fijo=q.limbs(s)
      for(let i=0;i<60;i++){
        const frame=posturaEscalada(sitio,j+i/60,i/60),agarre=frame.limbs(s)
        alcance(frame)
        cerca(distancia(fijo.ankle,agarre.ankle),0)
        cerca(distancia(fijo.wrist,agarre.wrist),0)
      }
    }
  }
})

test('Climbbox · Las cuatro vías permiten equivocarse, destrepar y llegar al final con teclado o palanca',()=>{
  for(const hz of [15,30,60,120])for(const sitio of vias){
    const {sim,p,tick}=sesion(escalada,sitio,hz)
    tick(.3)
    const primero=siguiente(p).direccion
    tick(.5,{right:primero===1?-1:1})
    assert.equal(p.fallos,1)
    assert.equal(p.paso,0)
    const avanzar=()=>tick(.743,{right:siguiente(p).direccion,forward:+!siguiente(p).direccion})
    avanzar()
    assert.equal(p.paso,1)
    tick(.213)
    tick(.794,{forward:-1})
    assert.equal(p.paso,0)
    for(let i=0;i<sitio.pasos;i++){
      tick(.256)
      avanzar()
      assert.equal(p.paso,i+1)
    }
    assert.ok(p.fin)
    assert.equal(sim.avisos.filter(t=>t==='arrived').length,1)
    cerca(p.mejor,p.tiempo+2)
    const termino=p.tiempo
    tick(.57,{forward:1})
    assert.equal(p.tiempo,termino)
    repetir(sim)
    assert.equal(sim.roomState.practica.paso,0)
    assert.equal(sim.roomState.marcas[sitio.nombre],p.mejor)
  }
})

test('O3 · Las manos agarran la carga, los pies pisan el cajón y la trayectoria de vuelo sigue la gravedad',()=>{
  for(const {tipo} of estaciones)for(let i=0;i<=200;i++){
    const p=posturaEntreno(tipo,i/200)
    alcance(p)
    for(const s of [-1,1]){
      const {hand}=p.limbs(s)
      if(!p.carga)continue
      if(tipo==='barra')cerca(p.carga[1],barraAlta)
      cerca(hand[13],p.carga[1])
      cerca(hand[14],p.carga[2])
    }
  }
  const salto=estaciones.find(s=>s.tipo==='cajon')
  const gesto=t=>posturaEntreno('cajon',t/salto.duracion)
  for(const s of [-1,1]){
    const pie=t=>gesto(t).limbs(s).ankle
    cerca(pie(0)[1],.086)
    cerca(pie(1.58)[1],alturaCaja+.086)
    cerca(pie(1.58)[2],-distanciaCaja)
    cerca(pie(salto.duracion)[1],.086)
    cerca(pie(salto.duracion)[2],0)
  }
  for(const t of [.72,.88,1.8,1.97]){
    const y=dt=>gesto(t+dt).hip[1]
    cerca((y(-.01)+y(.01)-2*y(0))/.0001,-9.81)
  }
})

test('O3 · La serie necesita pulsaciones a tiempo y termina con el movimiento, incluso a 15 fps',()=>{
  for(const hz of [15,30,60,120])for(const sitio of estaciones){
    const {sim,p,tick}=sesion(entrenamiento,sitio,hz)
    const press=()=>entrenamiento.pulsar(p,sim)
    tick(4)
    assert.equal(p.tiempo,0)
    press()
    tick(.51)
    press()
    assert.equal(p.reps,0)
    assert.ok(p.activo)
    tick(sitio.duracion-.322)
    press()
    assert.equal(p.reps,1)
    assert.ok(!p.activo && p.fallos===1)
    tick(pulso(p).periodo)
    assert.equal(p.reps,1)
    assert.ok(p.fallos>=2)
    for(let i=1;i<sitio.meta;i++){
      const {periodo}=pulso(p)
      tick(periodo-p.t)
      assert.ok(pulso(p).listo)
      press()
      assert.equal(p.reps,i)
      assert.ok(p.activo)
      tick(sitio.duracion+.051)
    }
    assert.equal(p.reps,sitio.meta)
    assert.ok(p.fin)
    assert.equal(sim.avisos.filter(t=>t==='arrived').length,1)
    tick(4)
    assert.equal(p.mejor,p.tiempo)
    press()
    assert.equal(sim.roomState.practica.reps,0)
  }
})
