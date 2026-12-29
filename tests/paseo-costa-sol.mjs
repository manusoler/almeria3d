import assert from 'node:assert/strict'
import { alongBeach, localBeach } from '../src/carmen-plan.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { walkLevel } from '../src/suelo.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='El Zapillo'
export function checkCostaSol(check,city,plan){
  const titulo=plan+' · Costa del Sol y la arena · ',real=city.survey
  const vistas=['PatioNaveros','PlazaPlaya','IndiaPlaya','Martinez','ZumoMartinez','Tahiti','PasarelaPoniente','ArenaZapillo']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoCostaSol',metros:real?210:205,cruces:[],fin:'ArenaZapillo',vistas})

  check(titulo+'Desde el mostrador se llega al vaso y los tres locales conservan su ficha',()=>{
    const puntos=city.vistasBarrio.get(barrio),barra=puntos.get('Martinez'),mesa=puntos.get('ZumoMartinez')
    for(const [k,nombre,id] of [['IndiaPlaya','La India Playa',1587],['PlazaPlaya','Plaza Market Playa',1588],
      ['Martinez','The Martínez Juice company',1590]]){
      const ficha=addressEntry(city,nombre,barra.access)
      if(real)assert.equal(ficha.premise?.id,id)
      assert.ok(ficha.premise?.modelo)
      assert.deepEqual(ficha.access,puntos.get(k).access)
    }
    const sillas=city.cafeSeats.filter(s=>distance([s.x,s.z],mesa.access)<2.56)
    assert.equal(sillas.length,2)
    assert.ok(sillas.includes(mesa.seat))
    for(const s of sillas){
      assert.ok(s.cafe.zumo && !s.cafe.americano && distance(s.cafe.stand,barra.access)<6)
      paso(city,barra.access,s.cafe.stand,true)
    }
  })

  check(titulo+'Pasarelas continuas y carril bici despejado entre el Tahití y Playmar',()=>{
    for(const u of [-344.67,-287.86]){
      paso(city,alongBeach(u,3.713),alongBeach(u,22.464),true)
      const tabla=alongBeach(u,12.453)
      assert.ok(Math.abs(walkLevel(city,...tabla)-city.land.height(...tabla)+.002)<.002)
    }
    if(!real)return
    for(const v of [-4.3,-3.6,-2.91])
      paso(city,localBeach(-391,v),localBeach(-222.58,v),true)
    paso(city,alongBeach(-287.86,1.367),alongBeach(-222.58,1.353),true)
  })
}
