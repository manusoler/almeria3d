import assert from 'node:assert/strict'
import test from 'node:test'
import { leerPlan } from '../docs/capital.js'

const origen='http://127.0.0.1:4173/?real&offline&'
const zona='| E10 | 2 | La Goleta | [Acebo]('+origen+'barrio=La%20Goleta&vista=AceboGoleta) | Enlazar la feria | Volver | 2559, 159 |'
const norte='- [E10 · Del autobús al estadio]('+origen+'plan=PaseoEstadio)'
const sur='- [E10 · Del estadio al parque]('+origen+'plan=PaseoGoleta)'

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

test('El mapa distingue una parada para jugar de un paseo y de una ficha',()=>{
  const juego='- [E10 · Pedido]('+origen+'plan=PizzaMitades)'
  const ficha='- [E10 · Edificio]('+origen+'lugar=79)'
  const [f]=leerPlan([zona,norte,juego,ficha].join('\n'))
  assert.deepEqual(f.destacados.map(t=>t.tipo),['paseo','actividad','ficha'])
})
