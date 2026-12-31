import assert from 'node:assert/strict'
import test from 'node:test'
import { buscarVisitas, leerPlan } from '../docs/capital.js'

const origen='http://127.0.0.1:4173/?real&offline&'
const zona='| E10 | 2 | La Goleta | [Acebo]('+origen+'barrio=La%20Goleta&vista=AceboGoleta) | Enlazar la feria | Volver | 2559, 159 |'
const norte='- [E10 · Del autobús al estadio]('+origen+'plan=PaseoEstadio)'
const sur='- [E10 · Del estadio al parque]('+origen+'plan=PaseoGoleta)'

test('La lista de visitas filtra por palabras, tildes, actividad y tipo sin reordenar el barrio',()=>{
  const bar='- [E10 · Los dardos del Porrón]('+origen+'plan=Dardos)'
  const cafe='- [E10 · Un café en la plaza]('+origen+'plan=CafeJoseba)'
  const lista=leerPlan([zona,norte,sur,bar,cafe].join('\n'))[0].destacados
  const [a,b,c,d]=lista
  assert.deepEqual(buscarVisitas(lista,'  PORRON   dar ','actividad'),[c])
  assert.deepEqual(buscarVisitas(lista,'estadio','paseo'),[a,b])
  assert.deepEqual(buscarVisitas(lista,'cafe joseba'),[d])
  assert.deepEqual(buscarVisitas(lista,'plaza','paseo'),[])
  assert.deepEqual(buscarVisitas(lista,'   '),[a,b,c,d])
})

test('El mapa conserva los dos paseos de una misma zona y el orden del plan',()=>{
  const filas=leerPlan([zona,norte,sur].join('\n'))
  assert.equal(filas.length,1)
  const [f]=filas
  assert.equal(f.destacado,f.destacados[0])
  assert.deepEqual(f.destacados.map(t=>new URLSearchParams(t.url).get('plan')),['PaseoEstadio','PaseoGoleta'])
  assert.deepEqual(leerPlan(zona)[0].destacados,[])
})

test('Un paseo repetido o sin zona queda fuera del mapa',()=>{
  assert.throws(()=>leerPlan([zona,norte,norte.replace('autobús','bus')].join('\n')),/repetido en E10/)
  assert.throws(()=>leerPlan(sur),/Falta la zona E10/)
})

test('El plan de una terraza conserva el barrio y la vista en el mismo enlace',()=>{
  const clave='El-Zapillo-TerrazaSantaClara'
  const ficha='- [S01 · Café en la playa]('+origen+'plan='+clave+')'
  const fila='| S01 | 2 | El Zapillo | [Playa]('+origen+'barrio=El%20Zapillo&vista=TresTorres) | Paseo | Volver | 1354, 1609 |'
  const [f]=leerPlan([fila,ficha].join('\n'))
  assert.equal(f.destacado.tipo,'actividad')
  assert.equal(new URLSearchParams(f.destacado.url).get('plan'),clave)
  for(const sufijo of ['&lugar=4','+','#ficha','/taza'])assert.throws(
    ()=>leerPlan([fila,ficha.replace(clave,clave+sufijo)].join('\n')),/enlace destacado/)
})

test('El mapa distingue una parada para jugar de un paseo y de una ficha',()=>{
  const juego='- [E10 · Pedido]('+origen+'plan=PizzaMitades)'
  const ficha='- [E10 · Edificio]('+origen+'lugar=79)'
  const [f]=leerPlan([zona,norte,juego,ficha].join('\n'))
  assert.deepEqual(f.destacados.map(t=>t.tipo),['paseo','actividad','ficha'])
})

test('El quiosco y la terraza de la plaza de los Burros comparten zona y tienen destinos propios',()=>{
  const plaza=zona.replace('E10','C11')
  const paseo='- [C11 · Quiosco]('+origen+'plan=PaseoBurros)'
  const terraza='- [C11 · Terraza del Colón]('+origen+'plan=Centro-ChurrosColon)'
  const [f]=leerPlan([plaza,paseo,terraza].join('\n'))
  assert.deepEqual(f.destacados.map(t=>t.tipo),['paseo','actividad'])
  assert.equal(new URLSearchParams(f.destacados[1].url).get('plan'),'Centro-ChurrosColon')
  for(const texto of ['Centro-','-ChurrosColon','Centro--ChurrosColon','Centro&coche'])
    assert.throws(()=>leerPlan([plaza,terraza.replace('Centro-ChurrosColon',texto)].join('\n')),/enlace destacado/)
})
