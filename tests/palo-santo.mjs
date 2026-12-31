import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { mezclaClub, pasoDeBaile } from '../src/baile.js'
import { distance, point } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.paloSanto
export function checkPaloSanto(check,city,plan){
  const titulo=plan+' · Pista de Palo Santo Club · '
  if(!city.survey){
    check(titulo+'El plano sencillo no tiene esta sala',()=>{
      assert.ok(!city.rooms?.has(id) && !activityEntry(new Simulation(city),'PistaPaloSanto'))
    })
    return
  }
  check(titulo+'De la puerta a la pista, por un lado de los platos y vuelta por el otro',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','EntradaPaloSanto'),false) && s.doorway===r)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[3.21,-5.14],[0,-4.98],[-5.192,3.664],[2.034,.215],
      [-4.2,-7.81],[5.6,-4.664],[-5.6,-4.664],[0,7.805]])
      assert.ok(r.blocked(...p(x,z)))
    for(const s of [-1,1])for(let i=0;i<36;i++)
      assert.equal(r.blocked(...p(s*4.665,-3.047-i*.108),.549),false)
    assert.equal(r.guests.filter(a=>a.actuar).length,4)
    follow(s,[p(0,1.121)])
    assert.equal(s.roomAction,'Bailar')
    assert.ok(s.interact() && s.roomState.bailando)
    const origen=at(s.walker)
    advance(s,4.14)
    assert.ok(distance(origen,at(s.walker))<.035 && s.roomState.bailando)
    assert.ok(s.interact() && !s.roomState.bailando)
    assert.ok(s.interact() && s.roomState.bailando)
    follow(s,[p(0,-3.158),p(4.414,-3.275),p(4.355,-6.384),p(0,-6.496)])
    assert.ok(!s.roomState.bailando && s.room===r)
    for(const mezcla of [1,2,0]){
      assert.ok(s.roomAction && s.interact())
      assert.equal(s.roomState.mezcla,mezcla)
    }
    const otro=new Simulation(city)
    otro.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!otro.room && otro.doorway===r)
    follow(s,[p(-4.364,-6.484),p(-4.393,-3.425),p(0,-3.328),p(0,7.346)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(!s.roomState)
  })
  check(titulo+'La actividad de baile empieza en la pista y se puede dejar sin salir',()=>{
    const s=new Simulation(city)
    for(const key of ['sala-'+id,'CabinaPaloSanto','PistaPaloSanto']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.equal(s.roomState.bailando,key==='PistaPaloSanto')
    }
    assert.ok(s.interact() && !s.roomState.bailando && s.room?.id===id)
    assert.ok(s.visit(districtEntry('Centro','CabinaPaloSanto'),false))
    assert.ok(s.room?.id===id && s.roomAction && s.interact())
    assert.equal(s.roomState.mezcla,1)
    assert.ok(s.visit(districtEntry('Centro','PistaPaloSanto'),false) && s.roomState.bailando)
  })
  check(titulo+'Un pie en el suelo durante todo el cambio de apoyo y brazos alcanzables',()=>{
    for(let i=0;i<480;i++){
      const postura=pasoDeBaile(i/60)
      const pies=[]
      for(const lado of [-1,1]){
        const {ankle,wrist}=postura.limbs(lado)
        const hombro=point(postura.torso,[lado*.175,.433,0])
        assert.ok(Math.hypot(...wrist.map((v,k)=>v-hombro[k]))<.549)
        assert.ok(ankle[1]>=.087)
        pies.push(ankle[1])
      }
      assert.equal(Math.min(...pies),.087)
    }
    const compases=[]
    for(const mezcla of [0,1,2]){
      const golpes=[]
      for(let i=0;i<16;i++)mezclaClub({hit(...p){golpes.push(p)}},i,{mezcla})
      assert.equal(golpes.filter(([hz])=>hz===157).length,8)
      compases.push(golpes.length)
    }
    assert.ok(compases[0]>compases[2] && compases[2]>compases[1])
  })
}
