import assert from 'node:assert/strict'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { directory, shopAccess } from '../src/map-fronts.js'

export function checkRefugios(check,city,plan){
  const sitio=key=>districtEntry('Centro',key)
  check(plan+' · Refugios · El acceso del pabellón conserva la plaza, los locales y la sala del Cervantes',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    assert.ok(r)
    if(city.survey){
      assert.equal(s.resolve(districtEntry('Centro','Palco')).roomId,districtRooms.theatre)
      for(const nombre of ['La Castiza','El Rinconcillo']){
        const local=directory(city).find(t=>t.name===nombre)
        assert.ok(local,nombre)
        const pared=city.buildingAt(...local.p,.14)
        assert.equal(pared?.type,'commercial',nombre)
        const visita=shopAccess(city,local)
        assert.ok(visita.access && !city.collision(...visita.access,.335),nombre)
      }
    }
    assert.ok(s.visit(sitio('Refugios'),false))
    assert.ok(!s.room)
    const car=at(s.car)
    for(let i=0;i<180&&!s.doorway;i++)s.update(1/30,{forward:1,run:true})
    assert.equal(s.doorway?.id,r.id)
    assert.ok(s.interact())
    assert.equal(s.room?.id,r.id)
    assert.equal(r.deck,9)
    assert.ok(!s.found.has(r.id))
    const back=new Simulation(city)
    back.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!back.room && !city.collision(...at(back.walker),.34))
    assert.ok(distance(at(back.walker),r.doors[0])<2.71)
    assert.deepEqual(at(s.car),car)
    for(const key of ['VestibuloRefugios','GaleriaRefugios','Despensa','Quirofano']){
      assert.ok(s.visit(sitio(key),false),key)
      assert.equal(s.room?.id,r.id,key)
      const p=r.arrivals[key]||r.entry
      assert.ok(distance(at(s.walker),r.point(...p))<.002,key)
      assert.equal(r.deck,p[4]||0,key)
      if(key==='Despensa'||key==='Quirofano'){
        for(let i=0;i<25;i++)s.update(1/30,{forward:1,run:true})
        assert.ok(r.local(...at(s.walker))[0]<-1.812,key)
      }
      assert.ok(s.leaveRoom())
    }
  })
  check(plan+' · Refugios · Atravesar las dos escaleras, la galería y las puertas en ambos sentidos',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.refugio)
    assert.equal(r.doors.length,2)
    for(const [lado,hz] of [[0,30],[1,60]]){
      const [x,z]=r.doors[lado]
      assert.ok(!city.collision(x,z,.35))
      assert.ok(!city.net.surface(x,z,.36,true))
      assert.ok(s.travel(x,z,false) && s.interact())
      assert.equal(s.room?.id,r.id)
      assert.equal(r.deck,9)
      const car=at(s.car)
      let bajo=0,anterior=r.deck
      for(let i=0;i<hz*102 && s.exitDoor!==1-lado;i++){
        s.update(1/hz,{forward:1,run:true})
        assert.ok(Math.abs(r.deck-anterior)<.201)
        anterior=r.deck
        if(r.deck===0)bajo++
        if(i%4===0){
          const [u,h,v]=s.viewpoint(.01).eye
          assert.ok([u,h,v].every(Number.isFinite))
          assert.ok(!r.blocked(u,v,.01,h),'Cámara en '+r.local(u,v))
        }
      }
      assert.ok(bajo>hz*71)
      assert.equal(r.deck,9)
      assert.equal(s.exitDoor,1-lado)
      assert.ok(s.interact() && !s.room)
      assert.ok(distance(at(s.walker),r.doors[1-lado])<2.41)
      assert.ok(!city.collision(...at(s.walker),.34))
      assert.deepEqual(at(s.car),car)
    }
  })
}
