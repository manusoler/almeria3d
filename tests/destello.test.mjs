import test from 'node:test'
import assert from 'node:assert/strict'
import { Hud } from '../src/hud.js'

// Tarjeta simulada del GPS que recuerda si está encendida.
function tarjeta(){
  const clases=new Set()
  return {hidden:false,getAnimations:()=>[],clases,
    classList:{add:c=>clases.add(c),remove:c=>clases.delete(c)}}
}
function gps(sim){
  const hud=Object.assign(Object.create(Hud.prototype),{sim}),nav=tarjeta()
  // Devuelve si este aviso ha encendido la tarjeta y deja que se apague.
  return {nav,avisa(texto,en){
    hud.turnChanged(nav,texto,en)
    const luz=nav.clases.has('flash')
    nav.onanimationend?.()
    return luz
  }}
}

test('El GPS destella al cambiar la instrucción y no mientras solo bajan los metros',()=>{
  const sim={goal:{},route:{}},{nav,avisa}=gps(sim)
  assert.ok(!avisa('Gira a la derecha · Ronda',120),'primera aparición')
  for(let i=0;i<20;i++)assert.ok(!avisa('Gira a la derecha · Ronda',120))
  assert.ok(avisa('Gira a la izquierda · Mirlo',260))
  assert.ok(!avisa('Gira a la izquierda · Mirlo',260))
  assert.ok(avisa('Gira a la izquierda · Mirlo',410),'otro giro que se lee igual')
  sim.route={}
  assert.ok(!avisa('Gira a la izquierda · Mirlo',35),'la misma indicación tras recalcular')
  assert.ok(avisa('sin salida'))
  assert.ok(avisa('destino'))
  nav.hidden=true
  assert.ok(!avisa())
  nav.hidden=false
  assert.ok(!avisa('Gira a la derecha · Ronda',120),'reaparece tras ocultarse')
})

test('Un destino nuevo no destella, la siguiente parada de una ruta sí',()=>{
  const sim={goal:{},route:null},{avisa}=gps(sim)
  assert.ok(!avisa(null),'sin ruta todavía')
  sim.route={}
  assert.ok(!avisa('Gira a la derecha · Ronda',50))
  sim.goal={}
  assert.ok(!avisa('Gira a la izquierda · Mirlo',80))
  sim.goal={};sim.tour={index:0}
  assert.ok(!avisa('destino'))
  sim.goal={};sim.tour={index:1}
  assert.ok(avisa('Gira a la derecha · Ronda',50))
})
