import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { posture } from '../src/marcha.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Plaza de Toros',ruta='PaseoPlaceta',fin='DerechosHumanos'
const vistas=['Gitanilla','Sandra','MarMar','FruteriaPlaceta','TostadaSandra','PlacaDerechos','BalonPlaceta',fin]

export function checkPlaceta(check,city,plan){
  const titulo=plan+' · Plaza de los Derechos Humanos · '
  paseoCapital(check,city,titulo,{barrio,ruta,metros:city.survey?110:98,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Desde la bodega hasta la frutería se conserva el orden de los escaparates',()=>{
    let anterior
    for(const [k,n] of [['Gitanilla','La Gitanilla'],['Sandra','Cafetería Sandra'],['MarMar','Mar-Mar'],
      ['FruteriaPlaceta','Frutería de la plaza de los Derechos Humanos']]){
      const v=grupo.get(k),local=addressEntry(city,n,v.access),t=local?.premise
      assert.ok(t?.modelo && t.arrival?.access===v.access,n)
      if(anterior)assert.ok(anterior[0]>t.wall[0])
      anterior=t.wall
      if(k==='Sandra'){
        assert.equal(t.number,'3')
        if(city.survey)assert.equal(savedPremise(city,{name:t.anterior.nombre,p:t.anterior.p})?.access,v.access)
      }
      for(const detalle of [false,true]){
        const m=new Mesh()
        t.modelo(m,t,t.r-t.l,3.376,detalle)
        let letras=0
        for(let i=0;i<m.n;i++){
          if(m.bytes[i*STRIDE+15]===M.decal)letras++
          const k=i*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),n)
        }
        assert.ok(letras>=20 && m.count/3<4200,n+' '+m.count/3)
      }
    }
  })
  check(titulo+'El café, la media tostada y las dos sillas bajo la sombrilla',()=>{
    const s=new Simulation(city),mesa=activityEntry(s,'TostadaSandra')
    assert.ok(mesa && beginActivity(s,mesa) && s.walker.bench?.seat===grupo.get('TostadaSandra').seat)
    const sillas=city.cafeSeats.filter(seat=>seat.cafe.tostada)
    assert.equal(sillas.length,2)
    assert.ok(sillas.includes(grupo.get('TostadaSandra').seat))
    for(const [i,seat] of sillas.entries()){
      const hz=i?20:60,stand=seat.cafe.stand
      const avanzar=t=>{for(let k=0;k<Math.round(t*hz);k++)s.update(1/hz)}
      const actor=()=>{
        const p=benchActor(s.walker)
        return sitPosture(posture(p,s.time),p,s.time)
      }
      assert.ok(s.travel(...stand,false) && s.nearbyBench?.seat===seat && s.interact())
      avanzar(3)
      const plato=actor()
      assert.ok(plato.tostada && !plato.churro && !plato.cherigan)
      avanzar(7.8)
      const mano=actor()
      assert.ok(mano.cup && mano.tostada[13]>plato.tostada[13]+.18)
      assert.ok(s.interact())
      avanzar(.6)
      assert.ok(Math.abs(actor().tostada[13]-plato.tostada[13])<.095)
      avanzar(2.1)
      assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.01)
    }
  })
}
